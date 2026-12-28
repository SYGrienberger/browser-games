// De spullen zoals ze nu in het spel zitten (WAPENS/PANTSER in spel/regels.js, ITEMS in
// data/items.js), doorgerekend met de echte motor (strijd.js + ai.js). Per item: dezelfde strijder,
// alleen dat ene slot anders, tegen een vaste groep tegenstanders. De regels staan in REGELS;
// afwijkingen die we kennen en nog moeten oplossen staan in bekend.js.
import { maakStrijder } from "../../src/spel/regels.js";
import { maakGevecht, doe } from "../../src/spel/strijd.js";
import { kiesActie } from "../../src/spel/ai.js";
import { ITEMS, vulAan, vechtwaarden } from "../../src/spel/winkel.js";
import { geef } from "../../src/spel/inventaris.js";
import { isTover } from "../../src/data/items/tover.js";
import { STAT_IDS } from "../../src/spel/level.js";
import { PLEKKEN } from "../../src/data/kaart.js";
import { BEKEND } from "./bekend.js";
import { verdeel } from "./verdeel.js";
import { onthoud } from "../geheugen.js";

export const SLOTS = ["wapen", "pantser", "helm", "armen", "benen", "schild"];
export const PUNTEN = 3;                      // in elke stat: genoeg voor elke eis in de winkel
export const BASIS = { pantser: "leer", helm: "kap", armen: "armstukken", benen: "beenkappen" };
export const TEGEN = {                         // de vaste groep: licht, gewatteerd, half en vol Romeins
  "seax + leer": { wapen: "seax", pantser: "leer" },
  "knots + wambuis": { wapen: "knots", pantser: "wambuis" },
  "hasta + maliën": { wapen: "hasta", pantser: "malien", helm: "brons" },
  "spatha + lorica": { wapen: "spatha", pantser: "lorica", helm: "galea", schild: "scutum" },
};
export const REGELS = {
  marge: 0.05,        // duurder mag hooguit 5 procentpunt zwakker zijn dan goedkoper (ruis)
  prijsVerschil: 20,  // pas vergelijken als het prijsverschil minstens zoveel is
  max: 0.62,          // geen enkel item uit gebied 1 en 2 wint gemiddeld vaker dan dit: te sterk
  perGebied: 0.07,    // de vaste groep draagt spullen uit gebied 1 en 2: wat later te koop is, mag per gebied zoveel vaker winnen
  stap: 0.03,         // de wapens van een gebied winnen gemiddeld minstens zoveel vaker dan die van het vorige
  telt: 0.08,         // elke pantserset wint gemiddeld minstens zoveel vaker dan geen pantser
  counter: 0.1,       // metaal: voordeel tegen zwaarden − voordeel tegen knotsen
  wambuis: 0.05,      // gewatteerd tegenover leer: beter tegen knotsen, slechter tegen zwaarden (samen)
};
// Het gebied (nummer) waar een item voor het eerst te koop is, en hoe vaak het dan hooguit mag winnen.
const tierVan = (it) => Math.min(...it.waar.map((g) => PLEKKEN[g].gebied));
// Dicht bij de 100% is een stap in winstkans kleiner bij evenveel extra kracht: de eis krimpt mee (vol bij 50%, de helft bij 85%).
export const stapVanaf = (w) => REGELS.stap * Math.min(1, 4 * w * (1 - w));
export const maxVoor = (T) => REGELS.max + Math.max(0, T - 2) * REGELS.perGebied;
// De driehoek: een drager (hasta + een volle set) tegen alleen een zwaard of alleen een knots.
export const AANVALLERS = { zwaard: ["seax", "gladius"], knots: ["knots", "hamer"] };
export const SETS = {
  leer: { naam: "Leer", set: BASIS },
  wambuis: { naam: "Gewatteerd", set: { ...BASIS, pantser: "wambuis" } },
  malien: { naam: "Maliën", set: { pantser: "malien", helm: "brons", armen: "manica", benen: "ocreae" }, metaal: true },
  schubben: { naam: "Schubben", set: { pantser: "schubben", helm: "brons", armen: "manica", benen: "ocreae" }, metaal: true },
  lorica: { naam: "Lorica", set: { pantser: "lorica", helm: "galea", armen: "manica", benen: "ocreae" }, metaal: true },
};

function waardenMet(kit) {
  const s = vulAan({});
  for (const id of STAT_IDS) s.punten[id] = PUNTEN;
  for (const [slot, id] of Object.entries(kit)) s.aan[slot] = geef(s, id)?.uid ?? id;
  return vechtwaarden(s);
}
export const winst = (a, b, n, seed) => onthoud([speel], [a, b, seed], n, () => speel(a, b, n, seed));
function speel(a, b, n, seed) {
  let w = 0;
  for (let i = 0; i < n; i++) {
    seed = (seed * 16807) % 2147483647;
    const g = maakGevecht({ strijders: [maakStrijder({ id: "a", team: "a", naam: "A", ...a, x: 1 }), maakStrijder({ id: "b", team: "b", naam: "B", ...b, x: 7 })], baan: 9, seed });
    if (i % 2) g.beurt = "b";                 // om de beurt begint de een of de ander
    let k = 0;
    while (!g.klaar && k++ < 600) doe(g, kiesActie(g, g.beurt));
    w += g.klaar === "a" ? 1 : g.klaar ? 0 : 0.5;
  }
  return w / n;
}

// { items: [{ id, slot, prijs, tegen: [..], gem }], fouten: [tekst], opgelost: [sleutel] }
// Elk item staat los van de andere en heeft vaste seeds: ze worden over de processorkernen verdeeld, met dezelfde uitkomst.
const TEKOOP = SLOTS.flatMap((slot) => ITEMS.filter((i) => i.slot === slot && !isTover(i) && (!i.buit || i.waar.length)));
let groep = null;
export function meetItem(i, n) {
  const it = TEKOOP[i], me = waardenMet({ ...BASIS, [it.slot]: it.id });
  const tegen = (groep ??= Object.values(TEGEN).map(waardenMet)).map((t, j) => winst(me, t, n, 7 + j));
  return { id: it.id, naam: it.naam, slot: it.slot, tier: tierVan(it), prijs: it.prijs, tegen, gem: tegen.reduce((a, b) => a + b) / tegen.length };
}
const NAMETEN = 1000;
const zwakker = (a, b) => a.slot === b.slot && a.prijs >= b.prijs + REGELS.prijsVerschil && a.gem < b.gem - REGELS.marge;   // duurder, en toch minder
export async function rekenSpel(n = 200) {
  const items = await verdeel(TEKOOP.length, n);
  const fouten = [], gevonden = new Set();
  const meld = (sleutel, tekst) => { gevonden.add(sleutel); if (!BEKEND[sleutel]) fouten.push(`${tekst} (${sleutel})`); };
  const pc = (x) => `${Math.round(x * 100)}%`;
  // Een vermoeden meten we na met zoveel gevechten dat de uitslag niet meer aan het toeval ligt (n gevechten schommelen
  // twee tot drie procentpunt, de marge is er vijf); dan pas is het een fout.
  const verdacht = () => new Set(items.flatMap((a, i) => [...(a.gem > maxVoor(a.tier) ? [i] : []), ...items.flatMap((b, j) => (zwakker(a, b) ? [i, j] : []))]));
  for (let l, klaar = new Set(); (l = [...verdacht()].filter((i) => !klaar.has(i))).length;) (await verdeel(l, NAMETEN)).forEach((x, k) => { items[l[k]] = x; klaar.add(l[k]); });
  for (const a of items) {
    if (a.gem > maxVoor(a.tier)) meld(`${a.id}>max`, `${a.naam} wint gemiddeld ${pc(a.gem)}: te sterk (max ${pc(maxVoor(a.tier))} in gebied ${a.tier})`);
    for (const b of items) if (zwakker(a, b))
      meld(`${a.id}<${b.id}`, `${a.naam} (${a.prijs}) wint ${pc(a.gem)}, minder dan ${b.naam} (${b.prijs}) met ${pc(b.gem)}`);
  }
  // elk gebied is een stap vooruit
  const wapens = (T) => { const l = items.filter((i) => i.slot === "wapen" && i.tier === T && i.prijs > 0); return l.length ? l.reduce((t, i) => t + i.gem, 0) / l.length : null; };
  for (let T = 2; wapens(T) != null; T++) if (wapens(T) < wapens(T - 1) + stapVanaf(wapens(T - 1))) meld(`gebied${T}<stap`, `de wapens van gebied ${T} winnen gemiddeld ${pc(wapens(T))}, die van gebied ${T - 1} ${pc(wapens(T - 1))}: geen stap vooruit`);
  // pantser telt, en de driehoek: metaal tegen zwaarden, gewatteerd tegen knotsen
  const pantser = [];
  // 4× zoveel gevechten: het gaat om verschillen van verschillen, en die schommelen anders meer dan de eis
  const tegenCat = (set) => Object.fromEntries(Object.entries(AANVALLERS).map(([cat, ws]) => [cat,
    ws.reduce((t, w, j) => t + winst(waardenMet({ ...set, wapen: "hasta" }), waardenMet({ wapen: w }), n * 4, 31 + j), 0) / ws.length]));
  const kaal = tegenCat({});
  for (const [id, S] of Object.entries(SETS)) {
    const r = tegenCat(S.set), voor = Object.fromEntries(Object.keys(r).map((c) => [c, r[c] - kaal[c]]));
    const gem = (voor.zwaard + voor.knots) / 2, verschil = voor.zwaard - voor.knots;
    pantser.push({ id, naam: S.naam, set: S.set, voor, gem, verschil });
    if (gem < REGELS.telt) meld(`${id}~telt`, `${S.naam} geeft gemiddeld ${pc(gem)} voordeel op geen pantser: te weinig (min ${pc(REGELS.telt)})`);
    if (S.metaal && verschil < REGELS.counter) meld(`${id}~counter`, `${S.naam} helpt tegen zwaarden maar ${pc(verschil)} meer dan tegen knotsen (min ${pc(REGELS.counter)})`);
  }
  const L = pantser.find((x) => x.id === "leer"), Wb = pantser.find((x) => x.id === "wambuis");
  const wv = (Wb.voor.knots - L.voor.knots) - (Wb.voor.zwaard - L.voor.zwaard);
  if (wv < REGELS.wambuis) meld("wambuis~counter", `Gewatteerd tegenover leer: ${pc(wv)} beter tegen knotsen dan tegen zwaarden (min ${pc(REGELS.wambuis)})`);
  const opgelost = Object.keys(BEKEND).filter((k) => !gevonden.has(k));
  return { items, pantser, kaal, fouten, opgelost };
}
