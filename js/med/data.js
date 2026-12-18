// Médecine: the course map. Titles follow the public programmes of French public faculties
// (PASS UE list and DFGSM2 UE list of Université Paris Cité, 2026-2027). The content itself is written for qwebbo.
(function () {
  var MED = window.MED;
  var G = 'stroke="#3DF2A4" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"';
  var D = 'stroke="#3A4C78" stroke-width="1" fill="none"';
  function thumb(inner) {
    return '<svg viewBox="0 0 260 128" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><radialGradient id="g" cx="50%" cy="50%" r="70%"><stop offset="0" stop-color="#16233F"/><stop offset="1" stop-color="#0B1220"/></radialGradient></defs><rect width="260" height="128" fill="url(#g)"/><path ' + D + ' d="M0 32H260M0 64H260M0 96H260M65 0V128M130 0V128M195 0V128"/>' + inner + "</svg>";
  }
  MED.LABS = [
    { id: "coeur", title: "Le cœur en action", d: "Cycle cardiaque, ECG, pressions, valves et volumes, synchronisés.", ue: ["Cardio-vasculaire", "Anatomie"], lv: "PASS · DFGSM2", icon: thumb('<path ' + G + ' d="M10 70H50l8-14 8 36 8-52 8 30H120l10-10 12 10H160l8-14 8 36 8-52 8 30H250"/>') },
    { id: "tension", title: "Pression artérielle : simulateur", d: "Fréquence, volume d'éjection, résistances : pilote la tension et déclenche le baroréflexe.", ue: ["Cardio-vasculaire", "Physiologie"], lv: "DFGSM2", icon: thumb('<path ' + G + ' d="M10 96C50 96 50 40 90 40S130 96 170 96 210 40 250 40"/><path stroke="#E5384F" stroke-width="2" fill="none" d="M10 78H250" stroke-dasharray="5 5"/>') },
    { id: "neurone", title: "Potentiel d'action", d: "Canaux Na⁺ et K⁺, seuil, période réfractaire, équation de Nernst.", ue: ["Biophysique", "Biologie cellulaire"], lv: "PASS · DFGSM2", icon: thumb('<path ' + G + ' d="M10 88H70C84 88 82 20 100 20S112 112 128 100 140 88 150 88H250"/><path stroke="#6B9BFF" stroke-width="1.6" fill="none" stroke-dasharray="4 4" d="M10 62H250"/>') },
    { id: "muscle", title: "Contraction musculaire", d: "Sarcomère, glissement des filaments, calcium et cycle des ponts d'union.", ue: ["Physiologie", "Histologie"], lv: "PASS · DFGSM2", icon: thumb('<g stroke="#E5384F" stroke-width="3" stroke-linecap="round"><path d="M30 44H230M30 64H230M30 84H230"/></g><g stroke="#DDE6FA" stroke-width="2"><path d="M60 38V90M130 38V90M200 38V90"/></g>') },
    { id: "poumon", title: "Respirer : ventilation et sang", d: "Diaphragme, pressions, courbe de dissociation de l'hémoglobine (effet Bohr).", ue: ["Pneumologie", "Biophysique"], lv: "PASS · DFGSM2", icon: thumb('<path stroke="#6B9BFF" stroke-width="2.4" fill="rgba(107,155,255,.15)" d="M90 28C60 40 46 80 56 104C70 108 90 98 100 84V28zM170 28C200 40 214 80 204 104C190 108 170 98 160 84V28z"/><path stroke="#DDE6FA" stroke-width="2.4" fill="none" d="M130 18V62M130 62L100 84M130 62L160 84"/>') },
    { id: "rein", title: "Le néphron", d: "Filtration, réabsorption segment par segment, ADH et aldostérone.", ue: ["Physiologie", "Reins"], lv: "DFGSM2 · DFGSM3", icon: thumb('<path stroke="#F2B04C" stroke-width="3" fill="none" stroke-linecap="round" d="M40 20C60 20 60 60 80 60S96 100 120 100 140 40 170 40 190 100 220 100"/><circle cx="40" cy="22" r="12" stroke="#E5384F" stroke-width="2.4" fill="rgba(229,56,79,.2)"/>') },
    { id: "cellule", title: "Cellule : mitose et dogme central", d: "Phases du cycle, réplication, transcription, traduction.", ue: ["Biologie cellulaire", "Biochimie"], lv: "PASS", icon: thumb('<ellipse cx="130" cy="64" rx="70" ry="44" stroke="#3CD0D0" stroke-width="2.4" fill="rgba(60,208,208,.1)"/><g stroke="#FF5A70" stroke-width="4" stroke-linecap="round"><path d="M110 52L124 76M124 52L110 76M136 52L150 76M150 52L136 76"/></g>') },
    { id: "digestif", title: "Tube digestif", d: "Du pharynx au côlon : enzymes, sécrétions, absorption, régulation.", ue: ["Digestif"], lv: "PASS · DFGSM2", icon: thumb('<path stroke="#F2B04C" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round" d="M130 14V40C100 44 96 74 128 78 170 82 210 70 200 96S120 104 70 100"/>') },
    { id: "embryo", title: "Embryologie : semaines 1 à 8", d: "Fécondation, blastocyste, gastrulation, neurulation, premiers organes.", ue: ["Histologie-Embryologie"], lv: "PASS", icon: thumb('<circle cx="60" cy="64" r="16" stroke="#3CD0D0" stroke-width="2.4" fill="rgba(60,208,208,.12)"/><g stroke="#FF5A70" stroke-width="2.4" fill="rgba(255,90,112,.14)"><circle cx="118" cy="56" r="9"/><circle cx="134" cy="56" r="9"/><circle cx="118" cy="72" r="9"/><circle cx="134" cy="72" r="9"/></g><ellipse cx="206" cy="64" rx="26" ry="16" stroke="#F2B04C" stroke-width="2.4" fill="rgba(242,176,76,.14)"/>') },
    { id: "immun", title: "Réponse immunitaire", d: "Innée, adaptative, anticorps IgM puis IgG, mémoire et rappel vaccinal.", ue: ["Immunologie"], lv: "DFGSM2", icon: thumb('<path ' + G + ' d="M10 108H70C100 108 110 36 140 36S190 90 250 100"/><path stroke="#6B9BFF" stroke-width="2.4" fill="none" d="M10 108H110C130 108 140 70 170 40S200 22 250 24"/>') }
  ];

  // PASS UE list (Université Paris Cité, 2026-2027) and DFGSM2 UE list, with the lab that covers each UE
  MED.PASS = [
    ["UE1", "Chimie", null], ["UE2", "Biochimie", "outils"], ["UE3", "Biologie cellulaire", "cellule"], ["UE4", "Physique", "outils"],
    ["UE5", "Histologie-Embryologie", "embryo"], ["UE6", "Santé publique", "outils"], ["UE7", "Sciences humaines et sociales", null], ["UE8", "Médicament", "outils"],
    ["UE9", "Maths-Biostatistiques", "outils"], ["UE10", "Anatomie", "coeur"], ["UE11", "Biophysique", "neurone"], ["UE12", "UE de filière (médecine)", "muscle"]
  ];
  MED.DFGSM2 = [
    ["UE1", "Bases cellulaires, biochimiques et génétiques des maladies", "cellule"], ["UE3", "Hématologie", null], ["UE6", "Cardio-vasculaire", "coeur"], ["UE7", "Pneumologie", "poumon"],
    ["UE9", "Pharmacologie générale", "outils"], ["UE10", "Digestif", "digestif"], ["UE11", "Endocrinologie, diabétologie, nutrition", "tension"], ["UE12", "Développement, reproduction, gynécologie", "embryo"], ["UE13", "Immunologie", "immun"], ["UE4", "Imagerie", null]
  ];
  MED.DFGSM3 = [["Reins et voies urinaires", "rein"], ["Appareil locomoteur", "muscle"], ["Système nerveux", "neurone"]];
})();
