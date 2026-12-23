// Wat het terrein doet: aan het begin van een beurt, na een zet, en als er een nieuwe ronde begint (terrein.js).
// Gebeurtenis: { type: "terrein", soort, wie?, schade?, moe?, hp?, sta?, vakken?, mist? }. vakken: zo ligt het er nu
// bij (voor het beeld). Niemand gaat hier neer: er blijft 1 leven over.
import { verlies } from "./klap.js";
import { staatOp, levenden } from "./terrein.js";

const toon = (g) => ({ vakken: structuredClone(g.terrein.vakken), mist: !!g.terrein.mist });
function bijt(g, ik, soort, { deel = 0, moe = 0 }, ev) {
  const schade = Math.min(ik.hp - 1, Math.round(ik.maxHp * deel)), m = Math.min(ik.sta, moe), na = [];
  if (schade <= 0 && m <= 0) return;
  ik.sta -= m; if (schade > 0) verlies(g, ik, schade, na);
  ev.push({ type: "terrein", soort, wie: ik.id, schade: Math.max(0, schade), moe: m }, ...na);
}

// Aan het begin van zijn beurt: hij staat in het vuur of in het water.
export function terreinBeurt(g, ik, ev) {
  const T = g.terrein; if (!T) return;
  if (staatOp(g, ik, "vuur")) bijt(g, ik, "vuur", { deel: T.schade }, ev);
  if (staatOp(g, ik, "water")) bijt(g, ik, "water", { moe: T.moe }, ev);
}
// Tegen de punten van de palissade geschopt of geduwd.
export function terreinMuur(g, hij, ev) {
  if (!g.terrein?.muur || hij.hp <= 0) return;
  bijt(g, hij, "palissade", { deel: g.terrein.muur }, ev);
  if ((hij.grootte ?? 1) === 1 && hij.mank == null) { hij.mank = g.log.length; ev.push({ type: "mank", wie: hij.id }); }
}
// Na elke zet: staat er iemand bij wat het volk gooide? Dan is het voor hem.
export function terreinNa(g, ev) {
  const T = g.terrein; if (T?.id !== "gunst" || !T.vakken.length) return;
  const x = levenden(g).find((s) => staatOp(g, s, "gunst")); if (!x) return;
  T.vakken = [];
  const hp = Math.min(x.maxHp - x.hp, Math.round(x.maxHp * T.hp)), sta = Math.min(x.maxSta - x.sta, T.sta);
  x.hp += hp; x.sta += sta;
  ev.push({ type: "terrein", soort: "gunst", wie: x.id, hp, sta, ...toon(g) });
}

// Een nieuwe ronde: het water stijgt, de mist komt op, er valt iets in de ring, de bliksem slaat in.
const RONDE = {
  vloed(g, T, ev) {
    const n = Math.min(Math.floor((g.ronde - T.vanaf) / T.om) + 1, Math.floor((g.baan - T.droog) / 2));
    if (g.ronde < T.vanaf || T.vakken.length >= n * 2) return;
    T.vakken = Array.from({ length: n }, (_, i) => [i, g.baan - 1 - i]).flat().map((x) => ({ x, soort: "water" }));
    ev.push({ type: "terrein", soort: "vloed", ...toon(g) });
  },
  mist(g, T, ev) {
    const nu = (g.ronde - 1) % T.per >= T.per - T.dicht; if (nu === !!T.mist) return;
    T.mist = nu; ev.push({ type: "terrein", soort: nu ? "mist" : "helder", ...toon(g) });
  },
  gunst(g, T, ev) {
    if (g.ronde % T.per || T.vakken.length) return;
    const bezet = (x) => levenden(g).some((s) => x >= s.x && x < s.x + (s.grootte ?? 1)), vrij = Array.from({ length: g.baan - 2 }, (_, i) => i + 1).filter((x) => !bezet(x));
    if (!vrij.length) return;
    T.vakken = [{ x: vrij[Math.floor(g.rndVeld() * vrij.length)], soort: "gunst" }];
    ev.push({ type: "terrein", soort: "gooi", ...toon(g) });
  },
  onweer(g, T, ev) {
    const raak = T.vakken.length ? levenden(g).filter((s) => staatOp(g, s, "bliksem")) : null, waar = T.vakken[0]?.x;
    T.vakken = [];
    if (raak) { ev.push({ type: "terrein", soort: "inslag", x: waar, ...toon(g) }); for (const s of raak) bijt(g, s, "bliksem", { deel: T.schade, moe: T.moe }, ev); }
    if (g.ronde % T.per) return;
    const wie = levenden(g), s = wie[Math.floor(g.rndVeld() * wie.length)];
    T.vakken = [{ x: s.x + Math.floor(((s.grootte ?? 1) - 1) / 2), soort: "bliksem" }];
    ev.push({ type: "terrein", soort: "donder", ...toon(g) });
  },
};
export const terreinRonde = (g, ev) => { const T = g.terrein; if (T && !g.klaar) RONDE[T.id]?.(g, T, ev); };
