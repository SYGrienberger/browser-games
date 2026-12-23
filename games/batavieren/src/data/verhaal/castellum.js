// Gebied 3, Castellum: alle teksten (VERHAAL.md, gebied 3). Je bent rekruut bij het Tiende Legioen. Twee lijnen:
// de proef (tot je eed) en de dief in het kamp. Regels met een sleutel per makker: data/makkers.js.
// Wat je kiest over de dief en over Odo: data/keuzes.js.
import { MAKKERS } from "../makkers.js";

const ijzer = (id, rest = {}) => ({ id, stof: "ijzer", ...rest });
const ROOD = { id: "tuniek", kleur: "#b8323a", trim: "#e8b830" }, DOEK = { id: "lendendoek", kleur: "#e4dcc6" };

export const LEGER = [
  {
    naam: "Servius Bruto", titel: "Legionair die Germanen haat", truc: "poortram", stem: "Berend",
    intro: ["Op het oefenveld wacht een legionair zo breed als een poort. Servius Bruto.", "\"Kijk eens aan. Ze laten de barbaar met de grote jongens spelen.\"", "\"Vannacht zijn er weer zwaarden verdwenen. En wie slaapt er sinds kort in ons kamp? Precies. Een barbaar.\""],
    na: ["\"Geluk. Barbaren hebben altijd geluk.\""],
    ch: { huid: 4, lengte: 2, buik: 2, schouders: 2 }, haar: { id: "kort", kleur: "#3a2a1a" }, baard: { id: "stoppel" },
    uitrusting: { boven: ROOD, onder: DOEK, schoenen: { id: "laarzen" }, pantser: ijzer("lorica"), helm: ijzer("brons"), wapen: ijzer("gladius"), schild: { id: "scutum", kleur: "#c8323c", kleur2: "#e8b830" } },
    stats: { hp: 118, sta: 68, kracht: 8, beh: 5, pantser: 1, charisma: 2, blok: 0.3 }, beloning: 150,
  },
  {
    naam: "Wulfric", titel: "Bataafse hulptroeper", truc: "ruiterstoot", stem: "Olaf",
    intro: ["Bij de tenten van de hulptroepen telt een Bataaf zijn munten. Je kent dat gezicht.", "De man op de voorste rij, in Noviomagus. Hij juichte toen ook al niet.", "\"Wulfric. Ik dien voor het geld, niet voor de keizer. En jij? Jij poetst je helm alsof je het meent.\""],
    na: ["\"Je slaat als een van ons. Maar je staat als een van hen.\"", "\"Waar ik je van ken? Als ik het weer weet, zeg ik het je. Misschien.\""],
    ch: { huid: 1, lengte: 2, buik: 0, schouders: 2 }, haar: { id: "krijgersvlecht", kleur: "#c0581e" }, baard: { id: "hangsnor" },
    uitrusting: { boven: { id: "lang", kleur: "#3f8f46", trim: "#d9b44a" }, onder: { id: "ruit", kleur: "#6a5a3a" }, schoenen: { id: "laarzen" }, pantser: ijzer("malien"), mantel: { id: "mantel", kleur: "#3a4a2a" }, sieraad: { id: "armbanden" }, wapen: ijzer("spatha"), schild: { id: "rond", stof: "ijzer", patroon: "zon", kleur: "#3f8f46", kleur2: "#d9b44a" } },
    stats: { hp: 122, sta: 74, kracht: 8, beh: 7, pantser: 1, charisma: 3, blok: 0.45 }, beloning: 180,
  },
  {
    ...MAKKERS.decimus, titel: "Je makker, test je", truc: "veteraan",
    intro: ["Decimus wacht op het veld voor de poort. Hij leunt op zijn schild zoals een ander op een hek.", "\"Vijfentwintig jaar leger. Ik heb er honderd zien komen, en negentig zien huilen.\"", "\"Morgen doet de optio het echt. Vandaag doe ik het. Val mij aan, en hou je schild omhoog.\""],
    na: ["\"Goed. Je luistert met je voeten. Dat kan ik niemand leren.\""],
    stats: { hp: 128, sta: 76, kracht: 9, beh: 7, pantser: 1, charisma: 3, blok: 0.28 }, beloning: 210,
  },
  {
    naam: "Optio Rufus Tertius", titel: "Drilmeester van het Tiende", baas: true, truc: "lesgeven", stem: "Floris",
    fases: [{ onder: 0.35, naam: "DE LAATSTE LES", tekst: "Rufus gooit zijn mantel af. \"En nu echt!\"", stats: { kracht: 1, beh: 1 }, vaardigheden: ["brul"], brein: "woest" }],
    intro: ["Het hele kamp staat in rijen rond het plein. In het midden wacht optio Rufus Tertius, de drilmeester.", "\"Ik heb vierhonderd rekruten getest. Ik heb er nul gespaard.\"", "\"Blijf je staan, dan mag je zweren. Val je, dan mag je de paarden borstelen. Begin.\""],
    ch: { huid: 5, lengte: 1, buik: 0, schouders: 2, teken: "wang" }, haar: { id: "romeins", kleur: "#8a4a24" }, baard: { id: "geen" },
    uitrusting: { boven: ROOD, onder: DOEK, schoenen: { id: "laarzen" }, pantser: ijzer("lorica"), helm: ijzer("galea"), armen: ijzer("manica"), benen: ijzer("ocreae"), mantel: { id: "mantel", kleur: "#8a1e24" }, wapen: ijzer("gladius"), schild: { id: "scutum", kleur: "#8a1e24", kleur2: "#e8b830" } },
    stats: { hp: 152, sta: 84, kracht: 9, beh: 8, pantser: 1, charisma: 5, blok: 0.28 }, beloning: 420,
  },
];

// Je eerste keer in het kamp: Varro ontvangt je, en je leert je makkers kennen.
export const AANKOMST_LEGER = {
  poort: "Een dag lopen naar het oosten. Dan zie je de wallen, de torens en de adelaar. Castellum, het kamp van het Tiende Legioen.",
  // Varro onthoudt wat je in de arena deed (een oude save heeft die keuze soms nog niet)
  varro: {
    respect: "\"Daar is hij. Vergeet de arena, Batavier. Hier begin je onderaan. Maar je begint wel bij mij.\"",
    verneder: "\"Daar is mijn voetveeg. Weet je nog, mijn helm? Vanaf vandaag poets jij hem.\"",
  },
  ijzer: "\"IJzer haal je bij de wapenmeester, met het stempel van het kamp. De prijs gaat van je soldij af.\"",
  tent: "Hij wijst naar een tent. Daar zitten je makkers: drie mannen en één pan.",
  romein: {
    titus: "\"Jij! Ik leef nog, kijk maar! Ik bak hier het brood. Mijn moeder had bijna gelijk.\"",
    felix: "\"Felix. Rekruut, net als jij. Ze zeggen dat jij iemand doodde in de arena. Ik slaap aan de andere kant, goed?\"",
  },
  ziet: {
    gerulf: "Naast hem zit iemand die je kent. Zonder wolfskop, en met een lepel in zijn hand. Gerulf.",
    tammo: "Naast hem zit een Germaan die zijn schild vasthoudt alsof het van een ander is.",
  },
  germaan: {
    gerulf: "\"Kijk niet zo. Soldaat of strop, zeiden ze. En het eten is hier beter.\"",
    tammo: "\"Tammo. Ik weet ook niet wat ik hier doe. Fijn dat we met z'n tweeën zijn.\"",
  },
  decimus: "\"Decimus. Ga zitten. Schoenen uit, het is een nette tent.\"",
  weg: "Buiten telt iemand de zwaarden, en telt ze dan nog een keer. Er klopt iets niet.",
};

// Na Servius: de wapenmeester mist weer zwaarden, en Decimus denkt het zijne ervan.
export const GESTOLEN = {
  rek: "Achter hem telt de wapenmeester zijn rekken. Er zijn alweer twee zwaarden weg.",
  decimus: "\"Servius schreeuwt. Dieven schreeuwen niet. Die zeggen welterusten.\"",
};

// De nacht na Wulfric: de dief is je eigen makker.
export const DIEF = {
  nacht: "Die nacht hoor je ijzer tegen ijzer, achter de tenten. Je gaat kijken.",
  ziet: {
    gerulf: "Daar staat Gerulf, met vier zwaarden in een paardendeken. Je eigen makker.",
    tammo: "Daar staat Tammo, met vier zwaarden in een paardendeken. Je eigen makker.",
  },
  zegt: {
    gerulf: "\"Mijn jongens in het bos moeten ook eten. Met hout en steen lukt dat niet meer. Dankzij jou.\"",
    tammo: "\"Mijn broers wonen aan de overkant. Zij hebben niets meer. Ik dacht: Rome mist die paar zwaarden niet.\"",
  },
  lamp: "Verderop komt een lantaarn dichterbij. De wacht. Je hebt tien tellen.",
};

// De nacht voor de eed: Odo wil weg.
export const ODO = {
  poort: "De nacht voor de eed slaapt niemand goed. Bij de achterpoort staat iemand met een bundel onder zijn arm.",
  ziet: "Odo, een Bataaf uit de tent naast je. Hij is bleker dan de maan.",
  zegt: "\"Ik kan het niet. Morgen zweer ik trouw aan de mannen die ons dorp verbrandden. Laat me gaan. Alsjeblieft.\"",
  mens: {
    naam: "Odo", titel: "Rekruut", stem: "Elias", ch: { huid: 0, lengte: 1, buik: 0, schouders: 0 }, haar: { id: "warrig", kleur: "#c9a040" }, baard: { id: "stoppel" },
    uitrusting: { boven: { id: "tuniek", kleur: "#8a3a3a", trim: "#c9b48e" }, onder: { id: "ruit", kleur: "#6a5a3a" }, schoenen: { id: "sandalen" }, wapen: { id: "geen" } },
  },
};

// Rufus is verslagen: je legt de eed af.
export const EED = {
  val: "Rufus zakt op één knie. Het plein houdt zijn adem in.",
  rufus: "\"Vierhonderd rekruten. En de eerste die mij laat knielen, is een Bataaf.\"",
  odo: {
    helpen: "\"Er liep er vannacht een weg. Ik vraag maar niet wie de grendel openschoof.\"",
    melden: "\"Odo! Op je plek, naast hem. Je ruikt naar de latrines, maar je staat er.\"",
  },
  varro: "Centurio Varro stapt naar voren. Achter hem glimt de adelaar van het legioen.",
  eed: "\"Zeg mij na. Ik volg de adelaar. Ik verlaat mijn makkers niet. Ik leef en ik sterf voor Rome.\"",
  jij: "Je zegt het na. De woorden smaken naar ijzer.",
  decimus: "\"Nu hoor je erbij. Gefeliciteerd. Het eten wordt er niet beter van.\"",
  venen: "\"Morgen ga je naar de Venen. Daar duiken zwaarden op met het stempel van dit kamp. Zoek uit hoe dat kan.\"",
  slot: {
    dekken: "Je kijkt naar je Germaanse makker. Hij kijkt naar zijn schoenen.",
    verraden: "Ebbo kijkt je aan. Voor het eerst zegt hij iets. \"Mist,\" zegt hij.",
  },
};
// Wat de soldaten langs de kant mompelen als het publiek reageert (geen stem).
export const SOLDATEN = ["Een soldaat slaat op zijn schild.", "Iemand zet zijn soldij op jou.", "\"Voeten! Let op je voeten!\"", "De wacht op de toren kijkt de verkeerde kant op.", "Ergens telt iemand hardop zwaarden."];
