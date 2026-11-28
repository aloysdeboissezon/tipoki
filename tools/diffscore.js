// The app's difficulty score (same as diffScore in js/app/03-quiz-data.js), shared by the build tools.
function diffScore(q,typed){
  const wd=t=>new Set(String(t).toLowerCase().split(/[^a-zà-ÿ0-9]+/).filter(w=>w.length>3));
  const nm=/\d/.test(q.q)||/\d/.test(typed?q.a[0]:q.o[q.a]);
  if(typed)return 2.5+Math.min(String(q.a[0]).length,40)/20+(nm?.6:0)+Math.min(q.q.length,240)/240;
  const ok=String(q.o[q.a]);
  if(q.tf)return Math.min(q.q.length,260)/130+(nm?.4:0);
  const A=wd(ok);let sim=0,n=0;
  q.o.forEach((o,i)=>{if(i===q.a)return;const B=wd(o);let c=0;A.forEach(w=>{if(B.has(w))c++});sim+=c/Math.max(1,Math.min(A.size,B.size));n++});
  return 1+Math.min(ok.length,120)/50+Math.min(q.q.length,240)/120+(n?sim/n*2:0)+(nm?.6:0);
}
// rank questions by score, lower third easy (1), middle third medium (2), top third hard (3)
function levels(items,typed){const r=items.map(q=>[diffScore(q,typed),q]).sort((x,y)=>x[0]-y[0]);r.forEach(([,q],i)=>{q.d=i<r.length/3?1:i<2*r.length/3?2:3});return items}
module.exports={diffScore,levels};
