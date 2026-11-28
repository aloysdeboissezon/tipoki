-- Weekly report for professors: the 5 questions of each published course that students missed most in the last 7 days.
-- NOT applied automatically: Aloys runs this file once in the Supabase SQL editor, then deploys the weekly-report edge function (see docs/rapport-hebdo.md).
-- Only the service role can call it (the edge function). Courses with fewer than 5 different students are skipped, like the professor dashboard.
create or replace function public.weekly_top_missed(p_days int default 7)
returns table (course uuid, owner_email text, title text, students int, top jsonb)
language sql security definer set search_path = '' as $$
  with recent as (
    select s.quiz, s.player, s.qs from public.play_stats s
    where s.created_at > now() - make_interval(days => greatest(1, least(p_days, 31)))
  ), per_course as (
    select r.quiz, count(distinct r.player)::int students from recent r group by r.quiz
  ), per_q as (
    select r.quiz, e.key k, count(*) tries, count(*) filter (where e.value::int = 0) misses
    from recent r, jsonb_each_text(r.qs) e group by r.quiz, e.key
  ), ranked as (
    select q.*, row_number() over (partition by q.quiz order by q.misses::float / q.tries desc, q.tries desc) rk
    from per_q q where q.tries >= 5 and q.misses > 0
  )
  select c.id, c.owner_email, c.title, pc.students,
    (select jsonb_agg(jsonb_build_object('key', x.k, 'item', c.keymaps->-1->'keys'->>x.k, 'tries', x.tries, 'misses', x.misses) order by x.rk)
       from ranked x where x.quiz = c.id::text and x.rk <= 5)
  from public.courses c join per_course pc on pc.quiz = c.id::text
  where c.state = 'published' and pc.students >= 5
    and exists (select 1 from ranked x where x.quiz = c.id::text);
$$;
revoke all on function public.weekly_top_missed(int) from public, anon, authenticated;
grant execute on function public.weekly_top_missed(int) to service_role;
