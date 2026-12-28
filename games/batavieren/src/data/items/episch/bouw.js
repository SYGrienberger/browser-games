// Bouwt de epische en legendarische stukken van één gebied: een set van acht, drie losse epische en één legendarisch stuk.
//   vondst("woud", 1, { set: { id, naam, tekst, stof, verf: [kleur, kleur2, patroon], mantel, bonus }, stukken: { slot: [soort, naam, tekst, mods, look?] },
//                       los: [[id, slot, soort, naam, tekst, mods, look?] × 3], legende: [id, slot, soort, naam, tekst, mods, look?] })
//   soort   "bijl-A": het soort en de variant van het balansmodel (A gebalanceerd, B zwaar, C specialist); voor een afstandswapen het
//           model ("hoornboog"); voor kleding, mantel en sieraad niets ("")
//   mods    "scherp taai vlug=1": de kracht volgt uit het gebied (KRACHT), of staat achter =
//   look    een eigen model of stof; weggelaten: dat van de soort, in de stof van de set
//   bonus   { 2, 4, 6, 8 }: wat je krijgt als je zoveel stukken van de set draagt: { aanpassingen, mods: "bloed" }
// De waarden zijn die van het beste smidswerk van het gebied; bijzonder worden ze door hun mods en hun set. Een legende
// rekent een trap hoger (in het Woud is de volgende trap brons, daarom daar maar een halve). Na een wijziging: npm run balans (hoofdstuk 8 meet elke set en elke legende).
import { wapenWaarden, pantserWaarden, LOOK } from "../reeks.js";
import { trapVan } from "../gebied/trappen.js";
import { SLAG, bonusVan } from "../gebied/bouw.js";
import { schietWaarden } from "../../../spel/regels.js";
import { schildVan, tierMaal } from "../../../spel/balans.js";

const r = Math.round;
// hoe sterk een mod is in gebied T
const KRACHT = {
  scherp: () => 1, taai: (T) => 1 + r(T * 0.35), adem: (T) => 3 + r(T / 2), gehard: () => 1, ontzag: () => 1, woest: (T) => 1 + (T > 6), vlug: () => 1,
  koker: () => 2, zuiver: () => 4, gif: (T) => 1 + r(T / 3), bloed: (T) => 1 + r(T * 0.8), brandwond: (T) => 2 + T, beul: () => 15, eersteslag: () => 40, wrok: () => 6, ritme: () => 10, triomf: () => 2,
  scherprechter: () => 15, bliksem: () => 40, onderstroom: () => 2, levensdief: () => 4, levensbron: (T) => 1 + r(T / 3), applaus: (T) => 2 + T, tweedeadem: () => 30, steenhuid: () => 1, kaatser: (T) => 1 + T,
};
// Elk los stuk heeft een eigen truc met zijn eigen id (spel/mods/kunsten.js). Hoeveel leven die kost, waar dat in zijn tekst staat:
const KUNSTKRACHT = { heksenkies: 3, ovenstaaf: 4, scorpioensteek: 10 };
const mods = (tekst, T) => tekst.split(" ").filter(Boolean).map((m) => { const [id, k] = m.split("="), kracht = k ? +k : KRACHT[id]?.(T); return { id, ...(kracht ? { kracht } : {}) }; });

// slot → [tab, prijsfactor, stat van de eis, soort in het balansmodel]
const SLOT = {
  wapen: ["", 1, "aanval"], afstand: ["afstand", 1, "behendigheid"], schild: ["schild", 0.7, "verdediging"], helm: ["helm", 0.7, "pantserdracht"], pantser: ["pantser", 1.2, "pantserdracht", "borst"],
  armen: ["leden", 0.5, "pantserdracht"], benen: ["leden", 0.5, "pantserdracht"], mantel: ["mantel", 0.6], sieraad: ["sieraad", 0.7], schoenen: ["schoenen", 0.42], boven: ["boven", 0.3], onder: ["onder", 0.3],
};
const BONUS = { mantel: (T) => ({ hp: 2 * T, charisma: 1 }), sieraad: (T) => ({ hp: T, charisma: 3 }), schoenen: (T) => ({ sta: 7 + T }), boven: (T) => ({ sta: T + 2 }), onder: (T) => ({ sta: T + 1, beh: 1 }) };

function stuk(gebied, T, S, rang, id, [slot, soort, naam, tekst, m, look]) {
  const { prijs, eis } = trapVan(T), t = (T > 1 ? T + 1 : 1.5) + (rang === "legendarisch"), [tab, maal, stat, plek = slot] = SLOT[slot], [cat, v = "A"] = soort.split("-");
  const it = { id, slot, tab: tab || (cat === "bijl" ? "knots" : cat), winkel: null, waar: [], buit: true, vondst: gebied, zeldzaam: rang, naam, tekst,
    prijs: r((prijs * maal * (rang === "legendarisch" ? 1.7 : 1.3)) / 5) * 5, mods: mods(m, T), ...(stat && eis ? { eis: { [stat]: slot === "afstand" ? Math.max(1, eis - 2) : eis } } : {}) };
  const verf = { schild: { kleur: S.verf[0], kleur2: S.verf[1], patroon: S.verf[2] }, mantel: { kleur: S.mantel ?? S.verf[0] }, boven: { kleur: S.verf[0], trim: S.verf[1] }, onder: { kleur: S.verf[1] } }[slot];
  it.look = { id: { mantel: "mantel", sieraad: "beide", schoenen: "laarzen", boven: "lang", onder: "ruit", afstand: cat }[slot] ?? LOOK[slot === "wapen" ? cat : plek][v], stof: S.stof, ...verf, ...look };
  if (slot === "wapen") { it.wapen = wapenWaarden(cat, v, t, naam); it.wapen.schade = it.wapen.schade.map((x) => r(x * (SLAG[soort] ?? 1))); it.bonus = bonusVan(soort, T); }
  else if (slot === "afstand") it.wapen = schietWaarden(cat, tierMaal(trapVan(T).sterk), { naam });
  else if (slot === "schild") { it.blok = r((1 - schildVan(v, t).blok) * 100) / 100; it.bonus = bonusVan(`schild-${v}`, T); }
  else { if (stat) { it.pantser = pantserWaarden(plek, v, t, naam); if (v === "B") it.zwaar = true; } it.bonus = BONUS[slot]?.(T) ?? bonusVan(`${plek}-${v}`, T); }
  // bijzonder pantser geeft ook meer leven dan dat van de smid
  if (stat && slot !== "wapen" && it.bonus?.hp) it.bonus = { ...it.bonus, hp: r(it.bonus.hp * (rang === "legendarisch" ? 1.5 : 1.3)) };
  return it;
}

export function vondst(gebied, T, { set: S, stukken, los, legende }) {
  const bonus = Object.fromEntries(Object.entries(S.bonus).map(([n, B]) => [n, { ...B, ...(B.mods ? { mods: mods(B.mods, T) } : {}) }]));
  return {
    set: { id: S.id, naam: S.naam, tekst: S.tekst, gebied, bonus },
    items: [
      ...Object.entries(stukken).map(([slot, x]) => ({ ...stuk(gebied, T, S, "episch", `${S.id}-${slot}`, [slot, ...x]), set: S.id })),
      ...los.map(([id, ...x]) => ({ ...stuk(gebied, T, S, "episch", id, x), kunst: { id, ...(KUNSTKRACHT[id] ? { kracht: KUNSTKRACHT[id] } : {}) } })),
      stuk(gebied, T, S, "legendarisch", legende[0], legende.slice(1)),
    ],
  };
}
// Korte schrijfwijze voor de bonussen van een set.
export const stat = (stat, plus) => ({ stat, plus });
export const doet = (kenmerk, wat) => ({ kenmerk, ...wat });
