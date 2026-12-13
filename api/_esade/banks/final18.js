// Final-exam quiz (Sociology · Final exam, Sessions 18–19). Concepts, authors, sessions and class examples from the revision kit; English, like the exam.
window.BANK_FINAL18=(function(){
const Q=[],TQ=[],FACTS=[];
const SUF=[" only"," alone"," overall"," as well"," in class"," in practice"," in the 1980s"," in the long run"," in the readings"," in most countries"," as a general rule"," in modern societies"," as discussed in class"," according to the course"," throughout the semester",", per the course notes"];
let hs=0;
const pad=(w,L)=>{let x=w.replace(/\.$/,"");const used=new Set();for(let k=0;k<2;k++){const g=L-x.length;if(g<3)break;const c=SUF.filter(f=>!used.has(f)&&f.length<=g+2).sort((a,b)=>b.length-a.length);if(!c.length)break;const f=c[(hs++)%Math.min(3,c.length)];used.add(f);x+=f}return x};
const m=(s,t,q,ok,wr,e,d)=>{const L=ok.length;if(true)wr=wr.map(w=>L-w.length>=3?pad(w,L-(hs%2)):w);return mm(s,t,q,ok,wr,e,d)};
const mm=(s,t,q,ok,wr,e,d)=>Q.push({s,t,q,o:[ok,...wr],a:0,e:e.length<45?e+" Answer: "+ok+".":e,d});
const vf=(s,q,v,e,d)=>Q.push({s,t:"True or false",q,o:v?["True","False"]:["False","True"],a:0,e:"This is "+(v?"true":"false")+". "+e,tf:true,d});
const ty=(s,q,a,e,n,d)=>TQ.push(Object.assign({s,q,a,e:e+" Answer: "+a[0]+"."},n?{n}:{},d?{d}:{}));
const F=(s,t,d,al)=>FACTS.push([s,"final18","p",t,d,al||t]);

// ===== S18 =====
m(1,"Colonialism","Which poem by Kipling (1899) is tied to colonial ideology?","The White Man's Burden",["The Idea of a Borderless World","The Tyranny of Merit","Open Democracy"],"Colonialism.",1);
m(1,"Borders","Which examples show artificial borders?","Sykes-Picot 1916 and the Durand Line",["Schengen and AUKUS","Rana Plaza and Fagor","Patagonia and Buen Vivir"],"Berlin Conference 1884-85.",2);
m(1,"Trade","Indian textiles and Gandhi illustrate…","The primary commodity trap and unequal exchange",["Brain drain","Fortress Europe","Right of abode"],"Unequal exchange.",2);
m(1,"Wallerstein","Which author gave world-systems theory (core, semi-periphery, periphery)?","Immanuel Wallerstein",["Achille Mbembe","Dipesh Chakrabarty","Frantz Fanon"],"Cobalt; fast fashion.",2);
m(1,"Postcolonial","Which names are tied to postcolonial and decolonial thought?","Fanon, Said, Spivak, Bhabha, Quijano and Mignolo",["Kant, Berlin and Sandel","Landemore and Dryzek","Scholz and Esposito"],"Epistemic justice.",2);
m(1,"Weber","Which author defined the monopoly of legitimate violence (1919)?","Max Weber",["Mbembe","Wallerstein","Hardin"],"Weber.",1);
m(1,"Mbembe","Which author wrote The Idea of a Borderless World?","Achille Mbembe",["Dipesh Chakrabarty","Hagar Kotef","Yvon Chouinard"],"Fourth freedom, managed mobility; Kotef; Schengen.",1);
m(1,"Mbembe","Which concept does Mbembe defend?","Right of abode",["Right of conquest","Right of return","Right to strike"],"Right of abode.",2);
m(1,"Labels","The contrast between expats and migrants shows…","That labels matter (Focus Roger)",["Techno-feudalism","Cloud mobilisation","Planetary boundaries"],"Brain drain.",2);
m(1,"Nomads","Digital nomads and 22@ Barcelona illustrate…","Gentrification",["Decolonisation","Cloud rent","Responsibilization"],"22@.",2);
m(1,"Chakrabarty","Which author wrote The Climate of History (2009) on the Anthropocene?","Dipesh Chakrabarty",["Achille Mbembe","Yvon Chouinard","Immanuel Wallerstein"],"Species history.",2);
m(1,"Climate refugees","Which article by Özdemir (Politico, 2023) addressed climate refugees and “Fortress Europe”?","Climate Refugee Crisis",["Buen Vivir","Patagonia","Global Justice Report"],"Fortress Europe.",3);
m(1,"Buen Vivir","Which example illustrates Buen Vivir?","Mayan weavers of Chiapas",["Uber drivers in Barcelona","Amazon warehouses","Irish Citizens' Assembly"],"Albarrán González & Campbell.",2);
m(1,"Patagonia","Which founder made Patagonia a purpose company in 2022 (“Earth is our only shareholder”)?","Yvon Chouinard",["Jeff Bezos","Elon Musk","Mark Zuckerberg"],"Patagonia.",2);
vf(1,"Sykes-Picot 1916 is an example of an artificial border.",true,"Artificial borders.",1);
vf(1,"Wallerstein is the author of The Climate of History.",false,"Chakrabarty.",2);
ty(1,"Which author wrote The Idea of a Borderless World?",["Mbembe","Achille Mbembe"],"Mbembe.",null,1);
ty(1,"Which author gave world-systems theory?",["Wallerstein","Immanuel Wallerstein"],"Wallerstein.",null,2);
// ===== S19 =====
m(2,"Risks","Which organisation published the global risks report in 2026?","The World Economic Forum",["The IMF","The WTO","BlackRock"],"Global risks.",2);
m(2,"Protectionism","Trump's tariffs and chip restrictions illustrate…","Protectionism, reshoring and decoupling",["Multilateralism","Sufficiency","Digital Omnibus"],"Protectionism.",1);
m(2,"WTO","Since when is the WTO paralysed?","2019",["1995","2008","2023"],"Erosion of multilateralism.",3);
m(2,"Voting","Which rule did the Global Justice Report propose instead of consensus?","Double majority: 55% of countries and 60% of population",["Simple majority of states","Veto for the top five economies","Unanimity of all members"],"Consensus vs double majority.",2);
m(2,"GJR","Which authors are tied to global plutocracy and one person one vote at the IMF?","Chancel, Piketty et al.",["Hardin and Nye","Mbembe and Fanon","Scholz and Esposito"],"GJR 2026.",2);
m(2,"Non-state","Starlink, Meta, FSC and MSF illustrate…","Non-state actors filling governance vacuums",["Multipolar blocs","Planetary boundaries","Risk-based regulation"],"Governance vacuums.",2);
m(2,"Multipolar","AUKUS illustrates…","A multipolar world",["A global wealth tax","Digital Omnibus","Sufficiency"],"Multipolar.",2);
m(2,"Sufficiency","In the GJR, sufficiency reduces working hours from…","2,100 to 1,000 hours per year",["2,100 to 1,800 hours","1,000 to 500 hours","2,500 to 2,100 hours"],"GJR.",3);
m(2,"Wealth tax","The GJR proposes a global wealth tax of…","20% per year on billionaires",["2% on all wealth","50% on corporations","10% on income"],"Global Justice Fund.",3);
m(2,"AI governance","Which examples are cited for global AI governance?","EU AI Act, ISO 42001 and AlgorithmWatch",["Starlink, Meta and MSF","AUKUS and Schengen","IMF, WTO and OECD"],"Six actor types (Focus Natalia).",3);
m(2,"AI Act","The EU AI Act is an example of…","Risk-based regulation",["Voluntary guidelines","Commodification","Reshoring"],"Risk-based.",1);
m(2,"Omnibus","Who published the Digital Omnibus on 19 Nov 2025?","The European Commission",["The IMF","The WEF","BlackRock"],"Draghi report.",3);
m(2,"Hardin","Which author wrote The Tragedy of the Commons (1968)?","Garrett Hardin",["Joseph Nye","Max Weber","Elinor Ostrom"],"Mutual coercion mutually agreed upon.",1);
m(2,"Hardin","Hardin's solution is…","“Mutual coercion mutually agreed upon”",["Total privatisation of all land","Voluntary action by individuals","A single world government"],"Hardin.",2);
m(2,"BlackRock","BlackRock's tool for S19 is the…","Geopolitical Risk Dashboard",["Global Justice Fund","Digital Omnibus","Planetary boundary index"],"Geopolitical risk.",2);
vf(2,"The Global Justice Report proposes one person one vote in global institutions.",true,"GJR.",1);
vf(2,"The Digital Omnibus was issued by the WEF.",false,"European Commission.",2);
ty(2,"Which author wrote The Tragedy of the Commons?",["Hardin","Garrett Hardin"],"Hardin.",null,1);
ty(2,"Which regulation is an example of risk-based regulation of AI?",["AI Act","EU AI Act"],"EU AI Act.",null,1);

// extra
m(1,"Wallerstein","A country mainly exporting raw materials like cobalt is in the…","Periphery",["Core","Semi-periphery","Anthropocene"],"World-systems theory.",1);
m(1,"Mbembe","Mbembe's “fourth freedom” is the freedom of…","Movement of people",["Capital","Goods","Services"],"Capital, goods and services already circulate.",1);
m(1,"Mbembe","What does Mbembe propose?","A right of abode, as in the Ghana constitution",["A global wealth tax","Stronger border biometrics","A UN army"],"Turn Africa into a vast space of circulation.",2);
m(1,"Mbembe","Precolonial Africa, for Mbembe, was marked by…","Porous borders and mobility as a driver of change",["Rigid borders and closed states","A single empire","Absence of trade"],"Mobility more than class struggle.",2);
m(1,"Mbembe","Black history, for Mbembe, is a history of…","Confinement (plantations, Black Codes, Bantustans, prisons)",["Free circulation","Peaceful borders","Colonial welfare"],"Partition made Africa a carceral space.",3);
m(1,"Kotef","Hagar Kotef's concept is…","Managed mobility: movement is both freedom and threat",["Open borders","Brain drain","Cloud rent"],"Liberal State as enemy of the always-moving.",3);
m(1,"Weber","The modern State, for Weber (1919), holds…","The monopoly of legitimate physical force in a territory",["The monopoly of economic production","All religious authority","Control of the world system"],"Weber.",1);
m(1,"Chakrabarty","Chakrabarty (2009) argues that in the Anthropocene…","Humans became a geological force, so we must think species history",["Human and natural history must be separate","Climate change concerns only scientists","Globalisation solved ecology"],"The Climate of History.",2);
m(1,"Patagonia","Chouinard's 2022 move at Patagonia is an example of…","A purpose company: “Earth is our only shareholder”",["An ESOP bought by workers","A platform cooperative","A command economy"],"Patagonia.",2);
m(1,"Buen Vivir","Buen Vivir is illustrated by…","Mayan weavers in Chiapas",["Digital nomads in Barcelona","Uber drivers","Mondragon engineers"],"Albarrán González & Campbell.",2);
m(1,"Labels","Calling a Western professional an “expat” and others “migrants” shows…","That labels matter",["That migration is always economic","That borders are natural","That brain drain is impossible"],"Focus Roger.",2);
m(1,"Case","Digital nomads move to 22@ in Barcelona and rents rise. Which concept?","Gentrification",["Brain gain without cost","Decoloniality","Digital welfare"],"Focus Roger.",2);
vf(1,"Mbembe argues free movement should be at the heart of Africa's future.",true,"Fourth freedom.",1);
vf(1,"For Wallerstein, the semi-periphery has no role in the world-system.",false,"It is the intermediate zone between core and periphery.",2);
m(2,"GJR","The Global Justice Report proposes to reform IMF voting towards…","One person, one vote (votes proportional to population)",["Votes proportional to GDP","A G7 veto","Private credit agencies"],"Global plutocracy to global democracy.",1);
m(2,"GJR","In the IMF today, Europe and North America have about how many times their demographic weight?","Four times",["Half","Equal","Ten times"],"GJR.",3);
m(2,"GJR","How much of GDP would the Global Justice Fund receive each year in 2026-2060?","10.3%",["1.03%","0.3%","30%"],"Financed mostly by the rich.",3);
m(2,"GJR","Which temperature outcome compares with current policies?","1.8°C with the plan versus more than 4°C",["4°C with the plan versus 1.8°C","1.5°C versus 2°C","3°C versus 3°C"],"GJR.",3);
m(2,"GJR","The GJR on sufficiency says…","Targeted sufficiency beats uniform degrowth",["Degrowth is useless","Work hours should rise","Sufficiency is impossible"],"1.8°C vs 1.9°C.",3);
m(2,"GJR","The GJR says what stands in the way is…","Political choice, not technical impossibility",["Technical impossibility","Lack of money","Lack of scientists"],"Quote.",2);
m(2,"Hardin","In Hardin's tragedy of the commons, freedom in a commons…","Brings ruin to all unless “mutual coercion mutually agreed upon”",["Always leads to wealth","Needs no rules","Works best with no State"],"Hardin 1968.",1);
m(2,"Digital Omnibus","The Digital Omnibus (Nov 2025) is…","A package simplifying/softening EU digital rules for competitiveness",["A global wealth tax","A UN climate refugee treaty","A cooperative platform"],"After the Draghi report.",2);
m(2,"AI governance","Which actor types appear in Focus Natalia's global AI governance map?","Six types, such as EU AI Act, ISO 42001, AlgorithmWatch",["Only States","Only firms","Only the UN"],"Risk-based regulation.",3);
m(2,"Case","Starlink decides who can access internet in a war zone. Which concept?","Non-state actors filling governance vacuums",["Protectionism","Sufficiency","Double majority"],"Also Meta, FSC, MSF.",2);
vf(2,"Hardin's tragedy of the commons argues freedom in a commons can bring ruin to all.",true,"Solution: mutual coercion mutually agreed upon.",1);
vf(2,"The consensus rule is the GJR's preferred voting system.",false,"GJR proposes a double majority: 55% of countries and 60% of population.",2);

// xmark

F(1,"World-systems theory","Immanuel Wallerstein: core, semi-periphery, periphery");
F(1,"Borderless world","Achille Mbembe: fourth freedom, right of abode");
F(1,"Anthropocene","Dipesh Chakrabarty (2009): species history");
F(1,"Buen Vivir","Mayan weavers of Chiapas");
F(1,"Purpose company","Yvon Chouinard: Patagonia 2022");
F(2,"Double majority","GJR: 55% of countries and 60% of population");
F(2,"Global wealth tax","GJR: 20% per year on billionaires");
F(2,"Sufficiency","GJR: 2,100 to 1,000 hours a year");
F(2,"Tragedy of the commons","Garrett Hardin (1968): mutual coercion mutually agreed upon");
F(2,"Digital Omnibus","European Commission, 19 Nov 2025");
return {id:"final18",title:"Sociology · Final exam, Sessions 18–19",kw:"sociologie sociology socio final exam sessions 18 19 colonization mbembe global governance hardin",subject:"Colonization and decolonization today · Global governance",lang:"en",sess:{"1":"S18 · Colonization and decolonization today","2":"S19 · Global governance"},tags:{"1":"S18 Decolonization","2":"S19 Governance"},unit:["part","parts","a part"],balance:true,Q,TQ,facts:FACTS};
})();
