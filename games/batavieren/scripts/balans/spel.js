// De spullen zoals ze nu in het spel zitten (WAPENS/PANTSER in spel/regels.js, ITEMS in
// data/items.js), doorgerekend met de echte motor (strijd.js + ai.js). Per item: dezelfde strijder,
// alleen dat ene slot anders, tegen een vaste groep tegenstanders. De regels staan in REGELS;
// afwijkingen die we kennen en nog moeten oplossen staan in bekend.js.
import { maakStrijder } from "../../src/spel/regels.js";
import { maakGevecht, doe } from "../../src/spel/strijd.js";
import { kiesActie } from "../../src/spel/ai.js";
import { ITEMS, vulAan, vechtwaarden } from "../../src/spel/winkel.js";
import { geef } from "../../src/spel/inventaris.js";
import { SKILLS, XP_VOOR } from "../../src/spel/skills.js";
import { BEKEND } from "./bekend.js";

export const SLOTS = ["wapen", "pantser", "helm", "armen", "benen", "schild"];
export const LEVEL = 12;                      // alle skills: genoeg voor elke eis in de winkel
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
  max: 0.62,          // geen enkel item wint gemiddeld vaker dan dit: te sterk
  telt: 0.08,         // elke pantserset wint gemiddeld minstens zoveel vaker dan geen pantser
  counter: 0.1,       // metaal: voordeel tegen zwaarden − voordeel tegen knotsen
  wambuis: 0.05,      // gewatteerd tegenover leer: beter tegen knotsen, slechter tegen zwaarden (samen)
};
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
  for (const id of Object.keys(SKILLS)) s.xp[id] = XP_VOOR[LEVEL];
  for (const [slot, id] of Object.entries(kit)) s.aan[slot] = geef(s, id)?.uid ?? id;
  return vechtwaarden(s);
}
function winst(a, b, n, seed) {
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
export function rekenSpel(n = 200) {
  const groep = Object.values(TEGEN).map(waardenMet);
  const items = [];
  for (const slot of SLOTS) for (const it of ITEMS.filter((i) => i.slot === slot && !i.buit)) {
    const me = waardenMet({ ...BASIS, [slot]: it.id });
    const tegen = groep.map((t, j) => winst(me, t, n, 7 + j));
    items.push({ id: it.id, naam: it.naam, slot, prijs: it.prijs, tegen, gem: tegen.reduce((a, b) => a + b) / tegen.length });
  }
  const fouten = [], gevonden = new Set();
  const meld = (sleutel, tekst) => { gevonden.add(sleutel); if (!BEKEND[sleutel]) fouten.push(`${tekst} (${sleutel})`); };
  const pc = (x) => `${Math.round(x * 100)}%`;
  for (const a of items) {
    if (a.gem > REGELS.max) meld(`${a.id}>max`, `${a.naam} wint gemiddeld ${pc(a.gem)}: te sterk (max ${pc(REGELS.max)})`);
    for (const b of items) if (a.slot === b.slot && a.prijs >= b.prijs + REGELS.prijsVerschil && a.gem < b.gem - REGELS.marge)
      meld(`${a.id}<${b.id}`, `${a.naam} (${a.prijs}) wint ${pc(a.gem)}, minder dan ${b.naam} (${b.prijs}) met ${pc(b.gem)}`);
  }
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
