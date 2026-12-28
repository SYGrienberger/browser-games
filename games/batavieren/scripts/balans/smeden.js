// Hoofdstuk 9: verbeteren bij de smid en de kleermaakster (spel/niveau.js), met de echte motor. Klopt de keuze waar je
// je geld in steekt? De extra's van Lv 4 en Lv 6 (spel/extras.js) tellen mee. Basisspullen op +5 horen ongeveer zo goed te zijn als epische stukken die je vond.
import { p, pc, SNEL, tabel, eis } from "./schrijf.js";
import { winst } from "./spel.js";
import { GEBIEDEN } from "../../src/spel/balans.js";
import { TRAP } from "../../src/data/spullen.js";
import { ITEM } from "../../src/data/items.js";
import { SETS } from "../../src/data/items/episch.js";
import { MAX_NIVEAU, stapPrijs } from "../../src/spel/niveau.js";
import { gewoon, waardenMet, KERN } from "./sets.js";
import { verdeel } from "./verdeel.js";

export const SMEEDEISEN = {
  een: [0.54, 0.77],       // alleen je wapen op +5, tegen dezelfde spullen zonder verbetering
  alles: [0.7, 0.99],     // alles op +5, tegen dezelfde spullen zonder verbetering
  episch: [0.28, 0.82],  // alles op +5, tegen een hele epische set zonder verbetering
  later: [0.55, 0.95],    // alles op +5, tegen de basis van het volgende gebied (gelijk level)
};
const SOORTEN = Object.keys(SMEEDEISEN);
const METINGEN = TRAP.flatMap((t, i) => SOORTEN.filter((s) => s !== "later" || (i > 1 && i < 9)).map((soort) => ({ soort, T: i + 1 })));
const setVan = (T) => Object.values(SETS).find((x) => x.gebied === TRAP[T - 1].id).id;
// het basisspul van gebied T: per slot wat het meest lijkt op de set van gebied van (zelfde soort wapen)
const kit = (T, van = T) => Object.fromEntries(KERN.map((slot) => [slot, gewoon(TRAP[T - 1].id, slot, ITEM[`${setVan(van)}-${slot}`])]));
const alles = (k, n) => Object.fromEntries(Object.keys(k).map((slot) => [slot, n]));

export function meetSmid(i, n) {
  const { soort, T } = METINGEN[i], basis = kit(T), S = setVan(T);
  const mijn = waardenMet(T, basis, soort === "een" ? { wapen: MAX_NIVEAU } : alles(basis, MAX_NIVEAU));
  const ander = soort === "episch" ? waardenMet(T, Object.fromEntries(KERN.map((slot) => [slot, `${S}-${slot}`]))) : waardenMet(T, soort === "later" ? kit(T + 1, T) : basis);
  return winst(mijn, ander, n, 41 + i);
}
export async function smeden() {
  p("## 9. Verbeteren bij de smid (echte motor)");
  p();
  p(`Twee gelijke strijders; de een heeft winkelspul van het gebied op +${MAX_NIVEAU}. Winst = hoe vaak die wint. Regels: alleen het wapen verbeterd ${SMEEDEISEN.een.map(pc).join(" tot ")}, alles verbeterd ${SMEEDEISEN.alles.map(pc).join(" tot ")}, alles verbeterd tegen een hele epische set ${SMEEDEISEN.episch.map(pc).join(" tot ")}, tegen het winkelspul van het volgende gebied ${SMEEDEISEN.later.map(pc).join(" tot ")}. Prijs: wat acht stukken kopen en helemaal verbeteren kost.`);
  p();
  const r = await verdeel(METINGEN.length, SNEL ? 400 : 1200, "smid"), ruis = SNEL ? 0.03 : 0;
  const cel = (T, soort) => { const i = METINGEN.findIndex((m) => m.T === T && m.soort === soort); return i < 0 ? null : r[i]; };
  const som = (T, f) => Object.values(kit(T)).filter(Boolean).reduce((a, id) => a + f(ITEM[id]), 0), stappen = (it) => Array.from({ length: MAX_NIVEAU }, (_, n) => stapPrijs(it, n)).reduce((a, b) => a + b, 0);
  tabel(["Gebied", "Wapen +5", "Alles +5", "tegen epische set", "tegen volgend gebied", "Kopen", "Helemaal verbeteren"], TRAP.map((t, i) => [`${i + 1} · ${GEBIEDEN[i]}`, ...SOORTEN.map((s) => (cel(i + 1, s) == null ? "–" : pc(cel(i + 1, s)))), som(i + 1, (it) => it.prijs), som(i + 1, stappen)]));
  METINGEN.forEach((m, i) => { const [min, max] = SMEEDEISEN[m.soort]; eis(r[i] >= min - ruis && r[i] <= max + ruis, `verbeteren (${m.soort}, gebied ${m.T}) wint ${pc(r[i])}: moet tussen ${pc(min)} en ${pc(max)}`); });
}
