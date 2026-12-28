// Hoofdstuk 8: de epische sets en de legendarische stukken (data/items/episch/), met de echte motor. Twee gelijke
// strijders met het level en het beste winkelspul van het gebied; de een ruilt dat voor (een deel van) de set of een legende.
import { p, pc, SNEL, tabel, eis } from "./schrijf.js";
import { winst } from "./spel.js";
import { GEBIEDEN, levelVoorGebied } from "../../src/spel/balans.js";
import { vulAan, vechtwaarden } from "../../src/spel/winkel.js";
import { geef, wapenVanItem } from "../../src/spel/inventaris.js";
import { keuzesVoor } from "../../src/spel/extras.js";
import { VECHTSTATS } from "./stats.js";
import { ITEMS, ITEM } from "../../src/data/items.js";
import { isTover } from "../../src/data/items/tover.js";
import { TRAP } from "../../src/data/spullen.js";
import { EPISCH, SETS } from "../../src/data/items/episch.js";
import { verdeel } from "./verdeel.js";

export const SETEISEN = {
  half: [0.55, 0.82],     // vier stukken van een set tegen winkelspul
  heel: [0.72, 0.93],     // de hele set
  stap: 0.03,             // zoveel wint de hele set minstens vaker dan de halve
  los: [0.47, 0.66],      // één los episch stuk
  legende: [0.52, 0.72],  // één legendarisch stuk
};
export const KERN = ["wapen", "schild", "helm", "pantser", "armen", "benen", "mantel", "sieraad"];
const HALF = ["wapen", "helm", "pantser", "mantel"];
const tier = (gebied) => TRAP.findIndex((t) => t.id === gebied) + 1;

// Het winkelspul dat het meest op dit stuk lijkt: zelfde soort wapen of variant als het kan, anders het duurste.
export function gewoon(gebied, slot, als) {
  const lijst = ITEMS.filter((i) => i.slot === slot && !i.buit && !isTover(i) && i.prijs > 0 && i.waar.includes(gebied)).sort((a, b) => b.prijs - a.prijs);
  const zelfde = lijst.filter((i) => (slot === "wapen" ? als && wapenVanItem(i).cat === wapenVanItem(als).cat : slot === "afstand" ? als && i.wapen.cat === als.wapen.cat : als && !!i.zwaar === !!als.zwaar));
  return (zelfde[0] ?? lijst[0])?.id;
}
// De extra's van de smid (spel/extras.js): voor elk stuk de volgende uit het rijtje, zodat ze allemaal meetellen.
const extras = (id, n) => { const k = ITEM[id].slot.length % 3; return keuzesVoor(id).filter((_, i) => n >= [3, 5][i]).map((l) => l[k]); };
// niveau: { slot: 0..5 } hoeveel stappen dat stuk verbeterd is
export function waardenMet(T, kit, niveau = {}) {
  const s = vulAan({});
  for (const st of VECHTSTATS) s.punten[st] = Math.round(levelVoorGebied(T) / VECHTSTATS.length);
  for (const [slot, id] of Object.entries(kit)) if (id) s.aan[slot] = geef(s, id, niveau[slot] ? { niveau: niveau[slot], extra: extras(id, niveau[slot]) } : {}).uid;
  return vechtwaarden(s);
}
// Wat er gemeten wordt: per set de helft en het geheel, en elk los stuk.
const METINGEN = [
  ...Object.values(SETS).flatMap((S) => [["half", HALF], ["heel", KERN]].map(([soort, slots]) => ({ soort, gebied: S.gebied, set: S.id, slots }))),
  ...EPISCH.filter((it) => !it.set).map((it) => ({ soort: it.zeldzaam === "legendarisch" ? "legende" : "los", gebied: it.vondst, id: it.id })),
];
export function meetSet(i, n) {
  const { gebied, set, slots, id } = METINGEN[i], T = tier(gebied), S = Object.values(SETS).find((x) => x.gebied === gebied).id, van = (slot) => ITEM[`${S}-${slot}`];
  const los = ITEM[id], basis = Object.fromEntries(KERN.map((slot) => [slot, gewoon(gebied, slot, los?.slot === slot ? los : van(slot))]));
  if (los && !(los.slot in basis)) basis[los.slot] = gewoon(gebied, los.slot, los);
  const mijn = { ...basis, ...(set ? Object.fromEntries(slots.map((slot) => [slot, `${set}-${slot}`])) : { [los.slot]: id }) };
  return winst(waardenMet(T, mijn), waardenMet(T, basis), n, 17 + i);
}
export async function sets() {
  p("## 8. Epische sets en legendarische stukken (echte motor)");
  p();
  p(`Winstkans van wie het draagt tegen een gelijke strijder met winkelspul uit hetzelfde gebied (50% = even goed). Regels: vier stukken van een set ${SETEISEN.half.map(pc).join(" tot ")}, de hele set ${SETEISEN.heel.map(pc).join(" tot ")}, een los episch stuk ${SETEISEN.los.map(pc).join(" tot ")}, een legendarisch stuk ${SETEISEN.legende.map(pc).join(" tot ")}.`);
  p();
  const r = await verdeel(METINGEN.length, SNEL ? 400 : 1200, "set"), ruis = SNEL ? 0.03 : 0, uit = METINGEN.map((m, i) => ({ ...m, w: r[i] }));
  const naam = (m) => (m.set ? SETS[m.set].naam : ITEM[m.id].naam), waar = (m) => `${tier(m.gebied)} · ${GEBIEDEN[tier(m.gebied) - 1]}`;
  tabel(["Gebied", "Set", "Vier stukken", "Alle acht"], Object.values(SETS).map((S) => { const m = uit.filter((x) => x.set === S.id); return [waar(m[0]), S.naam, pc(m[0].w), `**${pc(m[1].w)}**`]; }));
  tabel(["Gebied", "Stuk", "Rang", "Winst"], uit.filter((m) => m.id).map((m) => [waar(m), naam(m), ITEM[m.id].zeldzaam, `**${pc(m.w)}**`]));
  for (const m of uit) { const [min, max] = SETEISEN[m.soort]; eis(m.w >= min - ruis && m.w <= max + ruis, `${naam(m)} (${m.soort}, gebied ${tier(m.gebied)}) wint ${pc(m.w)}: moet tussen ${pc(min)} en ${pc(max)}`); }
  for (const S of Object.values(SETS)) { const [h, a] = uit.filter((x) => x.set === S.id); eis(a.w >= h.w + SETEISEN.stap - ruis, `${S.naam}: alle acht (${pc(a.w)}) is te weinig beter dan vier (${pc(h.w)})`); }
}
