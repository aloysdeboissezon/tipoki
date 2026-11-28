// Replaces the 3 wrong options of questions in a quiz bank source AND in its translations, without touching the right answer.
// Usage: node tools/apply-distractors.js patch.json      patch = {"bank":"populism","items":[{"i":12,"d":["..","..",".."],"es":[3],"en":[3],"ko":[3]}]}
// i = index in the bank's Q array (see: node tools/measure-bias.js <id> --list). Translation entries are optional per language.
const fs=require("fs"),path=require("path"),bp=require("./bankpath");
const patch=JSON.parse(fs.readFileSync(process.argv[2],"utf8")),id=patch.bank;
const file=bp.bankFile(id);global.window={};require(file);const bank=window["BANK_"+id.toUpperCase()];
const esc=(s,q)=>JSON.stringify(s).slice(1,-1).replace(/\\"/g,'"').replace(q==="'"?/'/g:/"/g,q==="'"?"\\'":'\\"');
// every spelling the string may have in source: JSON-style or with single quotes
function find(text,s,from,to){const out=[];for(const q of ['"',"'"]){const variants=new Set([esc(s,q),s]);for(const v of variants){const t=q+v+q,p=text.indexOf(t,from);if(p>=0&&(to===undefined||p<to))out.push({p,len:t.length,q})}}
  out.sort((a,b)=>a.p-b.p);return out[0]}
function replaceTokens(text,anchor,olds,news,label,correct){
  // the question text may occur several times (e.g. "Which came FIRST?"): take the line that also holds the right answer and the old options
  const cands=[];for(let a=text.indexOf(anchor);a>=0;a=text.indexOf(anchor,a+1)){let le=text.indexOf("\n",a);if(le<0)le=text.length;
    if(find(text,correct,a+anchor.length,le)&&olds.every(o=>find(text,o,a+anchor.length,le)))cands.push([a,le])}
  if(cands.length!==1)throw new Error(label+": "+(cands.length?"question text matches "+cands.length+" lines":"question text not found in source"));
  const [a,lineEnd]=cands[0],from=a+anchor.length,edits=[];
  for(let j=0;j<olds.length;j++){const f=find(text,olds[j],from,lineEnd);edits.push([f.p,f.len,f.q+esc(news[j],f.q)+f.q])}
  if(new Set(edits.map(e=>e[0])).size!==edits.length)throw new Error(label+": two options matched the same place");
  edits.sort((x,y)=>x[0]-y[0]);
  for(const [p,l,r] of edits.reverse())text=text.slice(0,p)+r+text.slice(p+l);return text}
// the anchor is the question text inside its own quotes
function anchorOf(text,q){const f=find(text,q,0);if(!f)throw new Error("question not found: "+q.slice(0,50));return text.slice(f.p,f.p+f.len)}
const outFile=patch.src?path.join(__dirname,"..",patch.src):file;
// translations (index aligned with the bank's Q)
const trs={};
const trFiles=[["js/banks/tr"],["api/_esade/tr"]].map(d=>path.join(__dirname,"..",d[0]));
for(const lang of ["es","en","ko"]){for(const d of trFiles){const f=path.join(d,id+"."+lang+".js");if(fs.existsSync(f)){global.window=global.window||{};trs[lang]={f,text:fs.readFileSync(f,"utf8")}}}}
const trEntry=(lang,i)=>{const T=trs[lang];if(!T)return null;const lines=T.text.split("\n"),qi=lines.findIndex(l=>/^Q:\[/.test(l));try{return JSON.parse(lines[qi+1+i].replace(/,$/,""))}catch(e){return null}};
// length guard: wrong options must look like the right one (this is what the longest-answer audit measured)
const x0=q=>q.o[0];const bad=[],ok=[];patch.items=patch.items.filter(it=>JSON.stringify(bank.Q[it.i].o.slice(1))!==JSON.stringify(it.d));for(const it of patch.items){const q=bank.Q[it.i],c=q.o[0].length,L=it.d.map(x=>x.length);
  const lo=c<25?Math.max(1,Math.floor(c*0.4)):Math.floor(c*0.72),hi=c<25?c*2+6:Math.ceil(c*1.3);
  if(!it.loose&&L.some(x=>x<lo||x>hi))bad.push("#"+it.i+" right="+c+" chars (allowed "+lo+"-"+hi+") wrong="+L.join("/")+" | "+q.o[0]);else{let tb=null;for(const lang of ["es","en","ko"]){if(!it[lang])continue;const x=trEntry(lang,it.i);if(!x){tb=lang+" entry unreadable";break}const cc=x[1].length,l2=cc<25?Math.max(1,Math.floor(cc*0.4)):Math.floor(cc*(lang==='ko'?0.5:0.6)),h2=cc<25?cc*2+6:Math.ceil(cc*(lang==='ko'?1.7:1.5));
    if(!it.loose&&it[lang].some(y=>y.length<l2||y.length>h2)){tb=lang+" right="+cc+" (allowed "+l2+"-"+h2+") wrong="+it[lang].map(y=>y.length).join("/");break}}
  if(tb)bad.push("#"+it.i+" "+tb+" | "+x0(q));else ok.push(it)}}
if(bad.length)console.error("SKIPPED (length window, fix and re-run these only):\n"+bad.join("\n"));const nWin=bad.length;
// balance gate: at most ~27% of the patch may leave the right answer as the longest option (chance level is 25%)
{const quota=Math.max(1,Math.floor(0.27*patch.items.length)),keep=[];let longest=0;
  for(const it of ok){const c=bank.Q[it.i].o[0].length,mx=Math.max(...it.d.map(x=>x.length));
    if(mx>=c||it.keep||longest<quota){if(mx<c&&!it.keep)longest++;keep.push(it)}
    else bad.push("#"+it.i+" right answer still the longest ("+c+" vs "+it.d.map(x=>x.length).join("/")+"): lengthen one wrong option | "+bank.Q[it.i].o[0])}
  if(keep.length!==ok.length)console.error("SKIPPED (balance):\n"+bad.slice(nWin).join("\n"));
  ok.length=0;ok.push(...keep)}
patch.items=ok;
let src=fs.readFileSync(outFile,"utf8"),n=0;
for(const it of patch.items){
  const q=bank.Q[it.i];if(!q)throw new Error("no question "+it.i);
  if(it.d.length!==3)throw new Error("need 3 options for "+it.i);
  if(new Set([q.o[0],...it.d].map(s=>s.toLowerCase())).size!==4)throw new Error("duplicate options for "+it.i+": "+q.q.slice(0,40));
  const old=q.o.slice(1),anchor=anchorOf(src,q.q);
  try{src=replaceTokens(src,anchor,old,it.d,"#"+it.i,q.o[0])}catch(e){console.error("FAILED "+e.message);continue}n++;
  for(const lang of Object.keys(trs)){if(!it[lang])continue;
    const T=trs[lang];const lines=T.text.split("\n"),qi=lines.findIndex(l=>/^Q:\[/.test(l));
    if(qi<0)throw new Error("no Q: in "+T.f);
    const li=qi+1+it.i,line=lines[li];let x;try{x=JSON.parse(line.replace(/,$/,""))}catch(e){throw new Error(lang+" #"+it.i+": cannot parse line "+(li+1))}
    if(x.length<6||x.length>7)throw new Error(lang+" #"+it.i+": unexpected entry shape");
    const nx=x.slice();nx[2]=it[lang][0];nx[3]=it[lang][1];nx[4]=it[lang][2];
    lines[li]=JSON.stringify(nx)+(/,$/.test(line)?",":"");T.text=lines.join("\n")}
}
fs.writeFileSync(outFile,src);for(const l of Object.keys(trs))fs.writeFileSync(trs[l].f,trs[l].text);
console.log(id+": "+n+" questions updated"+(Object.keys(trs).length?" (+ "+Object.keys(trs).join(", ")+" translations where given)":""));
