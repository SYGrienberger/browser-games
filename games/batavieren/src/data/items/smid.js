// Bij de smid: wapens, schilden, pantser en helmen. De velden: zie data/items.js.
// Woud = hout, steen, leer en been; Noviomagus = koper en brons (de trap: data/spullen.js). De ids zijn ouder dan de
// namen ("seax" is nu een vuurstenen mes): een id verandert nooit, want hij staat in de saves van spelers.
import { PLEKKEN } from "../kaart.js";
const W = ["woud"], N = ["noviomagus"], WN = ["woud", "noviomagus"], O = Object.keys(PLEKKEN);      // O: overal
export const SMID = [
  // ---- smid: wapens
  { id: "framea", slot: "wapen", tab: "speer", winkel: "smid", waar: WN, naam: "Steenspeer", prijs: 0, look: { id: "steenspeer" }, tekst: "Een lange stok met een punt van vuursteen. Raakt al van 2 vakken ver." },
  { id: "ever", slot: "wapen", tab: "speer", winkel: "smid", waar: W, naam: "Everspies", prijs: 55, look: { id: "everspies" }, tekst: "Dikke stok, brede steen, en een dwarshout zodat een everzwijn (of een Romein) niet doorloopt." },
  { id: "hasta", slot: "wapen", tab: "speer", winkel: "smid", waar: N, naam: "Koperen hasta", prijs: 110, eis: { aanval: 1 }, look: { id: "hasta", stof: "koper" }, tekst: "Romeinse stootspeer met een brede koperen punt. Je eerste metaal." },
  { id: "pilum", slot: "wapen", tab: "speer", winkel: "smid", waar: N, naam: "Bronzen pilum", prijs: 190, eis: { aanval: 3 }, look: { id: "pilum", stof: "brons" }, tekst: "Lange bronzen schacht: prikt door pantser en schild." },
  { id: "seax", slot: "wapen", tab: "zwaard", winkel: "smid", waar: W, naam: "Vuurstenen mes", prijs: 40, look: { id: "steenmes" }, tekst: "Scherper dan je denkt. Wie dichtbij komt, krijgt het te voelen.", aanpassingen: [{ kenmerk: "snel", kans: 0.05 }] },
  { id: "pugio", slot: "wapen", tab: "zwaard", winkel: "smid", waar: N, naam: "Koperen pugio", prijs: 80, eis: { aanval: 1 }, look: { id: "pugio", stof: "koper" }, tekst: "Romeinse dolk: vaak een rake steek tussen de platen.", aanpassingen: [{ kenmerk: "snel", kans: 0.06 }] },
  { id: "gladius", slot: "wapen", tab: "zwaard", winkel: "smid", waar: N, naam: "Bronzen gladius", prijs: 130, eis: { aanval: 2 }, look: { id: "gladius", stof: "brons" }, bonus: { beh: 1 }, tekst: "Kort zwaard voor de arena: van dichtbij, snel en zuiver.", aanpassingen: [{ kenmerk: "snel", schade: 1.1 }] },
  { id: "spatha", slot: "wapen", tab: "zwaard", winkel: "smid", waar: N, naam: "Bronzen spatha", prijs: 230, eis: { kracht: 3 }, look: { id: "spatha", stof: "brons" }, tekst: "Lang zwaard, naar dat van de ruiterij. Hakt hard, maar pantser houdt het tegen." },
  { id: "knuppel", slot: "wapen", tab: "knots", winkel: "smid", waar: W, naam: "Knuppel", prijs: 15, look: { id: "knuppel" }, tekst: "Een stok. Een goede stok. Meer is het niet.", aanpassingen: [{ kenmerk: "zwaar", schade: 1.05 }] },
  { id: "knots", slot: "wapen", tab: "knots", winkel: "smid", waar: W, naam: "Steenknots", prijs: 70, look: { id: "steenknots" }, bonus: { kracht: 1 }, tekst: "Eikenhout met een kei in de kop. Deukt helmen.", aanpassingen: [{ kenmerk: "zwaar", schade: 1.1 }] },
  { id: "hamer", slot: "wapen", tab: "knots", winkel: "smid", waar: W, naam: "Keihamer", prijs: 95, look: { id: "keihamer" }, tekst: "Een halve rots op een stok. Wie hem op zijn helm krijgt, ziet sterretjes.", aanpassingen: [{ kenmerk: "zwaar", schade: 1.1 }] },
  { id: "bijl", slot: "wapen", tab: "knots", winkel: "smid", waar: W, naam: "Stenen bijl", prijs: 120, eis: { kracht: 1 }, look: { id: "steenbijl" }, bonus: { kracht: 1 }, tekst: "Drie nachten geslepen. Hakt dwars door een schild heen.", aanpassingen: [{ kenmerk: "zwaar", schade: 1.05 }] },
  { id: "dolabra", slot: "wapen", tab: "knots", winkel: "smid", waar: N, naam: "Koperen dolabra", prijs: 160, eis: { kracht: 2 }, look: { id: "bijl", stof: "koper" }, bonus: { kracht: 1 }, tekst: "Hakbijl van het leger, van koper nagemaakt. Een schild houdt hem niet tegen.", aanpassingen: [{ kenmerk: "zwaar", schade: 1.05 }],
    wapen: { naam: "Koperen dolabra", cat: "bijl", schade: [7, 13], bereik: 1, soort: "slag", delen: { snij: 0.6, stomp: 0.4 }, door: 0.15, breek: 1.4, schild: 0.3, krit: 0.06, verdoof: 0.06 } },
  { id: "vleugel", slot: "wapen", tab: "knots", winkel: "smid", waar: N, naam: "Bronzen vleugelknots", prijs: 210, eis: { kracht: 3 }, look: { id: "vleugel", stof: "brons" }, tekst: "Bronzen knots met scherpe vleugels. Slaat lorica's plat.", aanpassingen: [{ kenmerk: "zwaar", schade: 1.1 }] },
  { id: "geen-wapen", slot: "wapen", tab: "zwaard", winkel: "smid", waar: O, naam: "Blote handen", prijs: 0, look: { id: "geen" }, tekst: "Geen wapen: vechten met je vuisten. Zwak, behalve voor wie vechtkunst kent." },
  // ---- smid: schilden
  { id: "geen-schild", slot: "schild", tab: "schild", winkel: "smid", waar: O, naam: "Geen schild", prijs: 0, look: { id: "geen" }, blok: 0.75, bonus: { beh: 1 }, tekst: "Lichter en wendbaarder, maar blokken doet pijn.", aanpassingen: [{ kenmerk: "snel", kans: 0.04 }] },
  { id: "rond", slot: "schild", tab: "schild", winkel: "smid", waar: WN, naam: "Rond schild", prijs: 0, look: { id: "rond", stof: "hout" }, blok: 0.45, kleur: "schild", tekst: "Lindehout met een houten knop. Blokt de helft." },
  { id: "parma", slot: "schild", tab: "schild", winkel: "smid", waar: N, naam: "Parma", prijs: 70, eis: { verdediging: 1 }, look: { id: "parma", stof: "koper" }, blok: 0.38, bonus: { hp: 4 }, kleur: "schild", tekst: "Klein rond schild met een koperen rand." },
  { id: "scutum", slot: "schild", tab: "schild", winkel: "smid", waar: N, naam: "Scutum", prijs: 120, eis: { verdediging: 3 }, look: { id: "scutum", stof: "brons" }, blok: 0.28, bonus: { hp: 8 }, kleur: "schild", tekst: "Groot Romeins schild: blokt bijna alles en dekt je hele lijf, maar is zwaar.", aanpassingen: [{ kenmerk: "ren", kost: 1.1 }] },
  // ---- smid: pantser en helmen (bescherming: zie PANTSER in spel/regels.js)
  { id: "geen-pantser", slot: "pantser", tab: "pantser", winkel: "smid", waar: O, naam: "Geen pantser", prijs: 0, look: { id: "geen" } },
  { id: "leer", slot: "pantser", tab: "pantser", winkel: "smid", waar: WN, naam: "Leren borststuk", prijs: 60, look: { id: "leer", stof: "been" }, tekst: "Gehard leer met knopen van been." },
  { id: "malien", slot: "pantser", tab: "pantser", winkel: "smid", waar: N, naam: "Bronzen maliën", prijs: 160, eis: { pantserdracht: 1 }, look: { id: "malien", stof: "brons" }, bonus: { beh: -1 }, tekst: "Duizenden bronzen ringetjes. Zit als gegoten.", zwaar: true, aanpassingen: [{ kenmerk: "ren", kost: 1.15 }] },
  { id: "wambuis", slot: "pantser", tab: "pantser", winkel: "smid", waar: W, naam: "Gewatteerd wambuis", prijs: 70, look: { id: "wambuis" }, tekst: "Lagen linnen en wol, dik gestikt. Vangt knotsen beter op dan metaal." },
  { id: "schubben", slot: "pantser", tab: "pantser", winkel: "smid", waar: N, naam: "Schubbenpantser", prijs: 210, eis: { pantserdracht: 2 }, look: { id: "schubben" }, bonus: { beh: -1 }, tekst: "Lorica squamata: bronzen schubben op linnen. Stevig, maar de draadjes knappen.", zwaar: true, aanpassingen: [{ kenmerk: "ren", kost: 1.2 }] },
  { id: "lorica", slot: "pantser", tab: "pantser", winkel: "smid", waar: N, naam: "Bronzen lorica", prijs: 260, eis: { pantserdracht: 3 }, look: { id: "lorica", stof: "brons" }, bonus: { beh: -1 }, tekst: "Bronzen banden, naar het pantser van een legionair. Het stevigste wat een Bataaf mag dragen.", zwaar: true, aanpassingen: [{ kenmerk: "ren", kost: 1.25 }] },
  // ---- smid: armen en benen
  { id: "geen-armen", slot: "armen", tab: "leden", winkel: "smid", waar: O, naam: "Blote armen", prijs: 0, look: { id: "geen" } },
  { id: "armstukken", slot: "armen", tab: "leden", winkel: "smid", waar: W, naam: "Leren armstukken", prijs: 30, look: { id: "armstukken" }, tekst: "Geharde lappen leer om de onderarmen." },
  { id: "manica", slot: "armen", tab: "leden", winkel: "smid", waar: N, naam: "Koperen manica", prijs: 95, eis: { pantserdracht: 1 }, look: { id: "manica", stof: "koper" }, tekst: "Gelede koperen mouw voor je zwaardarm, zoals de gladiatoren.", zwaar: true },
  { id: "geen-benen", slot: "benen", tab: "leden", winkel: "smid", waar: O, naam: "Blote schenen", prijs: 0, look: { id: "geen" } },
  { id: "beenkappen", slot: "benen", tab: "leden", winkel: "smid", waar: W, naam: "Leren beenkappen", prijs: 30, look: { id: "beenkappen" }, tekst: "Om de schenen gebonden. Beter dan blauwe plekken." },
  { id: "ocreae", slot: "benen", tab: "leden", winkel: "smid", waar: N, naam: "Bronzen ocreae", prijs: 100, eis: { pantserdracht: 1 }, look: { id: "ocreae" }, tekst: "Scheenplaten, zoals een centurio ze draagt.", zwaar: true },
  { id: "geen-helm", slot: "helm", tab: "helm", winkel: "smid", waar: O, naam: "Geen helm", prijs: 0, look: { id: "geen" }, tekst: "Laat je kapsel zien." },
  { id: "kap", slot: "helm", tab: "helm", winkel: "smid", waar: W, naam: "Leren kap", prijs: 35, look: { id: "kap", stof: "hout" }, bonus: { hp: 4 } },
  { id: "wolf", slot: "helm", tab: "helm", winkel: "smid", waar: W, naam: "Wolfskop", prijs: 120, eis: { charisma: 1 }, look: { id: "wolf" }, bonus: { hp: 4, charisma: 3 }, tekst: "Het publiek huivert als je binnenkomt. Zit wel los." },
  { id: "brons", slot: "helm", tab: "helm", winkel: "smid", waar: N, naam: "Koperen helm", prijs: 90, eis: { verdediging: 1 }, look: { id: "brons", stof: "koper" }, bonus: { hp: 4 } },
  { id: "galea", slot: "helm", tab: "helm", winkel: "smid", waar: N, naam: "Bronzen galea", prijs: 150, eis: { verdediging: 2 }, look: { id: "galea", stof: "brons" }, bonus: { hp: 6, charisma: 1 }, tekst: "Romeinse helm met rode kam.", zwaar: true },
];
