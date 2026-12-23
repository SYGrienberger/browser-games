// Iedereen die in meer dan één stukje verhaal voorkomt (vanaf gebied 4): zijn gezicht, kleren en stem. Wie met je
// vecht, krijgt in data/verhaal/<gebied>.js zijn waarden erbij. Je makkers staan in data/makkers.js. Puur.
import { STAD, WOUD } from "./verhaal.js";
import { ODO } from "./verhaal/castellum.js";

const s = (stof) => (id, rest = {}) => ({ id, stof, ...rest });
const veen = s("veen"), brand = s("brand"), zee = s("zee"), berg = s("berg"), runen = s("runen"), zilver = s("zilver"), goud = s("goud"), ijzer = s("ijzer");
// mens(naam, stem, [huid, lengte, buik, schouders], [kapsel, kleur], baard, uitrusting, wat er nog in het gezicht zit)
const mens = (naam, stem, [huid, lengte, buik, schouders], [haar, kleur], baard, uitrusting, ch = {}) => ({
  naam, titel: naam, stem, ch: { huid, lengte, buik, schouders, ...ch }, haar: { id: haar, kleur }, baard: { id: baard }, uitrusting,
});
const lang = (kleur, trim) => ({ id: "lang", kleur, trim }), tuniek = (kleur, trim) => ({ id: "tuniek", kleur, trim }), mantel = (kleur) => ({ id: "mantel", kleur });
const broek = (kleur) => ({ id: "broek", kleur }), ruit = (kleur) => ({ id: "ruit", kleur }), DOEK = { id: "lendendoek", kleur: "#e4dcc6" };
const ROOD = tuniek("#b8323a", "#e8b830"), LAARS = { id: "laarzen" }, WINDSEL = { id: "windsels" }, SANDAAL = { id: "sandalen" };
const rond = (stof, patroon, kleur, kleur2) => ({ id: "rond", stof, patroon, kleur, kleur2 }), scutum = (stof, kleur = "#b8323a", kleur2 = "#e8b830") => ({ id: "scutum", stof, kleur, kleur2 });

export const MENSEN = {
  // ---- uit de eerste drie gebieden
  varro: { ...STAD[2] }, ansgar: { ...WOUD[1] }, lucius: { ...WOUD[2] }, odo: { ...ODO.mens },
  // ---- de rode draad
  brinno: mens("Brinno", "Remko", [1, 2, 0, 2], ["halflos", "#d9a441"], "kort", { boven: lang("#2f5d8a", "#d9b44a"), onder: ruit("#3a4a5a"), schoenen: LAARS, pantser: veen("malien"), mantel: { id: "vel" }, sieraad: { id: "torques" }, wapen: veen("framea"), schild: rond("veen", "zon", "#2f5d8a", "#d9b44a") }, { teken: "wang" }),
  // ---- de Venen
  hemmo: mens("Oude Hemmo", "Tonny", [3, 0, 2, 1], ["kalend", "#d8d4c8"], "bakkebaarden", { boven: lang("#6a5a3a", "#4a3a2a"), onder: broek("#4a3a2a"), schoenen: WINDSEL, pantser: { id: "leer" }, wapen: veen("hasta") }),
  pullo: mens("Gnaeus Pullo", "Dex", [2, 1, 0, 1], ["warrig", "#3a2a1a"], "stoppel", { boven: tuniek("#7a3a34", "#8a7a4a"), onder: DOEK, schoenen: { id: "blootsvoets" }, pantser: veen("malien"), helm: veen("brons"), wapen: veen("gladius"), schild: scutum("veen", "#6a3a34", "#8a7a4a") }),
  wiske: mens("Moeder Wiske", "Annie", [0, 0, 1, 0], ["wildebos", "#c9c4b8"], "geen", { boven: lang("#3a4a2a", "#7ac943"), onder: { id: "jurk", kleur: "#2e3a24" }, schoenen: WINDSEL, mantel: mantel("#2a3324"), sieraad: { id: "beide" }, wapen: veen("knots") }, { neus: 4 }),
  // ---- het brandende dorp
  pomponius: mens("Pomponius de Hyena", "Don", [5, 1, 2, 1], ["krullen", "#1e1a18"], "sik", { boven: tuniek("#8a6a2a", "#e8b830"), onder: DOEK, schoenen: LAARS, pantser: brand("malien"), sieraad: { id: "beide" }, mantel: mantel("#6a3f8a"), wapen: brand("bijl") }),
  wido: mens("Wido", "Peter", [3, 2, 1, 2], ["staart", "#6a4a2a"], "vlecht", { boven: { id: "bloot" }, onder: broek("#4a3a2a"), schoenen: LAARS, pantser: { id: "leer", stof: "brand" }, armen: brand("armstukken"), wapen: brand("hamer") }),
  flavius: mens("Flavius Afer", "Jan", [8, 1, 0, 1], ["kort", "#1a1614"], "geen", { boven: ROOD, onder: DOEK, schoenen: LAARS, pantser: brand("lorica"), helm: brand("galea"), wapen: brand("gladius"), schild: scutum("brand") }),
  adalbert: mens("Adalbert", "Wouter", [1, 1, 0, 0], ["warrig", "#c9a040"], "geen", { boven: lang("#5f8f3a", "#c9b48e"), onder: ruit("#6a5a3a"), schoenen: { id: "blootsvoets" }, wapen: { id: "everspies" } }),
  saturninus: mens("Septimius Saturninus", "Ken", [4, 1, 0, 1], ["romeins", "#b8b4ae"], "geen", { boven: tuniek("#e4dcc6", "#6a3f8a"), onder: DOEK, schoenen: LAARS, pantser: brand("lorica"), helm: brand("galea"), armen: brand("manica"), benen: brand("ocreae"), mantel: mantel("#6a3f8a"), wapen: brand("spatha"), schild: scutum("brand", "#6a3f8a") }),
  // ---- de kust
  sextus: mens("Sextus Navius", "Harry", [4, 1, 2, 1], ["romeins", "#4a3a2a"], "bakkebaarden", { boven: tuniek("#2f5d8a", "#e4dcc6"), onder: DOEK, schoenen: SANDAAL, pantser: zee("leer"), helm: zee("brons"), mantel: mantel("#2f4a6a"), wapen: zee("spatha"), schild: rond("zee", "half", "#2f5d8a", "#e4dcc6") }),
  ewout: mens("Ewout Wrakhout", "Ed", [2, 1, 0, 1], ["dreads", "#8a7a5a"], "ruig", { boven: { id: "mouwloos", kleur: "#8a8478", trim: "#5a5a4a" }, onder: { id: "korte", kleur: "#5a5a4a" }, schoenen: { id: "blootsvoets" }, wapen: zee("pilum"), schild: rond("hout", "effen", "#8a7a5a", "#5a4a3a") }, { teken: "ooglap" }),
  tjalling: mens("Tjalling", "Dennis", [1, 2, 0, 1], ["vlechten", "#e8c060"], "snor", { boven: { id: "bloot" }, onder: broek("#2f4a5a"), schoenen: LAARS, pantser: zee("leer"), sieraad: { id: "armbanden" }, mantel: { id: "vel" }, wapen: zee("bijl"), schild: rond("zee", "ring", "#3f86b0", "#e4dcc6") }, { teken: "oorring" }),
  okke: mens("Okke Zoutbaard", "Ridge", [2, 2, 2, 2], ["manen", "#d8d4c8"], "tweevlecht", { boven: lang("#1e3a4a", "#e8b830"), onder: broek("#2a2a2a"), schoenen: LAARS, pantser: zee("schubben"), helm: zee("brons"), sieraad: { id: "beide" }, mantel: { id: "vel" }, wapen: zee("bijl"), schild: rond("zee", "kruis", "#1e3a4a", "#c8323c") }, { teken: "oog" }),
  // ---- het Hoogland
  ruthard: mens("Ruthard Steenhand", "Emile", [3, 1, 1, 2], ["opgeschoren", "#3a2a1a"], "ruig", { boven: { id: "mouwloos", kleur: "#5a5a5a", trim: "#3a3a3a" }, onder: broek("#3a3a3a"), schoenen: LAARS, pantser: berg("leer"), helm: berg("kap"), wapen: berg("bijl") }),
  gerbrand: mens("Gerbrand, zoon van Gerulf", "Rachid", [2, 2, 0, 1], ["wildebos", "#2e2624"], "stoppel", { boven: lang("#3a3a3a", "#8a1e24"), onder: broek("#2e2a24"), schoenen: WINDSEL, pantser: berg("leer"), helm: { id: "wolf" }, wapen: berg("bijl"), schild: rond("berg", "ring", "#3a3a3a", "#8a1e24") }),
  gunna: mens("Oude Gunna", "Ciska", [1, 0, 0, 0], ["vlechtkroon", "#e4e0d8"], "geen", { boven: lang("#4a3f6a", "#c9cfd8"), onder: { id: "jurk", kleur: "#3a3350" }, schoenen: WINDSEL, mantel: { id: "vel" }, sieraad: { id: "beide" }, wapen: runen("framea") }, { teken: "strepen" }),
  cornelius: mens("Cornelius Vulpes", "Hans", [5, 0, 2, 0], ["kalend", "#c0581e"], "sik", { boven: tuniek("#c0581e", "#e8b830"), onder: DOEK, schoenen: LAARS, pantser: berg("lorica"), helm: berg("galea"), sieraad: { id: "beide" }, mantel: mantel("#8a4a24"), wapen: berg("spatha"), schild: scutum("berg", "#c0581e") }),
  adelmar: mens("Adelmar Rotsvast", "Jerry", [2, 2, 1, 2], ["krijgersvlecht", "#8a8478"], "lang", { boven: lang("#4a5a6a", "#c9cfd8"), onder: ruit("#4a4a5a"), schoenen: LAARS, pantser: berg("malien"), sieraad: { id: "torques" }, mantel: { id: "vel" }, wapen: berg("hamer"), schild: rond("berg", "kruis", "#4a5a6a", "#c9cfd8") }),
  // ---- over de Rijn
  ulfhednar: mens("Ulfhednar", "Beren", [2, 2, 0, 2], ["manen", "#2e2624"], "ruig", { boven: { id: "bloot" }, onder: broek("#3a2a1a"), schoenen: { id: "blootsvoets" }, helm: { id: "wolf" }, mantel: { id: "vel" }, sieraad: { id: "armbanden" }, wapen: runen("bijl") }, { teken: "strepen", lijf: "littekens" }),
  sigrun: mens("Sigrun", "Lotte", [1, 2, 0, 1], ["vlecht", "#e8c060"], "geen", { boven: lang("#8a1e24", "#e4dcc6"), onder: ruit("#5a2a2a"), schoenen: LAARS, pantser: runen("schubben"), helm: runen("brons"), benen: runen("beenkappen"), mantel: mantel("#e4dcc6"), wapen: runen("spatha"), schild: rond("runen", "zon", "#e4dcc6", "#8a1e24") }),
  rebilus: mens("Quintus Rebilus", "Jim", [4, 1, 0, 2], ["halflos", "#5a4a3a"], "lang", { boven: lang("#5a6a3a", "#b8323a"), onder: ruit("#4a4a3a"), schoenen: LAARS, pantser: runen("lorica"), sieraad: { id: "torques" }, mantel: { id: "vel" }, wapen: runen("gladius"), schild: scutum("runen", "#5a6a3a", "#e4dcc6") }),
  veleda: mens("Veleda", "Judith", [0, 2, 0, 0], ["lang", "#f0e8d0"], "geen", { boven: lang("#e4dcc6", "#c9cfd8"), onder: { id: "jurk", kleur: "#e4dcc6" }, schoenen: { id: "blootsvoets" }, mantel: mantel("#c9cfd8"), sieraad: { id: "torques" }, wapen: { id: "geen" } }),
  // ---- Colonia
  calvus: mens("Aemilius Calvus", "Alexander", [3, 1, 0, 1], ["kaal", "#3a2a1a"], "geen", { boven: tuniek("#e4dcc6", "#b8323a"), onder: DOEK, schoenen: LAARS, pantser: goud("lorica"), helm: goud("galea"), armen: goud("manica"), benen: goud("ocreae"), mantel: mantel("#b8323a"), wapen: goud("spatha"), schild: scutum("goud", "#8a1e24") }, { blik: 2 }),
  venenus: mens("Publius Venenus", "Anko", [2, 0, 2, 0], ["romeins", "#e4e0d8"], "geen", { boven: lang("#e4dcc6", "#6a3f8a"), onder: { id: "rok", kleur: "#e4dcc6" }, schoenen: SANDAAL, sieraad: { id: "beide" }, mantel: mantel("#6a3f8a"), wapen: zilver("pugio") }),
  spiculus: mens("Spiculus", "Sidney", [6, 2, 0, 2], ["kort", "#1e1a18"], "kort", { boven: { id: "bloot" }, onder: { id: "lendendoek", kleur: "#b8323a" }, schoenen: SANDAAL, helm: zilver("galea"), armen: zilver("manica"), benen: zilver("ocreae"), wapen: zilver("gladius"), schild: scutum("zilver", "#2f5d8a") }),
  ferro: mens("Severus Ferro", "Polygoon", [4, 2, 0, 2], ["kort", "#5a4a3a"], "geen", { boven: tuniek("#2a2a2a", "#c9cfd8"), onder: DOEK, schoenen: LAARS, pantser: zilver("lorica"), helm: zilver("galea"), armen: zilver("manica"), benen: zilver("ocreae"), mantel: mantel("#2a2a2a"), wapen: zilver("spatha"), schild: scutum("zilver", "#2a2a2a", "#c9cfd8") }),
  draco: mens("Draco de Onverslagen", "Ronald", [7, 2, 0, 2], ["kaal", "#1a1614"], "hangsnor", { boven: { id: "bloot" }, onder: { id: "lendendoek", kleur: "#c8323c" }, schoenen: LAARS, helm: goud("galea"), armen: zilver("manica"), benen: zilver("ocreae"), sieraad: { id: "beide" }, wapen: zilver("bijl"), schild: rond("zilver", "ring", "#c8323c", "#e8b830") }, { lijf: "slang", teken: "oog" }),
  // ---- Vetera
  cerialis: mens("Petillius Cerialis", "Jeroen", [4, 1, 1, 1], ["romeins", "#8a8478"], "geen", { boven: tuniek("#b8323a", "#e8b830"), onder: DOEK, schoenen: LAARS, pantser: goud("lorica"), mantel: mantel("#6a3f8a"), wapen: { id: "geen" } }),
  ruiter: mens("Bataafse ruiter", "Jan", [1, 1, 0, 1], ["staart", "#d9b46a"], "snor", { boven: lang("#3f8f46", "#d9b44a"), onder: ruit("#6a5a3a"), schoenen: LAARS, pantser: zilver("malien"), helm: zilver("brons"), wapen: zilver("hasta"), schild: rond("zilver", "half", "#3f8f46", "#d9b44a") }),
  wacht: mens("Wacht", "Bernard", [4, 1, 1, 1], ["kort", "#2e2624"], "stoppel", { boven: ROOD, onder: DOEK, schoenen: LAARS, pantser: ijzer("lorica"), helm: ijzer("galea"), wapen: ijzer("hasta"), schild: scutum("ijzer") }),
};
// Ieders eigen truc (spel/vaardigheden/trucs.js). Kom je hem later weer tegen, dan ken je hem al.
const TRUC = {
  brinno: "mistspeer", hemmo: "polsstok", pullo: "lampworp", wiske: "ketelslok",
  pomponius: "graai", wido: "aambeeld", flavius: "kentje", saturninus: "discipline",
  sextus: "kapiteinsgroet", ewout: "visnet", tjalling: "snoetpak", okke: "kielhalen",
  ruthard: "mijnslag", gerbrand: "wolfssprong", gunna: "runen", cornelius: "goudstof", adelmar: "aardschok",
  ulfhednar: "berserk", sigrun: "witschild", rebilus: "wijnslok",
  venenus: "gifprik", spiculus: "buiging", ferro: "lijfwacht", draco: "slangenworg", calvus: "dossier",
};
for (const [id, truc] of Object.entries(TRUC)) MENSEN[id].truc = truc;
