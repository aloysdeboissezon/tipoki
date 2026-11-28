// Measures the "always pick the longest option" bias of each multiple-choice bank.
// Usage: node tools/measure-bias.js [id...] [--max 30] [--json] [--list]   (--list prints the offending questions, the right answer is always first)
// For every 4-option question (true/false excluded) the strategy picks the longest option (ties split evenly:
// a tie of k options that contains the right one counts 1/k). Chance = 25 %. Exit code 1 if a bank is above --max %.
const fs=require("fs"),bp=require("./bankpath");
const args=process.argv.slice(2),flag=n=>{const i=args.indexOf(n);return i<0?null:(args.splice(i,1),true)};
const mi=args.indexOf("--max");let max=30;if(mi>=0){max=+args[mi+1];args.splice(mi,2)}
const json=flag("--json"),list=flag("--list");
const ids=args.length?args:["acct3","compta2","justice","populism","regression","resistance","socio","structure"];
const rows=[],offenders=[];
for(const id of ids){
  global.window={};const f=bp.bankFile(id);delete require.cache[f];require(f);
  const b=window["BANK_"+id.toUpperCase()];let n=0,score=0,short=0,strict=0,two=0,nodiff=0;
  for(const q of b.Q){
    if(![1,2,3].includes(q.d))nodiff++;
    if(q.tf||q.o.length<3){two++;continue}
    const L=q.o.map(o=>String(o).length),m=Math.max(...L),k=L.filter(x=>x===m).length,a=q.a||0;
    const mn=Math.min(...L);if(L[a]===mn)short+=1/L.filter(x=>x===mn).length;
    n++;if(L[a]===m){score+=1/k;if(k===1)strict++;
      if(list)offenders.push({i:b.Q.indexOf(q),margin:m-Math.max(0,...L.filter((x,j)=>j!==a)),q})}
  }
  if(list){offenders.sort((x,y)=>y.margin-x.margin);
    console.log("# "+id+": "+offenders.length+" questions where the right answer is the longest (largest margin first)");
    const trf=["js/banks/tr","api/_esade/tr"].map(d=>require("path").join(__dirname,"..",d,id+".es.js")).find(fs.existsSync);let trq=null;
    if(trf){global.window=global.window||{};const w=global.window;require(trf);trq=window.BANK_TR[id+".es"].Q}
    for(const o of offenders)console.log((trq?"es"+trq[o.i][1].length+" ":"")+o.i+" c"+o.q.o[0].length+" "+JSON.stringify([o.q.q,...o.q.o]))}
  rows.push({id,mcq:n,longestPct:+(100*score/n).toFixed(1),shortestPct:+(100*short/n).toFixed(1),strictPct:+(100*strict/n).toFixed(1),twoOptions:two,noDifficulty:nodiff});
}
if(list){}else if(json)console.log(JSON.stringify(rows,null,1));
else{console.log("bank        MCQ  longest% shortest% strict%  2-opt  no-diff");
  for(const r of rows)console.log(r.id.padEnd(11),String(r.mcq).padStart(4),String(r.longestPct).padStart(8),String(r.shortestPct).padStart(9),String(r.strictPct).padStart(8),String(r.twoOptions).padStart(6),String(r.noDifficulty).padStart(8))}
process.exit(rows.some(r=>r.longestPct>max||r.shortestPct>max+5)?1:0);
