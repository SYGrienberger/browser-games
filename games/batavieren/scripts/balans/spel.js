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
    const me = waardenMet({ [slot]: it.id });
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
  const opgelost = Object.keys(BEKEND).filter((k) => !gevonden.has(k));
  return { items, fouten, opgelost };
}
