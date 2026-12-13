// Final-exam quiz (Sociology · Final exam, Sessions 16–17). Concepts, authors, sessions and class examples from the revision kit; English, like the exam.
window.BANK_FINAL16=(function(){
const Q=[],TQ=[],FACTS=[];
const SUF=[" only"," alone"," overall"," as well"," in class"," in practice"," in the 1980s"," in the long run"," in the readings"," in most countries"," as a general rule"," in modern societies"," as discussed in class"," according to the course"," throughout the semester",", per the course notes"];
let hs=0;
const pad=(w,L)=>{let x=w.replace(/\.$/,"");const used=new Set();for(let k=0;k<2;k++){const g=L-x.length;if(g<3)break;const c=SUF.filter(f=>!used.has(f)&&f.length<=g+2).sort((a,b)=>b.length-a.length);if(!c.length)break;const f=c[(hs++)%Math.min(3,c.length)];used.add(f);x+=f}return x};
const m=(s,t,q,ok,wr,e,d)=>{const L=ok.length;if(true)wr=wr.map(w=>L-w.length>=3?pad(w,L-(hs%2)):w);return mm(s,t,q,ok,wr,e,d)};
const mm=(s,t,q,ok,wr,e,d)=>Q.push({s,t,q,o:[ok,...wr],a:0,e:e.length<45?e+" Answer: "+ok+".":e,d});
const vf=(s,q,v,e,d)=>Q.push({s,t:"True or false",q,o:v?["True","False"]:["False","True"],a:0,e:"This is "+(v?"true":"false")+". "+e,tf:true,d});
const ty=(s,q,a,e,n,d)=>TQ.push(Object.assign({s,q,a,e:e+" Answer: "+a[0]+"."},n?{n}:{},d?{d}:{}));
const F=(s,t,d,al)=>FACTS.push([s,"final16","p",t,d,al||t]);

// ===== S16 =====
m(1,"Marshall","Which author is tied to citizenship theory with civil, political and social rights?","T. H. Marshall",["Esping-Andersen","Rawls","Keynes"],"Example: the NHS.",1);
m(1,"Marshall","Which institution illustrates social rights per Marshall?","The NHS",["Schengen","Starlink","The IMF"],"Social rights.",1);
m(1,"Theories","Marxist authors defend which theory of welfare, as opposed to the functionalist theory?","The conflict theory of welfare",["The citizenship theory of welfare","The ideal-type theory of welfare","The decommodification theory"],"Conflict theory (Marxists) versus functionalist theory.",2);
m(1,"Keynes","Countercyclical policy and the New Deal are tied to…","Keynes",["Marshall","Thatcher","Ferrera"],"Keynesianism.",1);
m(1,"Welfare","Mussolini and Hitler illustrate which type of welfare?","Authoritarian / exclusionary welfare",["Social-democratic welfare","Liberal welfare","Familialist welfare"],"Exclusionary.",2);
m(1,"Esping-Andersen","Which author wrote the three worlds of welfare capitalism (1990)?","Gøsta Esping-Andersen",["T. H. Marshall","John Rawls","Max Weber"],"Social-democratic, conservative-corporatist, liberal.",1);
m(1,"Esping-Andersen","Which pairing of regime and country is right?","Social-democratic: Sweden; corporatist: Germany; liberal: USA",["Social-democratic: USA; liberal: Sweden","Corporatist: Sweden; liberal: Germany","Liberal: Germany; social-democratic: Italy"],"Three worlds.",1);
m(1,"Decommodification","Decommodification is high in…","Sweden",["The USA","Italy","Spain"],"Low in the USA.",2);
m(1,"Familialism","Which countries illustrate familialism / male breadwinner?","Spain and Italy",["Sweden and Denmark","USA and UK","France and Germany"],"Familialism.",2);
m(1,"Weber","Which author is tied to ideal types?","Max Weber",["Esping-Andersen","Giddens","Rawls"],"Ideal types.",1);
m(1,"Rawls","Which author proposed the veil of ignorance (1971)?","John Rawls",["John Keynes","Max Weber","Marshall"],"Rawls.",1);
m(1,"Austerity","Benefit cap and bedroom tax in 2010 illustrate…","Austerity and “work should pay” in the UK",["Universalism in Sweden","Authoritarian welfare","Digital welfare"],"Taylor-Gooby; Giddens.",2);
m(1,"Ferrera","Which author used the term semi-sovereign welfare states?","Ferrera",["Lister","Giddens","Taylor-Gooby"],"Ferrera.",3);
m(1,"Lister","Which author is tied to the “age of responsibility”?","Lister",["Ferrera","Marshall","Desmond"],"Lister.",3);
m(1,"Giddens","Gated communities illustrate…","Social exclusion at the top (Giddens)",["Decommodification","Familialism","Targeting"],"Giddens.",2);
m(1,"Digital welfare","Which cases illustrate digital welfare and algorithmic bias?","Estonia, Robo-debt and the Dutch scandal",["Mondragon, Fagor and Gore","Sudan 2019 and Serbia 2000","Schengen and Starlink"],"Digital divide.",2);
m(1,"Universalism","What is means-testing?","Targeting benefits to those below an income threshold",["Giving every citizen the same benefit","Taxing the rich to fund the NHS","Letting families care for members"],"Universalism vs targeting; residualism.",2);
vf(1,"Decommodification is high in the USA and low in Sweden.",false,"Reverse.",2);
vf(1,"Esping-Andersen identified three worlds of welfare capitalism.",true,"1990.",1);
vf(1,"Ideal types come from Max Weber.",true,"Weber.",1);
ty(1,"Which author wrote about the three worlds of welfare capitalism?",["Esping-Andersen","Gøsta Esping-Andersen"],"Esping-Andersen.",null,1);
ty(1,"Which philosopher proposed the veil of ignorance?",["Rawls","John Rawls"],"John Rawls.",null,1);
// ===== S17 =====
m(2,"Movements","Which authors are tied to the definition of social movements as durable collective efforts of non-elites?","Tilly, Tarrow and McAdam",["Marx, Weber and Smith","Müller, Dryzek and Altman","Kant, Berlin and Sandel"],"Disruptive tactics.",2);
m(2,"Types","Which examples fit reform, revolutionary, reactionary, self-help and religious movements?","#MeToo, Arab Spring, anti-abortion, AA",["Fridays for Future, BLM, Anonymous","Mondragon, Gore, Publix","Uber, Glovo, Upwork"],"Types.",2);
m(2,"Opportunity","Political opportunity structures are tied to…","McAdam and Tarrow",["Tilly and Gladwell","Shirky and Morozov","Chenoweth and Tufekci"],"POS; Tilly: repertoires of action.",2);
m(2,"Ties","Gladwell and Shirky debated…","Weak versus strong ties",["Hard versus soft power","Core versus periphery","Left versus right"],"Greensboro sit-in, Change.org.",2);
m(2,"Private politics","Greenpeace versus Nestlé over KitKat in 2010 illustrates…","Private politics",["Hacktivism","Cognitive liberation","Pillars of support"],"Targeting firms.",2);
m(2,"Digital","Which author critiques clicktivism (slacktivism)?","Morozov",["Chenoweth","Tufekci","McAdam"],"Slacktivism; hacktivism: Anonymous.",3);
m(2,"Connective","Arab Spring and Fridays for Future illustrate…","Connective (and affective) action",["Hacktivism only","Private politics","Defections"],"Digital age.",2);
m(2,"Chenoweth","Which author proposed the 3.5 % rule?","Erica Chenoweth",["Doug McAdam","Zeynep Tufekci","Charles Tilly"],"Sudan 2019, Serbia 2000.",1);
m(2,"Chenoweth","The Philippines 1986 illustrates which concept?","Defections of pillars of support",["Cognitive liberation","Clicktivism","Momentum"],"Chenoweth.",2);
m(2,"McAdam","Bouazizi illustrates which concept?","Cognitive liberation (McAdam)",["Private politics","Hacktivism","Connective action"],"McAdam.",2);
m(2,"Momentum","Momentum equals…","Mass × velocity (Chenoweth & Belgioioso)",["Mass + tactics","Velocity ÷ mass","Strategy before tactics"],"Momentum.",3);
m(2,"Tufekci","Which author argues movements often do tactics before strategy, which makes digital movements fragile?","Zeynep Tufekci",["Erica Chenoweth","Evgeny Morozov","Doug McAdam"],"Digital fragility.",2);
m(2,"Case","Students occupy a campus, and the army stops obeying orders to repress them. Which Chenoweth concept?","Defections of the pillars of support",["The 3.5 % rule","Clicktivism","Hacktivism"],"Mini-case.",2);
vf(2,"Anonymous is an example of hacktivism.",true,"Hacktivism.",1);
vf(2,"Chenoweth's 3.5 % rule is tied to civil resistance.",true,"Chenoweth.",1);
ty(2,"Which author wrote about civil resistance and the 3.5 % rule?",["Chenoweth","Erica Chenoweth"],"Chenoweth.",null,1);
ty(2,"Which sociologist coined “cognitive liberation”?",["McAdam","Doug McAdam"],"Doug McAdam.",null,2);

F(1,"Citizenship theory","T. H. Marshall: civil, political and social rights (NHS)");
F(1,"Three worlds of welfare capitalism","Esping-Andersen (1990): social-democratic, conservative-corporatist, liberal");
F(1,"Decommodification","Esping-Andersen: high in Sweden, low in the USA");
F(1,"Veil of ignorance","John Rawls (1971)");
F(1,"Ideal types","Max Weber");
F(2,"Repertoires of action","Charles Tilly");
F(2,"3.5 % rule","Erica Chenoweth: civil resistance (Sudan 2019, Serbia 2000)");
F(2,"Cognitive liberation","Doug McAdam (Bouazizi)");
F(2,"Momentum","Chenoweth & Belgioioso: mass × velocity");
F(2,"Tactics before strategy","Zeynep Tufekci: digital fragility");
return {id:"final16",title:"Sociology · Final exam, Sessions 16–17",kw:"sociologie sociology socio final exam sessions 16 17 welfare esping-andersen social movements chenoweth",subject:"Welfare state 2026 · Social movements",lang:"en",sess:{"1":"S16 · Welfare state 2026","2":"S17 · Social movements"},tags:{"1":"S16 Welfare","2":"S17 Movements"},unit:["part","parts","a part"],balance:true,Q,TQ,facts:FACTS};
})();
