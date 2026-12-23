// Praten bij het kampvuur (VERHAAL.md, hoofdstuk 5): vanaf de Venen, per gebied met elk van je makkers één keer. Eerst wat hij uit
// zichzelf vertelt (hier), dan zijn vraag en jouw antwoord (data/gesprekken.js). Wat hij zegt, hangt af van wie het is; vindt hij
// niets meer aan je (band -3 of lager), dan zwijgt hij. Elke regel wordt uitgesproken (scripts/stemmen.js). Puur.
import { MAKKERS } from "./makkers.js";
import { PLEKKEN, makkerOp, banden } from "./mening.js";
import { vuurStem, terugOp } from "./gesprekken.js";
import { kookt, VUUR_NOORD } from "./kampvuur/noord.js";
import { VUUR_OVERRIJN } from "./kampvuur/overrijn.js";

export const KAMPVUUR = { ...VUUR_NOORD, ...VUUR_OVERRIJN };
// zoveel gevechten in dit gebied, dan is het avond genoeg
export const VANAF = 2;
export const vuurOpen = (save, gebied) => !!KAMPVUUR[gebied] && (save.voortgang?.[gebied] ?? 0) >= VANAF;
// twee van je makkers praten met elkaar: een avond later
export const SAMEN_VANAF = 3;
export const samenOpen = (save, gebied) => vuurOpen(save, gebied) && save.voortgang[gebied] >= SAMEN_VANAF;
// wie er bij het vuur zitten: [{ id, naam, zwijgt, regels }]
export function bijVuur(save, gebied) {
  const m = banden(save);
  return PLEKKEN.map((plek) => {
    const id = makkerOp(save, plek), zwijgt = m[plek] <= -3, T = KAMPVUUR[gebied][id], terug = terugOp(save, id, gebied);
    return { id, naam: MAKKERS[id].naam, zwijgt, regels: zwijgt ? [`${MAKKERS[id].naam} kijkt in het vuur. Hij zegt niets. Dat zegt genoeg.`] : [terug, ...(typeof T === "function" ? T(save) : T)].filter(Boolean) };
  });
}
// alle regels met hun stem
export const vuurRegels = () => Object.values(KAMPVUUR).flatMap((G) => Object.entries(G).flatMap(([id, T]) =>
  (typeof T === "function" ? kookt(T) : T).map((tekst) => ({ stem: vuurStem(id, tekst), tekst }))));
