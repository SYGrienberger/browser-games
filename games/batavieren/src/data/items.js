// De catalogus: alle soorten spullen die er zijn. Wat je zelf bezit zijn exemplaren daarvan
// (spel/inventaris.js): een exemplaar wijst met "basis" naar een soort hier.
// bonus: hp (leven), sta (uithouding), kracht, beh (behendigheid), charisma
// aanpassingen: wat het doet met acties met een kenmerk (spel/kenmerken.js), bv. laarzen: rennen
//               kost minder; een knots: zware aanvallen harder. Met als: alleen onder een voorwaarde.
// zwaar: zwaar pantser (voor voorwaarden als "zonder zwaar pantser")
// look: wat de laag in figuur.js tekent; kleur: of je het mag verven
// waar: in welke gebieden het te koop is (in het woud eenvoudig spul, in de stad Romeins)
// tab: onder welk tabblad het in de winkel staat
// Wapenwaarden staan in spel/regels.js (WAPENS), pantser en helmen in PANTSER.
// eis: hoeveel punten je in een stat nodig hebt om het te kopen of aan te trekken (spel/level.js), bv. { verdediging: 3 }
// zeldzaam: hoe bijzonder (ZELDZAAM in spel/inventaris.js); standaard volgt het uit de prijs.
// geschiedenis: een stukje echte geschiedenis (data/geschiedenis.js).
import { GESCHIEDENIS } from "./geschiedenis.js";
const W = ["woud"], N = ["noviomagus"], WN = ["woud", "noviomagus"];
export const ITEMS = [
  // ---- smid: wapens
  { id: "framea", slot: "wapen", tab: "speer", winkel: "smid", waar: WN, naam: "Framea", prijs: 0, look: { id: "framea" }, tekst: "Lange speer van de Bataven: raakt al van 2 vakken ver." },
  { id: "ever", slot: "wapen", tab: "speer", winkel: "smid", waar: W, naam: "Everspeer", prijs: 55, look: { id: "ever" }, tekst: "Jachtspeer met een dwarshout, zodat een everzwijn (of een Romein) niet doorloopt." },
  { id: "hasta", slot: "wapen", tab: "speer", winkel: "smid", waar: N, naam: "Hasta", prijs: 110, eis: { aanval: 1 }, look: { id: "hasta" }, tekst: "Romeinse stootspeer met een brede ijzeren punt." },
  { id: "pilum", slot: "wapen", tab: "speer", winkel: "smid", waar: N, naam: "Pilum", prijs: 190, eis: { aanval: 3 }, look: { id: "pilum" }, tekst: "Lange ijzeren schacht: prikt door pantser en schild." },
  { id: "seax", slot: "wapen", tab: "zwaard", winkel: "smid", waar: W, naam: "Seax", prijs: 40, look: { id: "seax" }, tekst: "Groot kapmes. Wie dichtbij komt, krijgt het te voelen.", aanpassingen: [{ kenmerk: "snel", kans: 0.05 }] },
  // buit: niet te koop, alleen te vinden (missies, data/missies.js). Een mod (spel/mods.js) maakt hem bijzonder.
  { id: "drakentand", slot: "wapen", tab: "zwaard", winkel: null, waar: [], buit: true, zeldzaam: "legendarisch", naam: "Drakentand", prijs: 300, look: { id: "seax" }, tekst: "Een tand uit de bek van Nidhögg, zo lang als een zwaard. Hij gloeit nog na." },
  { id: "pugio", slot: "wapen", tab: "zwaard", winkel: "smid", waar: N, naam: "Pugio", prijs: 80, eis: { aanval: 1 }, look: { id: "pugio" }, tekst: "Dolk van een legionair: vaak een rake steek tussen de platen.", aanpassingen: [{ kenmerk: "snel", kans: 0.06 }] },
  { id: "gladius", slot: "wapen", tab: "zwaard", winkel: "smid", waar: N, naam: "Gladius", prijs: 130, eis: { aanval: 2 }, look: { id: "gladius" }, bonus: { beh: 1 }, tekst: "Kort Romeins zwaard: van dichtbij, snel en zuiver.", aanpassingen: [{ kenmerk: "snel", schade: 1.1 }] },
  { id: "spatha", slot: "wapen", tab: "zwaard", winkel: "smid", waar: N, naam: "Spatha", prijs: 230, eis: { kracht: 3 }, look: { id: "spatha" }, tekst: "Lang zwaard van de ruiterij. Hakt hard, maar pantser houdt het tegen." },
  { id: "knots", slot: "wapen", tab: "knots", winkel: "smid", waar: W, naam: "Knots", prijs: 70, look: { id: "knots" }, bonus: { kracht: 1 }, tekst: "Eikenhout met ijzeren punten. Deukt helmen.", aanpassingen: [{ kenmerk: "zwaar", schade: 1.1 }] },
  { id: "hamer", slot: "wapen", tab: "knots", winkel: "smid", waar: W, naam: "Smidshamer", prijs: 95, look: { id: "hamer" }, tekst: "Brands eigen hamer. Wie hem op zijn helm krijgt, ziet sterretjes.", aanpassingen: [{ kenmerk: "zwaar", schade: 1.1 }] },
  { id: "bijl", slot: "wapen", tab: "knots", winkel: "smid", waar: W, naam: "Strijdbijl", prijs: 120, eis: { kracht: 1 }, look: { id: "bijl" }, bonus: { kracht: 1 }, tekst: "Hakt dwars door een schild heen.", aanpassingen: [{ kenmerk: "zwaar", schade: 1.05 }] },
  { id: "vleugel", slot: "wapen", tab: "knots", winkel: "smid", waar: N, naam: "Vleugelknots", prijs: 210, eis: { kracht: 3 }, look: { id: "vleugel" }, tekst: "IJzeren knots met scherpe vleugels. Slaat lorica's plat.", aanpassingen: [{ kenmerk: "zwaar", schade: 1.1 }] },
  { id: "geen-wapen", slot: "wapen", tab: "zwaard", winkel: "smid", waar: WN, naam: "Blote handen", prijs: 0, look: { id: "geen" }, tekst: "Geen wapen: vechten met je vuisten. Zwak, behalve voor wie vechtkunst kent." },
  // ---- smid: schilden
  { id: "geen-schild", slot: "schild", tab: "schild", winkel: "smid", waar: WN, naam: "Geen schild", prijs: 0, look: { id: "geen" }, blok: 0.75, bonus: { beh: 1 }, tekst: "Lichter en wendbaarder, maar blokken doet pijn.", aanpassingen: [{ kenmerk: "snel", kans: 0.04 }] },
  { id: "rond", slot: "schild", tab: "schild", winkel: "smid", waar: WN, naam: "Rond schild", prijs: 0, look: { id: "rond" }, blok: 0.45, kleur: "schild", tekst: "Lindehout met een ijzeren knop. Blokt de helft." },
  { id: "parma", slot: "schild", tab: "schild", winkel: "smid", waar: N, naam: "Parma", prijs: 70, eis: { verdediging: 1 }, look: { id: "parma" }, blok: 0.38, bonus: { hp: 4 }, kleur: "schild", tekst: "Klein rond schild met een ijzeren rand." },
  { id: "scutum", slot: "schild", tab: "schild", winkel: "smid", waar: N, naam: "Scutum", prijs: 120, eis: { verdediging: 3 }, look: { id: "scutum" }, blok: 0.28, bonus: { hp: 8 }, kleur: "schild", tekst: "Groot Romeins schild: blokt bijna alles en dekt je hele lijf, maar is zwaar.", aanpassingen: [{ kenmerk: "ren", kost: 1.1 }] },
  // ---- smid: pantser en helmen (bescherming: zie PANTSER in spel/regels.js)
  { id: "geen-pantser", slot: "pantser", tab: "pantser", winkel: "smid", waar: WN, naam: "Geen pantser", prijs: 0, look: { id: "geen" } },
  { id: "leer", slot: "pantser", tab: "pantser", winkel: "smid", waar: WN, naam: "Leren borststuk", prijs: 60, look: { id: "leer" }, tekst: "Gehard leer met klinknagels." },
  { id: "malien", slot: "pantser", tab: "pantser", winkel: "smid", waar: N, naam: "Maliënkolder", prijs: 160, eis: { pantserdracht: 1 }, look: { id: "malien" }, bonus: { beh: -1 }, tekst: "Duizenden ijzeren ringetjes. Zit als gegoten.", zwaar: true, aanpassingen: [{ kenmerk: "ren", kost: 1.15 }] },
  { id: "wambuis", slot: "pantser", tab: "pantser", winkel: "smid", waar: W, naam: "Gewatteerd wambuis", prijs: 70, look: { id: "wambuis" }, tekst: "Lagen linnen en wol, dik gestikt. Vangt knotsen beter op dan ijzer." },
  { id: "schubben", slot: "pantser", tab: "pantser", winkel: "smid", waar: N, naam: "Schubbenpantser", prijs: 210, eis: { pantserdracht: 2 }, look: { id: "schubben" }, bonus: { beh: -1 }, tekst: "Lorica squamata: bronzen schubben op linnen. Stevig, maar de draadjes knappen.", zwaar: true, aanpassingen: [{ kenmerk: "ren", kost: 1.2 }] },
  { id: "lorica", slot: "pantser", tab: "pantser", winkel: "smid", waar: N, naam: "Lorica", prijs: 260, eis: { pantserdracht: 3 }, look: { id: "lorica" }, bonus: { beh: -1 }, tekst: "IJzeren platen van een legionair. Het stevigste wat er is.", zwaar: true, aanpassingen: [{ kenmerk: "ren", kost: 1.25 }] },
  // ---- smid: armen en benen
  { id: "geen-armen", slot: "armen", tab: "leden", winkel: "smid", waar: WN, naam: "Blote armen", prijs: 0, look: { id: "geen" } },
  { id: "armstukken", slot: "armen", tab: "leden", winkel: "smid", waar: W, naam: "Leren armstukken", prijs: 30, look: { id: "armstukken" }, tekst: "Geharde lappen leer om de onderarmen." },
  { id: "manica", slot: "armen", tab: "leden", winkel: "smid", waar: N, naam: "Manica", prijs: 95, eis: { pantserdracht: 1 }, look: { id: "manica" }, tekst: "Gelede ijzeren mouw voor je zwaardarm, zoals de gladiatoren.", zwaar: true },
  { id: "geen-benen", slot: "benen", tab: "leden", winkel: "smid", waar: WN, naam: "Blote schenen", prijs: 0, look: { id: "geen" } },
  { id: "beenkappen", slot: "benen", tab: "leden", winkel: "smid", waar: W, naam: "Leren beenkappen", prijs: 30, look: { id: "beenkappen" }, tekst: "Om de schenen gebonden. Beter dan blauwe plekken." },
  { id: "ocreae", slot: "benen", tab: "leden", winkel: "smid", waar: N, naam: "Ocreae", prijs: 100, eis: { pantserdracht: 1 }, look: { id: "ocreae" }, tekst: "Bronzen scheenplaten van een centurio.", zwaar: true },
  { id: "geen-helm", slot: "helm", tab: "helm", winkel: "smid", waar: WN, naam: "Geen helm", prijs: 0, look: { id: "geen" }, tekst: "Laat je kapsel zien." },
  { id: "kap", slot: "helm", tab: "helm", winkel: "smid", waar: W, naam: "Leren kap", prijs: 35, look: { id: "kap" }, bonus: { hp: 4 } },
  { id: "wolf", slot: "helm", tab: "helm", winkel: "smid", waar: W, naam: "Wolfskop", prijs: 120, eis: { charisma: 1 }, look: { id: "wolf" }, bonus: { hp: 4, charisma: 3 }, tekst: "Het publiek huivert als je binnenkomt. Zit wel los." },
  { id: "brons", slot: "helm", tab: "helm", winkel: "smid", waar: N, naam: "Bronzen helm", prijs: 90, eis: { verdediging: 1 }, look: { id: "brons" }, bonus: { hp: 4 } },
  { id: "galea", slot: "helm", tab: "helm", winkel: "smid", waar: N, naam: "Galea", prijs: 150, eis: { verdediging: 2 }, look: { id: "galea" }, bonus: { hp: 6, charisma: 1 }, tekst: "Romeinse helm met rode kam.", zwaar: true },
  // ---- kleermaker
  { id: "bloot", slot: "boven", winkel: "kleermaker", waar: WN, naam: "Ontbloot", prijs: 0, look: { id: "bloot" }, bonus: { charisma: 1 }, tekst: "Laat die spieren maar zien." },
  { id: "tuniek", slot: "boven", winkel: "kleermaker", waar: WN, naam: "Tuniek", prijs: 0, look: { id: "tuniek" }, kleur: "boven" },
  { id: "mouwloos", slot: "boven", winkel: "kleermaker", waar: W, naam: "Mouwloze tuniek", prijs: 15, look: { id: "mouwloos" }, kleur: "boven", bonus: { beh: 1 }, aanpassingen: [{ kenmerk: "snel", schade: 1.08, als: "zonderSchild" }] },
  { id: "lang", slot: "boven", winkel: "kleermaker", waar: N, naam: "Tuniek met lange mouwen", prijs: 30, look: { id: "lang" }, kleur: "boven", tekst: "Warm, en de mouwen houden een schram tegen." },
  { id: "ruit", slot: "onder", winkel: "kleermaker", waar: WN, naam: "Ruitbroek", prijs: 0, look: { id: "ruit" }, kleur: "onder" },
  { id: "lendendoek", slot: "onder", winkel: "kleermaker", waar: WN, naam: "Lendendoek", prijs: 0, look: { id: "lendendoek" }, kleur: "onder" },
  { id: "broek", slot: "onder", winkel: "kleermaker", waar: W, naam: "Effen broek", prijs: 15, look: { id: "broek" }, kleur: "onder" },
  { id: "korte", slot: "onder", winkel: "kleermaker", waar: WN, naam: "Korte broek", prijs: 15, look: { id: "korte" }, kleur: "onder", bonus: { beh: 1 }, aanpassingen: [{ kenmerk: "schop", kans: 0.05 }] },
  { id: "rok", slot: "onder", winkel: "kleermaker", waar: N, naam: "Leren rok", prijs: 35, look: { id: "rok" }, kleur: "onder", tekst: "Stroken hard leer over je dijen." },
  { id: "blootsvoets", slot: "schoenen", winkel: "kleermaker", waar: WN, naam: "Blootsvoets", prijs: 0, look: { id: "blootsvoets" }, aanpassingen: [{ kenmerk: "schop", schade: 1.15 }] },
  { id: "sandalen", slot: "schoenen", winkel: "kleermaker", waar: WN, naam: "Sandalen", prijs: 0, look: { id: "sandalen" } },
  { id: "windsels", slot: "schoenen", winkel: "kleermaker", waar: W, naam: "Beenwindsels", prijs: 20, look: { id: "windsels" }, bonus: { sta: 4 }, aanpassingen: [{ kenmerk: "lopen", kost: 0.8 }, { kenmerk: "ren", kost: 0.9 }] },
  { id: "laarzen", slot: "schoenen", winkel: "kleermaker", waar: WN, naam: "Laarzen", prijs: 30, look: { id: "laarzen" }, bonus: { sta: 6 }, aanpassingen: [{ kenmerk: "ren", kost: 0.85 }] },
  { id: "geen-mantel", slot: "mantel", winkel: "kleermaker", waar: WN, naam: "Geen mantel", prijs: 0, look: { id: "geen" } },
  { id: "mantel", slot: "mantel", winkel: "kleermaker", waar: WN, naam: "Wollen mantel", prijs: 45, look: { id: "mantel" }, kleur: "mantel", bonus: { charisma: 1 } },
  { id: "vel", slot: "mantel", winkel: "kleermaker", waar: W, naam: "Berenvel", prijs: 110, look: { id: "vel" }, bonus: { charisma: 2 }, tekst: "Zelf gevangen, zegt de verkoper. Dik genoeg voor een knots.", aanpassingen: [{ kenmerk: "zwaar", schade: 1.06, als: "lichtGekleed" }] },
  { id: "geen-sieraad", slot: "sieraad", winkel: "kleermaker", waar: WN, naam: "Geen sieraden", prijs: 0, look: { id: "geen" } },
  { id: "armbanden", slot: "sieraad", winkel: "kleermaker", waar: WN, naam: "Armbanden", prijs: 30, look: { id: "armbanden" }, bonus: { charisma: 1 } },
  { id: "torques", slot: "sieraad", winkel: "kleermaker", waar: WN, naam: "Gouden halsring", prijs: 60, look: { id: "torques" }, bonus: { charisma: 2 } },
  { id: "beide", slot: "sieraad", winkel: "kleermaker", waar: N, naam: "Halsring + armbanden", prijs: 85, look: { id: "beide" }, bonus: { charisma: 3 } },
];
for (const i of ITEMS) {
  i.tab ??= i.slot;
  i.zeldzaam ??= i.prijs > 150 ? "zeldzaam" : i.prijs > 60 ? "goed" : "gewoon";
  i.geschiedenis ??= GESCHIEDENIS[i.id];
}
export const ITEM = Object.fromEntries(ITEMS.map((i) => [i.id, i]));
// De afdelingen van een winkel (de rail rechts in beeld): id = item.tab, icoon uit ui/pixel.js.
// Een nieuwe afdeling = een regel hier en items met die tab.
const afd = (id, naam, kort, icoon = id) => ({ id, naam, kort, icoon });
export const TABS = {
  smid: [afd("speer", "Speren", "Speer"), afd("zwaard", "Zwaarden en messen", "Zwaard"), afd("knots", "Knotsen en bijlen", "Bijl"), afd("schild", "Schilden", "Schild"),
    afd("pantser", "Pantser", "Pantser"), afd("helm", "Helmen", "Helm"), afd("leden", "Armen en benen", "Leden")],
  kleermaker: [afd("boven", "Bovenkleding", "Boven"), afd("onder", "Broek of rok", "Broek"), afd("schoenen", "Schoenen", "Schoen"), afd("mantel", "Mantels", "Mantel"), afd("sieraad", "Sieraden", "Sieraad")],
};
// De kleuren waaruit je kunt kiezen bij het verven.
export const VERF = ["#3f8f46", "#2f5d8a", "#b8323a", "#d9b44a", "#7a4a26", "#e4dcc6", "#6a3f8a", "#2e2a30", "#c0581e"];
