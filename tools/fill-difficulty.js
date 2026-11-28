// Writes an explicit difficulty (d: 1 easy, 2 medium, 3 hard) into the bank sources for every question that has none.
// Same scoring and "thirds" ranking the app used at runtime (js/app/03-quiz-data.js diffScore/diffInit), so the levels players saw do not change;
// they just become part of the data. Usage: node tools/fill-difficulty.js <id> [--dry]
// Source forms handled: m(...)/vf(...)/ty(...) calls (a trailing d argument), and {s:..,q:..} object lines (a d:N field).
const fs=require("fs"),bp=require("./bankpath");
const id=process.argv[2],dry=process.argv.includes("--dry");
const file=bp.bankFile(id);global.window={};require(file);const b=window["BANK_"+id.toUpperCase()];
const {diffScore}=require("./diffscore");
const level=(items,n,i)=>i<n/3?1:i<2*n/3?2:3;
const todo=[];
for(const [L,typed] of [[b.Q,0],[b.TQ,1]]){
  const items=[];L.forEach(q=>{if(![1,2,3].includes(q.d))items.push([diffScore(q,typed),q])});
  items.sort((x,y)=>x[0]-y[0]);items.forEach(([,q],i)=>todo.push([q,level(items,items.length,i),typed]));
}
let src=fs.readFileSync(file,"utf8").split("\n"),done=0,miss=[];
const quoted=s=>JSON.stringify(s);
for(const [q,d,typed] of todo){
  const cands=[];
  src.forEach((l,i)=>{if(l.includes(quoted(q.q))||l.includes(quoted(q.q).slice(1,-1).replace(/\\"/g,'"')))cands.push(i)});
  const key=quoted(String(q.o?q.o[q.a||0]:q.a[0]));
  let ok=cands.filter(i=>src[i].includes(key)||src[i].includes(key.slice(1,-1)));if(ok.length===0)ok=cands;
  if(q.img)ok=ok.filter(i=>src[i].includes('img:"'+q.img+'"'));
  ok=ok.filter(i=>{const t=src[i].trimEnd();return /\)\s*;?$/.test(t)||/\}\s*,?$/.test(t)});
  if(ok.length!==1){miss.push((cands.length?"ambiguous":"not found")+": "+q.q.slice(0,50));continue}
  let l=src[ok[0]];const t=l.trimEnd(),tail=l.slice(t.length);
  if(/\)\s*;?$/.test(t))l=t.replace(/\)(\s*;?)$/,(typed&&!q.n?",null,":",")+d+")$1")+tail;                 // m(...,"e") -> m(...,"e",d)
  else l=t.replace(/\}(\s*,?)$/,",d:"+d+"}$1")+tail;                                // {..} -> {..,d:N}
  src[ok[0]]=l;done++;
}
console.log(id+": "+todo.length+" questions without a level, "+done+" written"+(miss.length?", "+miss.length+" not matched":""));
miss.slice(0,12).forEach(m=>console.log("  "+m));
if(!dry)fs.writeFileSync(file,src.join("\n"));
