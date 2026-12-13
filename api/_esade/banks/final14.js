// Final-exam quiz (Sociology · Final exam, Sessions 14–15). Concepts, authors, sessions and class examples from the revision kit; English, like the exam.
window.BANK_FINAL14=(function(){
const Q=[],TQ=[],FACTS=[];
const SUF=[" only"," alone"," overall"," as well"," in class"," in practice"," in the 1980s"," in the long run"," in the readings"," in most countries"," as a general rule"," in modern societies"," as discussed in class"," according to the course"," throughout the semester",", per the course notes"];
let hs=0;
const pad=(w,L)=>{let x=w.replace(/\.$/,"");const used=new Set();for(let k=0;k<2;k++){const g=L-x.length;if(g<3)break;const c=SUF.filter(f=>!used.has(f)&&f.length<=g+2).sort((a,b)=>b.length-a.length);if(!c.length)break;const f=c[(hs++)%Math.min(3,c.length)];used.add(f);x+=f}return x};
const m=(s,t,q,ok,wr,e,d)=>{const L=ok.length;if(true)wr=wr.map(w=>L-w.length>=3?pad(w,L-(hs%2)):w);return mm(s,t,q,ok,wr,e,d)};
const mm=(s,t,q,ok,wr,e,d)=>Q.push({s,t,q,o:[ok,...wr],a:0,e:e.length<45?e+" Answer: "+ok+".":e,d});
const vf=(s,q,v,e,d)=>Q.push({s,t:"True or false",q,o:v?["True","False"]:["False","True"],a:0,e:"This is "+(v?"true":"false")+". "+e,tf:true,d});
const ty=(s,q,a,e,n,d)=>TQ.push(Object.assign({s,q,a,e:e+" Answer: "+a[0]+"."},n?{n}:{},d?{d}:{}));
const F=(s,t,d,al)=>FACTS.push([s,"final14","p",t,d,al||t]);

// ===== S14 =====
m(1,"Regimes","Which thinker is linked to the philosopher-king and rule by the wise (epistocracy)?","Plato",["Madison","Landemore","Müller"],"Plutocracy, oligarchy, epistocracy, technocracy are rule by wealth, few, knowers, experts.",1);
m(1,"Direct democracy","Which institutions illustrate Athenian direct democracy?","Ekklesia, Boule and Kleroterion",["Landsgemeinde, Thingvellir and Decidim","Senate, House and Supreme Court","Politburo, Soviet and Duma"],"Athens; the Landsgemeinde is a Swiss example.",2);
m(1,"Representative democracy","Which author is tied to representative (liberal) democracy?","Madison",["Plato","Dryzek","Altman"],"Madison also appears in S11 on separation of powers.",1);
m(1,"Tyranny of the majority","Which examples illustrate protection against the tyranny of the majority?","The electoral college and the Supreme Court",["Citizens' assemblies and sortition","Pol.is and LLM summaries","Referendums and plebiscites"],"Madison's concern; Mondragon also appears.",2);
m(1,"Electoral systems","Which pairing of electoral systems and countries is correct?","Proportional: NL and ES; FPTP: UK and US; mixed: Germany",["Proportional: UK and US; FPTP: NL and ES","Proportional: Germany; FPTP: France","Mixed: UK and US; FPTP: NL and ES"],"PR, FPTP, mixed.",2);
m(1,"Regimes","Which countries illustrate parliamentary, presidential and semi-presidential systems respectively?","UK, US and France",["France, UK and US","US, France and UK","Germany, Spain and UK"],"Parliamentary / presidential / semi-presidential.",2);
m(1,"Indices","Which indices measure democracy and autocratization?","EIU and V-Dem",["WEF and BlackRock","World Inequality Lab and Oxfam","Eurobarometer and Nielsen"],"Democracy indices.",2);
m(1,"Enclosure of power","Which author uses the notion of the enclosure of power (guarded parliaments, unreadable legislation)?","Hélène Landemore",["Jan-Werner Müller","John Dryzek","Isaiah Berlin"],"Open Democracy (2020).",2);
m(1,"Open democracy","Which examples of lot-drawn assemblies are cited for open democracy?","Thingvellir and Ireland",["Athens and Switzerland","Barcelona and Helsinki","Oregon and Slovakia"],"Landemore: assemblies drawn by lot.",2);
m(1,"Sortition","What are mini-publics chosen by lot?","Deliberative bodies of randomly selected citizens, like the Irish Citizens' Assembly",["Elected councils of local experts","Party conventions picking candidates","Online polls open to all"],"Dryzek et al. (2019); Landemore. Shin-Kori 2017 also.",2);
m(1,"Deliberative system","Which example illustrates a deliberative system (Dryzek)?","The Oregon Citizens' Initiative Review",["The Diagonale referendum","The Kleroterion in Athens","The Cambridge Analytica affair"],"Oregon.",2);
m(1,"Crisis","According to Dryzek, the crisis of democracy is a crisis of…","Communication, not of individual reason",["Individual reason, not of communication","Electoral turnout, not of trust","Economic growth, not of institutions"],"Crisis of communication.",2);
m(1,"Cultural cognition","Climate disagreement illustrates which concept (Dryzek)?","Cultural cognition: social identity shapes opinion",["Pars pro toto","Keyframing effect","Producerism"],"Cultural cognition.",2);
m(1,"Participation-washing","What does participation-washing or co-optation mean?","Consultations that lead to nothing",["Assemblies drawn by lot","Referendums with a high turnout","Open data portals for citizens"],"Consultations without follow-up.",2);
m(1,"Voting vs deliberating","Which author contrasted voting and deliberating, with the 2010 Diagonale referendum (12.7%)?","Quim Brugué",["Hélène Landemore","David Altman","Byung-Chul Han"],"Low turnout of 12.7%.",3);
m(1,"Digital democracy","Which cities are examples of public-common digital infrastructure (Decidim)?","Barcelona and Helsinki",["Athens and Dublin","Oregon and Stuttgart","Valencia and Davos"],"Decidim.",2);
m(1,"AI deliberation","Landemore (2023) examples of AI-augmented deliberation use which tools?","pol.is and LLMs",["Palantir and Starlink","Decidim and Wikipedia","Algo-sheriffs and cloud rent"],"Algocracy / AI-augmented deliberation.",2);
m(1,"Anxiety","Which authors link permanent crisis anxiety to the Global Flourishing Study?","Fernandez-Urbano & Kulic, and Byung-Chul Han",["Landemore and Dryzek","Müller and Rorty","Chancel and Piketty"],"Permanent crisis anxiety.",3);
vf(1,"In direct democracy, citizens decide laws themselves, as in Athens or the Landsgemeinde.",true,"Direct democracy.",1);
vf(1,"Open democracy, per Landemore, relies on elections only.",false,"It relies on lot-drawn assemblies.",2);
vf(1,"Dryzek describes the crisis as one of individual reason.",false,"It is a crisis of communication.",2);
vf(1,"Participation-washing means consultations without follow-up.",true,"Co-optation.",1);
ty(1,"Which author wrote Open Democracy (2020)?",["Landemore","Hélène Landemore"],"Hélène Landemore.",null,1);
ty(1,"Which Greek city gave the model of direct democracy?",["Athens"],"Athens.",null,1);
ty(1,"Which author is tied to representative democracy and the tyranny of the majority?",["Madison","James Madison"],"Madison.",null,2);
// ===== S15 =====
m(2,"Populism","Which author defines populism as moralized antipluralism?","Jan-Werner Müller",["Branko Milanovic","Richard Rorty","Joseph Nye"],"Pure people vs corrupt elite, plus exclusive representation.",1);
m(2,"Populism","Which two ingredients define populism per Müller?","People vs corrupt elite and exclusive representation",["Direct voting and decentralisation","Nationalism and protectionism","Deliberation and sortition"],"Antipluralism.",1);
m(2,"Populism","Farage's “real people” and Trump illustrate which concept?","Populism's claim to exclusive representation",["Producerism","Hard power","Micro-targeting"],"Pars pro toto; Lefort.",1);
m(2,"Pars pro toto","George Wallace illustrates which idea (Müller; Lefort)?","Pars pro toto: a part claims to be the whole people",["Elite capture of consultations","Illusory truth","Cloud mobilisation"],"Exclusive representation.",3);
m(2,"Producerism","Which party's “gypsy crime” rhetoric illustrates producerism?","Jobbik",["Brexit Party","Podemos","Syriza"],"Producerism (Müller).",3);
m(2,"Ambivalence","Which authors argue populism has ambivalent effects (2017)?","Mudde & Rovira Kaltwasser",["Müller & Lefort","Oreskes & Conway","Chancel & Piketty"],"Ambivalent effects.",2);
m(2,"Rorty","Which author linked populism and a strongman to economic roots, with the Rust Belt and Michael Moore?","Richard Rorty",["Jan-Werner Müller","Daniel Kahneman","David Altman"],"Economic roots.",3);
m(2,"Elephant chart","Which author is tied to the elephant chart, on winners and losers of globalisation?","Branko Milanovic",["Joseph Nye","Richard Rorty","Hélène Landemore"],"Elephant chart.",2);
m(2,"Bias","Which three mechanisms strengthen entrenched opinions?","Confirmation bias, backfire effect, echo chambers",["Framing, nudging, lobbying","Hard, soft and economic power","Tragedy, drift, sufficiency"],"Information bubbles.",2);
m(2,"Framing","“Grand Remplacement” is an example of…","The framing effect",["Illusory truth","Micro-targeting","Scapegoating only"],"Framing.",2);
m(2,"Scapegoating","“Globalist elites” as the cause of problems illustrates…","Scapegoating, dehumanisation and victimhood inversion",["Merchants of doubt","Soft power","Regulatory lag"],"Scapegoating.",2);
m(2,"Power","Which author's hard, economic and soft power categories appear unnamed in slides?","Joseph Nye",["Max Weber","Daniel Kahneman","Granovetter"],"Nye not named.",2);
m(2,"Kahneman","Which author is linked to the illusory truth effect (repetition makes things feel true)?","Daniel Kahneman",["Joseph Nye","Naomi Oreskes","Erik Altman"],"Repetition.",2);
m(2,"Doubt","Which authors wrote Merchants of Doubt, with tobacco and climate as examples?","Oreskes & Conway",["Dryzek & Landemore","Mudde & Müller","Scholz & Esposito"],"Merchants of doubt.",2);
m(2,"Cambridge Analytica","How many profiles were behind Cambridge Analytica's micro-targeting?","50 million",["5 million","500 million","50 thousand"],"Micro-targeting.",2);
m(2,"Lobbying","What share of AI Act meetings were with industry per Corporate Europe Observatory?","86%",["16%","46%","66%"],"Corporate lobbying, regulatory lag.",3);
m(2,"Altman","Which author (2026) contrasts automated plebiscites with augmented deliberation, with a 2023 Slovakia deepfake?","David Altman",["Quim Brugué","Hélène Landemore","Jan-Werner Müller"],"David Altman (2026).",3);
m(2,"Case","A party says only its supporters are “real people” and all critics are traitors. Which concept?","Populism as moralized antipluralism",["Participation-washing","Elephant chart","Deliberative system"],"Mini-case.",1);
m(2,"Case","A consultation is held, but its results are ignored. Which concept?","Participation-washing (co-optation)",["Producerism","Algocracy","Cultural cognition"],"Mini-case.",2);
vf(2,"Müller says populism is anti-elitist but pluralist.",false,"It is antipluralist.",1);
vf(2,"Repetition can make false claims feel true (illusory truth, Kahneman).",true,"Kahneman.",1);
vf(2,"The EU AI Act was lobbied mostly by civil society, 86% of meetings.",false,"86% of meetings were with industry.",2);
ty(2,"Which author wrote about populism as moralized antipluralism?",["Müller","Jan-Werner Müller"],"Müller.",null,1);
ty(2,"Which company harvested 50 million profiles for micro-targeting?",["Cambridge Analytica"],"Cambridge Analytica.",null,1);
ty(2,"Which author is linked to the elephant chart?",["Milanovic","Branko Milanovic"],"Milanovic.",null,2);

// extra
m(1,"Dryzek","According to Dryzek et al. (2019), the crisis of democracy is mainly…","A crisis of communication that deliberative mini-publics can help repair",["A crisis of individual rationality: citizens cannot reason","A crisis caused only by proportional representation","A crisis solved by more referendums"],"Not individual reasoning.",1);
m(1,"Dryzek","Polls are called “monological” because they…","Study isolated individual reasoning, not deliberation among people",["Measure only elite opinion","Are always manipulated by parties","Are published in a single language"],"They feed the epistocracy argument.",3);
m(1,"Dryzek","Which is an example of a mandatory deliberative poll before constitutional amendment?","Mongolia",["Sweden","Colombia","Slovakia"],"Dryzek et al.; also gram sabhas, Europolis.",3);
m(1,"Dryzek","Which experiment shows classical deliberative standards are not utopian, with multilingual quality deliberation?","Europolis",["Participedia","Stuttgart 21","#Ichbinhier"],"Europolis.",3);
m(1,"Dryzek","What does the Oregon Citizens' Initiative Review do?","A random citizen panel deliberates on a ballot measure and publishes pros and cons",["Elected experts draft the law","Parties debate on television","Citizens vote online on every bill"],"Deliberative system.",2);
m(1,"Dryzek","Which warning do Dryzek et al. give about deliberation?","It can become “symbolic cover for business as usual” or be captured by lobbies",["It always polarises groups further","It works only in small countries","It replaces elections entirely"],"Deliberative democratization will not just happen.",3);
m(1,"Case","A city selects 60 residents by lottery, stratified by age, income and area, who hear experts and deliberate for weekends. Which concept?","Sortition and a deliberative mini-public",["A referendum","Epistocracy","Participation-washing by definition"],"Mock-exam mini-case; contrast with voting.",2);
m(1,"Case","In that case, what is one risk of the lottery assembly?","Participation-washing: the council ignores the result",["Plutocracy through campaign donations","Tyranny of the majority at the polls","Producerism"],"Opponents: “the council will ignore the result anyway”.",2);
m(1,"Landemore","Landemore (2023) argues AI can…","Make democracy more inclusive and deliberative (pol.is, LLMs)",["Replace citizens' assemblies entirely","Only increase algocracy","Make voting unnecessary"],"AI-augmented deliberation.",2);
m(1,"Madison","James Madison's main concern about direct democracy was…","The tyranny of the majority",["Plutocracy","Epistocracy","Algocracy"],"Representation and checks as safeguards.",1);
m(1,"Landemore","Landemore's “enclosure of power” refers to…","Power inaccessible to ordinary citizens: guarded parliaments, unreadable laws",["Privatisation of common land in England","Proportional representation","AI concentrated in a few firms"],"Open Democracy.",1);
vf(1,"Direct democracy in Athens relied on the Ekklesia, Boule and Kleroterion.",true,"Athenian institutions.",1);
m(2,"Müller","For Müller, the necessary condition to be a populist is…","Being antipluralist: claiming only they represent the real people",["Criticising elites","Using social media to reach voters","Proposing redistributive economic policies"],"Anti-elitism is necessary but not sufficient.",1);
m(2,"Müller","Which are antipluralist but not populist, per Müller?","Leninists and religious fundamentalists",["Farage and Trump","Wallace and Berlusconi","Jobbik and the birthers"],"They have no morally pure people.",3);
m(2,"Müller","Populism arises with representative democracy. Müller calls it its…","Shadow",["Cure","Mirror","Ancestor"],"Nostalgia for holism (Rosenblum).",1);
m(2,"Müller","Which are Müller's three senses of “the people”?","The whole, the ordinary people, the cultural nation",["Workers, owners and the State","Elites, masses and experts","Citizens, residents and migrants"],"Defending the excluded is not populism.",3);
m(2,"Müller","Jobbik's “politician crime” and “gypsy crime” illustrates…","Producerism",["Pars pro toto","Illusory truth","Cultural cognition"],"Müller.",3);
m(2,"Mudde","Mudde & Rovira Kaltwasser (2017) argue populism…","Can have both positive and negative effects on democracy",["Always destroys democracy","Always improves representation","Is only an economic phenomenon"],"Ambivalent effects.",2);
m(2,"Milanovic","The elephant chart is used to show that…","Lower-middle classes of rich countries were relative losers of globalisation",["Global inequality has disappeared","Only the richest 1% lost","Populism is purely cultural"],"Breeding ground for populism.",2);
m(2,"Oreskes","Merchants of Doubt describes…","Manufacturing scientific doubt (tobacco, climate) to delay regulation",["Scientists selling data to Cambridge Analytica","The illusory truth effect","Populist framing on immigration"],"Seitz, Singer.",2);
m(2,"Kahneman","Repeating a falsehood until it feels familiar and true is Kahneman's…","Illusory truth effect",["Backfire effect","Framing effect","Confirmation bias"],"Repetition.",1);
m(2,"Cambridge Analytica","How did Cambridge Analytica obtain the data of 50 million users?","Through a quiz app (Aleksandr Kogan) on Facebook",["By hacking Facebook servers","By buying government records","Through a Google survey"],"Granville, NYT 2018; Mercer, Bannon.",3);
m(2,"Lobbying","According to Corporate Europe Observatory, industry share of AI meetings at the European Commission was…","86%",["26%","46%","6%"],"At the European Parliament: 66%.",3);
m(2,"Altman","Altman (2026) contrasts…","Automated plebiscites and augmented deliberation",["Hard and soft power","Core and periphery","Sortition and epistocracy"],"Slovakia deepfake 2023, India 2024.",3);
m(2,"Case","A poster says “WE ARE THE REAL PEOPLE… Stop Brussels' globalist elites.” Which concept and author?","Populism as moralized antipluralism (Müller)",["Cultural cognition (Dryzek)","Open democracy (Landemore)","Elephant chart (Milanovic) only"],"Mock-exam document analysis.",2);
vf(2,"For Müller, populism is simply a synonym of anti-elitism.",false,"Antipluralism is the core claim.",1);
vf(2,"Mudde & Rovira Kaltwasser argue populism can have both positive and negative effects.",true,"Ambivalent effects (2017).",1);

// xmark

F(1,"Open democracy","Hélène Landemore (2020): assemblies drawn by lot (Thingvellir, Ireland)");
F(1,"Enclosure of power","Landemore: guarded parliaments, unreadable legislation");
F(1,"Crisis of communication","Dryzek: the crisis is one of communication, not individual reason");
F(1,"Cultural cognition","Dryzek: social identity shapes opinion (climate)");
F(1,"Voting vs deliberating","Quim Brugué: Diagonale referendum 2010 (12.7%)");
F(2,"Populism","Jan-Werner Müller: moralized antipluralism");
F(2,"Merchants of doubt","Oreskes & Conway: tobacco, climate");
F(2,"Elephant chart","Branko Milanovic: winners and losers of globalisation");
F(2,"Micro-targeting","Cambridge Analytica: 50 million profiles");
F(2,"Automated plebiscites vs augmented deliberation","David Altman (2026): deepfake in Slovakia 2023");
return {id:"final14",title:"Sociology · Final exam, Sessions 14–15",kw:"sociologie sociology socio final exam sessions 14 15 democracy landemore populism muller deliberation",subject:"Democracy in flux · Populism, information and power",lang:"en",sess:{"1":"S14 · Democracy in flux","2":"S15 · Populism, information and power"},tags:{"1":"S14 Democracy","2":"S15 Populism"},unit:["part","parts","a part"],balance:true,Q,TQ,facts:FACTS};
})();
