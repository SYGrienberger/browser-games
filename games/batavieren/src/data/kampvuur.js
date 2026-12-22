// Praten bij het kampvuur (VERHAAL.md, hoofdstuk 5): vanaf de Venen, per gebied één gesprek, en jij kiest met wie. Wat hij
// zegt, hangt af van wie het is; vindt hij niets meer aan je (mening -3), dan zwijgt hij. Het verandert niets aan je
// strijder. Elke regel wordt uitgesproken (scripts/stemmen.js). Puur.
import { MAKKERS, romein, germaan } from "./makkers.js";
import { meningen } from "./mening.js";
import { VERTELLER } from "./verhaal/regels.js";
import { kookt, VUUR_NOORD } from "./kampvuur/noord.js";
import { VUUR_OVERRIJN } from "./kampvuur/overrijn.js";

export const KAMPVUUR = { ...VUUR_NOORD, ...VUUR_OVERRIJN };
// zoveel gevechten in dit gebied, dan is het avond genoeg
export const VANAF = 2;
export const vuurOpen = (save, gebied) => !!KAMPVUUR[gebied] && (save.voortgang?.[gebied] ?? 0) >= VANAF;
export const praatte = (save, gebied) => save.gezien?.[`vuur:${gebied}`] ?? null;
// wie er bij het vuur zitten: [{ id, naam, zwijgt, regels }]
export function bijVuur(save, gebied) {
  const m = meningen(save);
  return [["romein", romein(save)], ["decimus", "decimus"], ["germaan", germaan(save)]].map(([plek, id]) => {
    const zwijgt = m[plek] <= -3, T = KAMPVUUR[gebied][id];
    return { id, naam: MAKKERS[id].naam, zwijgt, regels: zwijgt ? [`${MAKKERS[id].naam} kijkt in het vuur. Hij zegt niets. Dat zegt genoeg.`] : typeof T === "function" ? T(save) : T };
  });
}
// alleen wat helemaal tussen aanhalingstekens staat, zegt hij zelf; de rest (ook "Vis," zegt Ebbo) is voor de verteller
const vuurStem = (id, t) => (/^"[^"]*"$/.test(t) ? MAKKERS[id].stem : VERTELLER);
// alle regels met hun stem
export const vuurRegels = () => Object.values(KAMPVUUR).flatMap((G) => Object.entries(G).flatMap(([id, T]) =>
  (typeof T === "function" ? kookt(T) : T).map((tekst) => ({ stem: vuurStem(id, tekst), tekst }))));
