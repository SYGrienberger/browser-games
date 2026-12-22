// De winkels in de kampen. Per gebied een smid (wapens, schilden, pantser, helmen), een
// kleermaakster (kleding, mantels, sieraden) en een restaurant (nog dicht). In elke winkel staat
// een verkoper achter de toonbank, met een eigen interieur, uiterlijk en stem.
//
// Elke verkoper heeft 15 ingesproken regels (public/audio/stem/<hash>.mp3, zie data/stemmen.json):
//   welkom (5)       als je binnenkomt
//   niks (3)         als je binnenkomt en de vorige keer niks kocht
//   gekocht (3)      als je iets koopt of laat repareren
//   duur (2)         als je iets wilt wat je niet kunt betalen
//   dag (2)          als je weggaat
// Wat een winkel verkoopt staat bij de items zelf (data/items.js, veld "waar").

import { LEGERVERKOPERS } from "./verkopers/castellum.js";
import { NOORDVERKOPERS } from "./verkopers/noord.js";
import { OVERRIJNVERKOPERS } from "./verkopers/overrijn.js";
import { MAGIEVERKOPERS } from "./verkopers/magie.js";

export const VERKOPERS = {
  brand: {
    naam: "Brand de Smid", stem: "Mike",
    look: {
      ch: { huid: 3, lengte: 2, buik: 1, schouders: 2 }, haar: { id: "kort", kleur: "#8a5a30" }, baard: { id: "lang" },
      boven: { id: "bloot" }, onder: { id: "broek", kleur: "#4a3a2a" }, schoenen: { id: "laarzen" }, pantser: { id: "leer", stof: "been" }, sieraad: { id: "armbanden" }, wapen: { id: "keihamer" },
    },
    welkom: ["Kom binnen, Batavier. Pas op voor de vonken.", "Ha, daar ben je weer. Mijn hamer had je al gemist.", "Een speer, een knots of een goed mes? Hout en steen, meer is er niet. Het ijzer namen de Romeinen mee.", "De Romeinen hebben mooiere wapens. Maar die van mij hebben ze laten liggen. Hun fout.", "Ga zitten. Of blijf staan, als je liever zweet bij het vuur."],
    niks: ["Jij houdt wel van kijken, hè? Ik verdoe mijn tijd er niet meer aan.", "Weer alleen kijken? Mijn aambeeld is geen tentoonstelling.", "Als je weer niks koopt, mag je de blaasbalg trekken."],
    gekocht: ["Goede keus. Daar sla je zo een Romein mee tegen de grond.", "Verkocht! Breng het niet kapot terug, hè.", "Aan die steen heb ik drie nachten geslepen. Maak er iets moois van."],
    duur: ["Daar heb je niet genoeg zilver voor, jongen. Ga eerst wat vechten.", "Ik slijp niet voor niks. Kom terug met meer munten."],
    dag: ["Ga met de goden. En kom terug met deuken, dan klop ik ze eruit.", "Hou je schild hoog, Batavier."],
  },
  wendela: {
    naam: "Moeder Wendela", stem: "Johanna",
    look: {
      ch: { huid: 1, lengte: 0, buik: 1, schouders: 0 }, haar: { id: "knot", kleur: "#b8b4ae" }, baard: { id: "geen" },
      boven: { id: "lang", kleur: "#6a5a3a", trim: "#d9b44a" }, onder: { id: "jurk", kleur: "#4a3a2a" }, schoenen: { id: "windsels" }, mantel: { id: "mantel", kleur: "#3f8f46" }, sieraad: { id: "torques" }, wapen: { id: "geen" },
    },
    welkom: ["Ach, kom binnen, kind. Het is koud buiten.", "Daar is mijn favoriete vechter weer. Je bent magerder geworden.", "Ik weef al zestig winters. Er is geen draad die ik niet ken.", "Wil je groen, of geel? Of allebei, zoals een echte Batavier?", "Ga je weer vechten? Dan moet je in elk geval goed gekleed gaan."],
    niks: ["Je komt alleen om te kijken, hè? Net als mijn kleinzoon.", "Weer niks? Nou ja, een oude vrouw heeft graag bezoek.", "Als je zo blijft kijken, brei ik je nog een muts voor niks."],
    gekocht: ["Prachtig staat dat. Je moeder zou trots zijn.", "Draag het met eer. En was het af en toe.", "Dat heb ik met liefde geweven. Breng het heel terug."],
    duur: ["Dat kun je nog niet betalen, kind. Spaar nog maar even.", "Ik zou het je graag geven, maar wol is niet gratis."],
    dag: ["Pas goed op jezelf, hoor. En eet wat.", "Kom gauw weer langs. De weefstoel wacht."],
  },
  fabricius: {
    naam: "Fabricius de Wapensmid", stem: "Justin",
    look: {
      ch: { huid: 3, lengte: 1, buik: 2, schouders: 1 }, haar: { id: "kort", kleur: "#b8b4ae" }, baard: { id: "geen" },
      boven: { id: "tuniek", kleur: "#b8323a", trim: "#e8b830" }, onder: { id: "lendendoek", kleur: "#e4dcc6" }, schoenen: { id: "sandalen" }, mantel: { id: "mantel", kleur: "#8a1e24" }, sieraad: { id: "beide" }, wapen: { id: "gladius", stof: "brons" },
    },
    welkom: ["Welkom in het armamentarium van Fabricius. Raak niets aan zonder te betalen.", "Ah, de Batavier. Het hele forum praat over je. Je hebt betere wapens nodig.", "Gladius, spatha, pilum. Alles van brons. IJzer mag ik een Bataaf niet verkopen.", "Ik heb wapens geleverd aan drie legioenen. Voor jou maak ik graag een uitzondering.", "Een barbaar met smaak? Laat eens zien wat je kunt betalen."],
    niks: ["Kijken is gratis, Batavier. Maar mijn geduld niet.", "Alweer met lege handen? Dit is een winkel, geen tempel.", "Ik zie je ogen glinsteren bij die spatha. Koop hem nou gewoon."],
    gekocht: ["Uitstekende keus. Daar zal het publiek van smullen.", "Romeins vakmanschap. Je zult het merken in de arena.", "Verkocht. Zeg maar tegen iedereen dat je het bij Fabricius hebt gekocht."],
    duur: ["Dat gaat je beurs ver te boven. Kom terug als je kampioen bent.", "Helaas. Ik geef geen krediet aan gladiatoren. Die leven niet lang genoeg."],
    dag: ["Vale, Batavier. Sterf niet voordat je terugkomt.", "Breng mijn wapens heel terug. Of in elk geval jezelf."],
  },
  livia: {
    naam: "Livia de Kleermaakster", stem: "Julia",
    look: {
      ch: { huid: 4, lengte: 1, buik: 0, schouders: 0 }, haar: { id: "staart", kleur: "#2e2624" }, baard: { id: "geen" },
      boven: { id: "tuniek", kleur: "#6a3f8a", trim: "#e8b830" }, onder: { id: "jurk", kleur: "#6a3f8a" }, schoenen: { id: "sandalen" }, mantel: { id: "mantel", kleur: "#c0581e" }, sieraad: { id: "beide" }, wapen: { id: "geen" },
    },
    welkom: ["Salve! Kom binnen. Ik zie meteen dat je hulp nodig hebt.", "Daar is hij weer. De best geklede barbaar van Noviomagus. Bijna.", "Purper, saffraan of zeeblauw? In de arena kijkt iedereen naar je.", "Een goede mantel wint geen gevecht. Maar het publiek wel.", "Die ruitbroek… daar gaan we samen iets aan doen."],
    niks: ["Alleen kijken? Je bent net een senator op de markt.", "Weer niks gekocht? Mijn stoffen zijn niet om naar te staren, schat.", "Als je zo blijft passen zonder te kopen, ga ik huur rekenen."],
    gekocht: ["Oh, dat staat je goed. Het publiek gaat gillen.", "Eindelijk iemand met smaak. Draag het met trots.", "Mooi. Nu zie je er in elk geval uit als een kampioen."],
    duur: ["Dat kun je niet betalen, schat. Win eerst nog een paar gevechten.", "Mooi idee, maar je beurs denkt er anders over."],
    dag: ["Vale! En laat je niet in je nieuwe kleren steken.", "Kom snel terug. Ik leg iets voor je opzij."],
  },
  ...LEGERVERKOPERS, ...NOORDVERKOPERS, ...OVERRIJNVERKOPERS, ...MAGIEVERKOPERS,
};

// Een winkel in het kort: bord, titel, verkoper, het plaatje en de toonbank erin (de verkoper staat er midden achter).
const winkel = (soort, bord, titel, verkoper, bg, [x, y, b, h]) => ({ soort, bord, titel, verkoper, bg: `/bg/winkel/${bg}.webp`, toonbank: [x, y, b, h], npc: [Math.round(x + b / 2), y + h, 0.86] });
const smid = (...a) => winkel("smid", ...a), kleren = (...a) => winkel("kleermaker", ...a), eten = (bord, titel, dicht) => ({ bord, titel, dicht });

// Per gebied: welke winkels er zijn, met interieur, verkoper en de toonbank. De toonbank is een
// stuk van de achtergrond (x, y, b, h in podiumpixels) dat over de verkoper heen getekend wordt,
// zodat hij er echt achter staat. npc: waar de verkoper staat (x, voeten op y, schaal).
export const WINKELS = {
  woud: {
    smid: { soort: "smid", bord: "SMID", titel: "DE SMIDSE", verkoper: "brand", bg: "/bg/winkel/woudsmid.webp", toonbank: [242, 166, 236, 78], npc: [360, 244, 0.86] },
    kleermaker: { soort: "kleermaker", bord: "WEVERIJ", titel: "DE WEVERIJ", verkoper: "wendela", bg: "/bg/winkel/woudkleer.webp", toonbank: [300, 186, 296, 62], npc: [448, 246, 0.82] },
    restaurant: { bord: "KOOKPOT", titel: "DE KOOKPOT", dicht: "De kookpot is nog koud. Hier kun je later eten." },
  },
  noviomagus: {
    smid: { soort: "smid", bord: "WAPENSMID", titel: "ARMAMENTARIUM", verkoper: "fabricius", bg: "/bg/winkel/stadsmid.webp", toonbank: [272, 173, 272, 74], npc: [407, 246, 0.86] },
    kleermaker: { soort: "kleermaker", bord: "KLEERMAAKSTER", titel: "TABERNA VESTIARIA", verkoper: "livia", bg: "/bg/winkel/stadkleer.webp", toonbank: [268, 154, 340, 86], npc: [437, 240, 0.84] },
    restaurant: { bord: "TAVERNE", titel: "DE TAVERNE", dicht: "De taverne is nog dicht. Binnenkort schenken ze hier wijn." },
  },
  castellum: {
    smid: { soort: "smid", bord: "WAPENMEESTER", titel: "DE WAPENKAMER", verkoper: "caldus", bg: "/bg/winkel/legersmid.webp", toonbank: [288, 163, 298, 69], npc: [437, 236, 0.86] },
    kleermaker: { soort: "kleermaker", bord: "PLUNJE", titel: "DE KWARTIERMEESTER", verkoper: "pullus", bg: "/bg/winkel/legertent.webp", toonbank: [285, 163, 355, 78], npc: [462, 238, 0.86] },
    restaurant: { bord: "VELDKEUKEN", titel: "DE VELDKEUKEN", dicht: "De oven is nog koud. Binnenkort is er brood. Hard brood." },
  },
  venen: {
    smid: smid("TURFSMID", "DE TURFSMIDSE", "radbod", "veensmid", [284, 152, 324, 72]), kleermaker: kleren("VILT", "DE DROGE TENT", "aafke", "veenkleer", [276, 148, 352, 80]),
    magie: winkel("magie", "WISKE", "DE HUT VAN WISKE", "wiske", "wiske", [274, 157, 346, 90]),
    restaurant: eten("SOEPKETEL", "DE SOEPKETEL", "De soep is nog niet gaar. Er zwemt nog iets."),
  },
  dorp: {
    smid: smid("SMID", "DE SPULLEN VAN HARTWIG", "tessel", "hartwig", [272, 162, 362, 68]), kleermaker: kleren("WEEFKAR", "DE WEEFSTOEL", "berthe", "dorpkleer", [272, 153, 296, 80]),
    restaurant: eten("KOOKVUUR", "HET KOOKVUUR", "Niemand heeft honger vandaag."),
  },
  kust: {
    smid: smid("SCHEEPSSMID", "HET HALVE SCHIP", "fokke", "kustsmid", [288, 152, 330, 82]), kleermaker: kleren("ZEILMAAKSTER", "NAALD EN ZEIL", "nynke", "kustkleer", [284, 157, 330, 74]),
    restaurant: eten("VISROKERIJ", "DE ROKERIJ", "De vis hangt nog te drogen. Binnenkort eten we hem op."),
  },
  hoogland: {
    smid: smid("BERGSMID", "DE STAALSMELTERIJ", "grimbold", "bergsmid", [258, 157, 376, 76]), kleermaker: kleren("BONT", "HET BONTHUIS", "frida", "bergkleer", [274, 147, 352, 67]),
    magie: winkel("magie", "RUNEN", "DE STENEN VAN GUNNA", "gunna", "gunna", [274, 165, 360, 75]),
    restaurant: eten("STOOFPOT", "DE STOOFPOT", "De geit is ontsnapt. Dus er is nog geen stoofpot."),
  },
  rijn: {
    smid: smid("RUNENSMID", "HET BLAUWE VUUR", "wieland", "runensmid", [268, 157, 354, 76]), kleermaker: kleren("VELLEN", "DE VELLENTENT", "swanhilde", "rijnkleer", [286, 155, 304, 90]),
    restaurant: eten("WILDSPIT", "HET WILDSPIT", "Er draait een zwijn aan het spit. Het is er nog niet mee eens."),
  },
  colonia: {
    smid: smid("ZILVERSMID", "HET HUIS VAN ZILVER", "argentus", "coloniasmid", [264, 164, 336, 68]), kleermaker: kleren("PURPER", "DOMUS PURPUREA", "domitia", "coloniakleer", [262, 137, 332, 77]),
    restaurant: eten("FRUITTAFEL", "DE FRUITTAFEL", "Alleen voor senatoren. Binnenkort ook voor jou."),
  },
  vetera: {
    smid: smid("GENERAALSSMID", "DE WERKPLAATS VAN DE LEGAAT", "aurelius", "veterasmid", [258, 145, 382, 78]), kleermaker: kleren("TRIOMF", "DE TRIOMFTENT", "valeria", "veterakleer", [300, 155, 314, 72]),
    restaurant: eten("LAATSTE MAAL", "HET LAATSTE MAAL", "Zo noemen de soldaten het. De kok vindt dat niet grappig."),
  },
};

export const REGELS = ["welkom", "niks", "gekocht", "duur", "dag"];

// Een regel van een verkoper kiezen, niet twee keer dezelfde achter elkaar.
const vorige = {};
export function regel(id, soort) {
  const lijst = VERKOPERS[id][soort];
  let r; do r = lijst[Math.floor(Math.random() * lijst.length)]; while (lijst.length > 1 && r === vorige[id]);
  return (vorige[id] = r);
}
