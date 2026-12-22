import { el } from "../../../kern/dom.js";
import { knop } from "../knop/knop.js";

// Op welke bladzijde staat nummer i? (−1, niet gevonden: de eerste)
export const bladVan = (i, per) => Math.max(0, Math.floor(i / per));
// Een lange lijst in bladzijden. deel: wat er op bladzijde blad staat; balk: ‹ 2 / 7 ›, of null als
// alles op één bladzijde past. naar(n): de speler bladert naar bladzijde n.
export function bladzijden(lijst, per, blad, naar) {
  const n = Math.max(1, Math.ceil(lijst.length / per)), nu = Math.min(Math.max(0, blad), n - 1);
  const stap = (d, icoon, titel, toets) => knop(icoon, () => naar((nu + d + n) % n), { klas: "bladknop", titel, toets });
  return {
    deel: lijst.slice(nu * per, (nu + 1) * per),
    balk: n < 2 ? null : el("div", { className: "bladzijden" },
      stap(-1, "‹", "Vorige bladzijde", "pageup"), el("span", { textContent: `${nu + 1} / ${n}` }), stap(1, "›", "Volgende bladzijde", "pagedown")),
  };
}
