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

// extra
m(1,"Esping-Andersen","A regime where benefits are tied to occupation and status and the family is central is…","Conservative-corporatist",["Social-democratic","Liberal","Residual"],"Germany and France.",2);
m(1,"Esping-Andersen","Which regime is means-tested, stigmatising and highly commodified?","Liberal (USA)",["Social-democratic (Sweden)","Conservative-corporatist (Germany)","Familialist (Spain)"],"Esping-Andersen, 1990.",2);
m(1,"Esping-Andersen","What criterion do the three worlds use?","Decommodification",["Tax rate alone","Democracy index","Union density"],"Degree to which welfare is free from the market.",1);
m(1,"Marshall","Marshall's order of citizenship rights in England is…","Civil (18th), political (19th), social (20th century)",["Social, civil, political","Political, social, civil","Civil, social, political"],"T. H. Marshall (1973).",2);
m(1,"Marshall","One criticism of Marshall is that…","He studied one case and focused on the nation-state",["He ignored social rights","He denied the NHS","He wrote only about the USA"],"Giddens & Sutton.",3);
m(1,"Giddens","For functionalists, the welfare state…","Integrates industrial society",["Reproduces a healthy workforce for capital","Is a tool of Nazi regimes","Is a market failure"],"Marxists: reproduces labor for capitalism.",3);
m(1,"UK austerity","Which measures belong to UK austerity since 2010?","Universal Credit, benefit cap, bedroom tax",["NHS creation and universal pensions","Decommodification of housing","Citizens' assemblies"],"“Work should pay”.",2);
m(1,"UK austerity","How was the UK benefit cap set in the reading?","£26,000",["£2,600","£60,000","£12,000"],"Giddens & Sutton.",3);
m(1,"Hemerijck","Which author listed five pressures on welfare states (exogenous, endogenous, historical, supranational, political)?","Hemerijck",["Lister","Pierson","Ferrera"],"Ferrera: semi-sovereign; Pierson: inertia.",3);
m(1,"Lister","“An age of responsibility” comes from…","Lister",["Pierson","Rawls","Keynes"],"Welfare remodelling.",3);
m(1,"Desmond","Desmond's Forced Out is about…","Evictions of the poor in Milwaukee under a liberal regime",["Gated communities in Spain","The NHS in London","Algorithmic welfare in Estonia"],"Arleen, mother of two.",3);
m(1,"WeWork","What does WeWork's fall show, per Rudra?","Workers want job security, not wellness webinars or ping-pong",["Workers want more office utopias","Cooperatives always fail","Remote work is illegal"],"New Statesman 2023.",3);
m(1,"Rawls","Fair principles of justice are those chosen…","Without knowing one's future social position",["Knowing exactly one's future position","By market prices","By a majority referendum"],"Veil of ignorance (1971).",1);
m(1,"Case","A 2010-style reform gives families a benefit cap and a bedroom tax while the State shifts risk to individuals. Which concept?","Austerity and “age of responsibility”",["Decommodification","Corporatism","Digital divide"],"Mini-case.",2);
vf(1,"According to Esping-Andersen, decommodification is highest in liberal regimes such as the USA.",false,"It is highest in social-democratic regimes (Sweden).",1);
vf(1,"For Marxists, welfare reproduces a healthy and educated workforce for capitalism.",true,"Conflict theory.",2);
m(2,"Chenoweth","According to Chenoweth, non-violent campaigns tend to succeed when…","Mass participation causes defections within the regime's pillars of support",["They are morally superior","Violence is added at the end","They avoid disruption"],"Success depends on political power, not morality.",1);
m(2,"Chenoweth","Chenoweth's four success factors are…","Mass diverse participation, loyalty shifts, tactical variety, resilience",["Money, leaders, media, arms","Ideology, slogans, hashtags, funding","Elections, courts, parties, press"],"Chapter 2.",2);
m(2,"Chenoweth","Success rates under repression (1900-2019) were about…","45% for non-violent and 22% for violent campaigns",["22% non-violent and 45% violent","Equal at 30%","10% and 5%"],"Non-violent campaigns also last about 16 months.",3);
m(2,"Chenoweth","Is the 3.5% rule a fixed law?","No, it is a tendency: reaching it does not guarantee success",["Yes, any movement reaching it wins","Yes, only in democracies","Yes, only online"],"Mock exam trap.",1);
m(2,"Chenoweth","Otpor's approach was about…","95% preparation, 5% action",["50% preparation, 50% action","5% preparation, 95% action","All action, no planning"],"Serbia 2000.",3);
m(2,"Chenoweth","Which trigger illustrates unpredictable sparks?","Bouazizi in Tunisia and the WhatsApp tax",["Sykes-Picot","The Berlin Conference","The Fagor closure"],"Cognitive liberation.",2);
m(2,"Chenoweth","What predicts uprisings in Chenoweth's reading?","Political offenses and human rights violations, not poverty",["Poverty alone","Social media use","GDP growth"],"Chenoweth.",3);
m(2,"Gladwell","Gladwell argues the Greensboro sit-ins succeeded because of…","Strong ties and hierarchical organisation",["Weak ties on social media","Clicktivism","Private politics"],"Gladwell vs Shirky.",1);
m(2,"Tufekci","Tufekci warns that social media amplify the temptation to…","Put tactics before strategy",["Put strategy before tactics","Avoid protests","Rely only on elites"],"Digital fragility.",2);
m(2,"Case","A viral hashtag gathers 2 million signatures, then fades: no leaders, no demands, no organisation. Which diagnosis?","Clicktivism and tactics before strategy (Tufekci)",["Pillars of support defections","Connective action success","Cognitive liberation only"],"Mock-exam mini-case.",2);
m(2,"Case","The Greenpeace campaign against Nestlé's KitKat in 2010 is an example of…","Private politics",["Hacktivism","A reactionary movement","A self-help movement"],"Targeting firms for palm oil.",2);
m(2,"McAdam","Cognitive liberation is…","The collective realisation that a situation is unjust and can be changed",["Use of AI to free workers","A postcolonial theory of hybridity","Removing censorship on social media"],"McAdam.",1);
vf(2,"The 3.5% rule means any movement reaching 3.5% always wins.",false,"It is a tendency, not a law.",1);
vf(2,"Hacktivism and clicktivism are the same.",false,"Hacktivism: Anonymous; clicktivism: low-effort online actions.",3);

// xmark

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
