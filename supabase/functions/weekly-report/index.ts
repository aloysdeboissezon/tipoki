// Sends each professor the 5 most missed questions of their published courses over the last 7 days.
// Runs once a week (pg_cron, see docs/rapport-hebdo.md). Does nothing until the secret WEEKLY_REPORT_ENABLED is "true".
// Secrets: RESEND_API_KEY, REPORT_FROM (e.g. "Qwebbo <no-reply@qwebbo.com>"), CRON_SECRET (the cron job sends it in the Authorization header).
import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]!));

Deno.serve(async (req) => {
  if (Deno.env.get("WEEKLY_REPORT_ENABLED") !== "true") return new Response("disabled", { status: 200 });
  if (req.headers.get("authorization") !== `Bearer ${Deno.env.get("CRON_SECRET")}`) return new Response("forbidden", { status: 403 });
  const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const { data, error } = await sb.rpc("weekly_top_missed", { p_days: 7 });
  if (error) return new Response(error.message, { status: 500 });
  const byOwner = new Map<string, any[]>();
  for (const c of data ?? []) byOwner.set(c.owner_email, [...(byOwner.get(c.owner_email) ?? []), c]);
  let sent = 0;
  for (const [email, courses] of byOwner) {
    const blocks = courses.map((c) => {
      const rows = (c.top as any[]).map((t) =>
        `<li>${esc(String(t.item ?? t.key))} <b>(${Math.round((100 * t.misses) / t.tries)}% missed, ${t.tries} answers)</b></li>`).join("");
      return `<h3>${esc(c.title)} <small>(${c.students} students this week)</small></h3><ol>${rows}</ol>`;
    }).join("");
    const html = `<p>Hello,</p><p>Here are the 5 questions your students missed most this week. They may be worth re-explaining next lecture.</p>${blocks}<p style="color:#666;font-size:12px">Anonymous, aggregated data. Courses with fewer than 5 active students are not included.</p>`;
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${Deno.env.get("RESEND_API_KEY")}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: Deno.env.get("REPORT_FROM"), to: email, subject: "Qwebbo: your weekly top 5 missed questions", html }),
    });
    if (r.ok) sent++;
  }
  return new Response(JSON.stringify({ sent }), { headers: { "Content-Type": "application/json" } });
});
