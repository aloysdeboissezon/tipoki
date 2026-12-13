// Per-session answer-length check for a bank: node tools/check-session-bias.js [id] [--max 25]
// For every 4-option question the strategy "pick the longest option" scores 1/k on a tie of k options containing the right one.
// Fails (exit 1) when the strategy beats --max % in any session. Also prints the average spread (longest / shortest option) of the right answer's question.
const bp=require("./bankpath");
const a=process.argv.slice(2);const mi=a.indexOf("--max");let max=25;if(mi>=0){max=+a[mi+1];a.splice(mi,2)}
const li=a.indexOf("--list");let listS=0;if(li>=0){listS=+a[li+1];a.splice(li,2)}
const id=a[0]||"finalsocio";
global.window={};require(bp.bankFile(id));const b=window["BANK_"+id.toUpperCase()];
const per={};let bad=0;
for(const q of b.Q){if(q.tf||q.o.length<4)continue;const L=q.o.map(o=>String(o).length),m=Math.max(...L),k=L.filter(x=>x===m).length;
  if(listS===q.s&&L[q.a||0]===m&&k===1)console.log("  ["+L[q.a||0]+"/"+Math.max(...L.filter((x,i)=>i!==(q.a||0)))+"] "+q.o[q.a||0]);
  const s=per[q.s]||(per[q.s]={n:0,score:0,ratio:0});s.n++;if(L[q.a||0]===m)s.score+=1/k;s.ratio+=m/Math.max(1,Math.min(...L))}
for(const s of Object.keys(per).sort((x,y)=>x-y)){const p=per[s],pct=100*p.score/p.n;if(pct>max)bad++;
  console.log((b.tags&&b.tags[s]||s).padEnd(20),"MCQ",String(p.n).padStart(3),"longest-is-right",pct.toFixed(1).padStart(5)+"%","avg longest/shortest",(p.ratio/p.n).toFixed(2),pct>max?"  <-- TOO HIGH":"")}
process.exit(bad?1:0);
