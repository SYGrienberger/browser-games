// De clans van het spel zelf: vaste clans met vaste, verzonnen spelers. Zo is er altijd iemand om oorlog mee te voeren,
// ook als er weinig echte clans zijn (worker/sociaal/clanoorlog.js). Een nieuwe clan = een regel in NEPCLANS.
//
// Iedereen heeft altijd dezelfde naam, hetzelfde gezicht, hetzelfde karakter en ongeveer hetzelfde level. Hoe sterk hij
// precies is, komt van jullie: hij krijgt de uitrusting en de waarden van de strijder uit jullie ploeg die het dichtst bij
// zijn level zit, en blijft daar hoogstens MEE levels vandaan. Zo is het op elk level spannend, maar nooit onmogelijk
// (scripts/check/nepclans.js meet dat).
import { toeval, hash } from "../spel/toeval.js";
import { WAPENKLEUREN } from "../spel/wapenschild.js";
import { AANVALLEN_PER, DUUR, MAX_STERREN, MAX_STRIJDERS } from "./clanoorlog.js";
import { maakTegen } from "./vrijspel.js";

const MEE = 3, PER_LEVEL = 0.02;            // zoveel levels mag hij schelen; zoveel leven scheelt dat per level
const KEUS = 3;                             // uit zoveel clans die het best passen, kiest het toeval

const clan = (lv, naam, kleur, kleur2, patroon, mannen, vrouwen) => ({ lv, naam, wapen: { kleur, kleur2, patroon }, spelers: [...mannen.split(" ").map((n) => ({ naam: n })), ...vrouwen.split(" ").map((n) => ({ naam: n, vrouw: true }))] });
// lv: hun gemiddelde level
export const NEPCLANS = [
  clan(4, "De Biezen", 3, 2, "effen", "Tibbe Joost Wouter Hidde Sjoerd Mees Teun Koen", "Lotte Fleur Roos Sanne Noor Jet Pien"),
  clan(8, "De Kikkers", 2, 3, "half", "Aldert Barend Siem Gijs Floris Rens Stijn Daan", "Evi Saar Liv Maud Isa Nina Tess"),
  clan(12, "De Friezen", 6, 3, "ring", "Verrit Malorix Radbod Aldgis Tjaard Folkmar Wiarda Hessel", "Foekje Sietske Jeltje Baukje Tjitske Froukje Nynke"),
  clan(17, "De Kaninefaten", 4, 2, "half", "Brinnic Gannasc Hildo Rikwin Wigbold Ansfried Odo Dirk", "Aleida Machteld Berta Oda Geertrui Swanhild Richlind"),
  clan(23, "Veenwachters", 8, 1, "kruis", "Turfold Bram Morrik Heidrik Loet Drenth Hunold Marn", "Veerle Elfrun Ilse Mirre Wende Sterre Brune"),
  clan(29, "De Chauken", 9, 0, "kruis", "Harald Gerold Sigmar Thorbrand Eggo Wulf Bernulf Ode", "Sigrun Thora Alrun Hedwig Gisela Imma Runa"),
  clan(36, "De Tungri", 7, 2, "zon", "Ambiorix Catuvolk Camulus Freio Indutio Vassorix Senorix Lubain", "Arda Belisa Epona Nantia Sirona Vindia Rosmer"),
  clan(44, "Rijnrovers", 0, 9, "ring", "Rurik Skarde Orm Hrolf Knut Asger Torvald Bjarne", "Freya Astrid Ylva Solveig Ragna Signe Dagny"),
  clan(53, "De Bructeren", 5, 3, "zon", "Baldur Gundolf Widukin Ortwin Hartger Ekbert Lothar Waldo", "Veleda Albruna Irmgard Kunna Mathilda Ute Walda"),
  clan(63, "IJzerbos", 1, 6, "half", "Ferro Granmar Hakon Isenbrand Kolbert Smid Staal Vulk", "Brunhild Gerlind Isolde Kriemhild Ortrud Sieglind Wulfhild"),
  clan(76, "De Oude Garde", 3, 0, "kruis", "Cassius Decimus Lucius Marcus Quintinus Rufus Septimus Titus", "Aurelia Claudia Flavia Julia Livia Octavia Valeria"),
  clan(91, "Zonen van Wodan", 0, 3, "zon", "Alaric Arminius Ariovist Civilis Flavus Maroboduus Segestes Theodoric", "Gudrun Hild Nerthus Skadi Sunna Thusnelda Valka"),
];

// Hoe iemand vecht (een brein uit spel/ai.js), met de woorden die het spel erbij zet. De meesten doen heel gewoon.
export const KARAKTERS = { standaard: "vecht zoals het uitkomt", woest: "valt graag aan", voorzichtig: "kijkt goed uit", showman: "speelt voor het publiek" };
const KIES = ["standaard", "standaard", "standaard", "woest", "voorzichtig", "showman"];

// Alles wat vast is aan een speler van een clan: { naam, lv, brein, ch, haar, baard, uitrusting }.
export function nepSpeler(C, i) {
  const { naam, vrouw } = C.spelers[i], h = hash(`${C.naam}/${naam}`) >>> 0, T = maakTegen({ id: C.naam, vrij: { niveau: {}, beloning: 0, namen: { voor: [naam], achter: [""] }, wapens: ["framea"] } }, 0, h % 1e6);
  const lv = Math.max(1, Math.min(100, C.lv + Math.round((toeval(h)() - 0.5) * (6 + C.lv * 0.2))));
  return { naam, lv, brein: KIES[h % KIES.length], ch: T.ch, haar: T.haar, baard: vrouw ? { id: "geen" } : T.baard, uitrusting: T.uitrusting };
}

// Een clan die past bij strijders van gemiddeld dit level, liefst niet dezelfde als de vorige keer.
export function kiesNepclan(lv, seed, vorige = null) {
  const past = NEPCLANS.filter((C) => C.naam !== vorige).sort((a, b) => Math.abs(a.lv - lv) - Math.abs(b.lv - lv)).slice(0, KEUS);
  return past[Math.floor(toeval(seed)() * past.length)];
}

// Hun strijders voor een oorlog tegen deze ploeg (de sterkste eerst): voor elk van jullie een van hen.
const KLEUR = { boven: ["kleur", "trim"], onder: ["kleur"], mantel: ["kleur"], schild: ["kleur", "kleur2"] };
export function nepPloeg(C, ploeg) {
  const vrij = C.spelers.map((_, i) => nepSpeler(C, i)), kleuren = [WAPENKLEUREN[C.wapen.kleur], WAPENKLEUREN[C.wapen.kleur2]];
  return ploeg.slice(0, MAX_STRIJDERS).map((wij) => {
    const ver = (v) => Math.abs(v.lv - wij.lv), S = vrij.splice(vrij.indexOf(vrij.reduce((p, q) => (ver(q) < ver(p) ? q : p))), 1)[0];
    const lv = Math.max(1, wij.lv - MEE, Math.min(100, wij.lv + MEE, S.lv)), { stijl: _, ...W } = wij.waarden;
    // zijn eigen mantel en sieraad; wat beschermt en slaat, is van jullie strijder
    const aan = structuredClone({ ...wij.uitrusting, mantel: S.uitrusting.mantel, sieraad: S.uitrusting.sieraad });
    for (const [slot, velden] of Object.entries(KLEUR)) if (aan[slot]) velden.forEach((v, i) => { aan[slot][v] = kleuren[i]; });
    if (aan.schild) aan.schild.patroon = C.wapen.patroon;
    for (const slot of Object.keys(aan)) if (!aan[slot]) delete aan[slot];
    return { naam: S.naam, ch: S.ch, haar: S.haar, baard: S.baard, titel: `level ${lv}`, lv, uitrusting: aan, waarden: { ...W, hp: Math.round(W.hp * (1 + PER_LEVEL * (lv - wij.lv))), brein: S.brein } };
  }).sort((a, b) => b.lv - a.lv);
}

// Wanneer ze aanvallen en hoe dat afloopt: [{ wie, doel, sterren, deel, t }] (nummers vanaf 1), verspreid over de oorlog.
const UUR = 3_600_000, KANS = [0.3, 0.3, 0.25, 0.15];        // 0, 1, 2 en 3 sterren: heel gemiddeld
export function nepAanvallen(n, seed, van) {
  const r = toeval(seed ^ 0x51ab), uit = [];
  for (let wie = 1; wie <= n; wie++) for (let k = 0; k < AANVALLEN_PER; k++) {
    let x = r(), sterren = 0; while (sterren < MAX_STERREN && (x -= KANS[sterren]) > 0) sterren++;
    uit.push({ wie, doel: 1 + Math.floor(r() * n), sterren, deel: sterren > 1 ? 1 : Math.round((sterren ? 0.5 + r() * 0.45 : r() * 0.49) * 100) / 100, t: Math.round(van + UUR + r() * (DUUR - 2 * UUR)) });
  }
  return uit.sort((a, b) => a.t - b.t);
}
