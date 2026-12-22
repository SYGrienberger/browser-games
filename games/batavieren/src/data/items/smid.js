// Bij de smid: wapens, schilden, pantser en helmen. De velden: zie data/items.js.
const W = ["woud"], N = ["noviomagus"], WN = ["woud", "noviomagus"];
export const SMID = [
  // ---- smid: wapens
  { id: "framea", slot: "wapen", tab: "speer", winkel: "smid", waar: WN, naam: "Framea", prijs: 0, look: { id: "framea" }, tekst: "Lange speer van de Bataven: raakt al van 2 vakken ver." },
  { id: "ever", slot: "wapen", tab: "speer", winkel: "smid", waar: W, naam: "Everspeer", prijs: 55, look: { id: "ever" }, tekst: "Jachtspeer met een dwarshout, zodat een everzwijn (of een Romein) niet doorloopt." },
  { id: "hasta", slot: "wapen", tab: "speer", winkel: "smid", waar: N, naam: "Hasta", prijs: 110, eis: { aanval: 1 }, look: { id: "hasta" }, tekst: "Romeinse stootspeer met een brede ijzeren punt." },
  { id: "pilum", slot: "wapen", tab: "speer", winkel: "smid", waar: N, naam: "Pilum", prijs: 190, eis: { aanval: 3 }, look: { id: "pilum" }, tekst: "Lange ijzeren schacht: prikt door pantser en schild." },
  { id: "seax", slot: "wapen", tab: "zwaard", winkel: "smid", waar: W, naam: "Seax", prijs: 40, look: { id: "seax" }, tekst: "Groot kapmes. Wie dichtbij komt, krijgt het te voelen.", aanpassingen: [{ kenmerk: "snel", kans: 0.05 }] },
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
];
