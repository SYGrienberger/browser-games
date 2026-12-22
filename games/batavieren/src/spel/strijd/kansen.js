// Hoe vaak een aanval of schop raakt, en wat missers daaraan veranderen (focus, openstaan).
import { AANVALLEN, ZONES, SCHOP, MANK } from "../regels.js";
import { kansErbij, kenmerkenVan } from "../kenmerken.js";
import { RITME, clamp, FOCUS, OPEN } from "./getallen.js";

// zone: waar je op mikt (ZONES in regels.js: het hoofd is lastiger te raken)
export function trefkans(g, ik, hij, soort, zone = null) {
  let k = AANVALLEN[soort].kans + (ik.beh - hij.beh) * 0.02 + kansErbij(ik, kenmerkenVan(soort)) + bijKans(ik, hij) + (ZONES[zone]?.mik ?? 0)
    + (ik.vorige && ik.vorige !== soort ? RITME.wissel : 0);
  if (hij.verdedigt) k -= 0.15;
  if (ik.sta < ik.maxSta * 0.2) k -= 0.1;
  return clamp(k, 0.1, 0.95);
}
export function schopkans(g, ik, hij) {
  return clamp(SCHOP.kans + (ik.beh - hij.beh) * 0.02 + kansErbij(ik, ["schop"]) + bijKans(ik, hij) - (ik.sta < ik.maxSta * 0.2 ? 0.1 : 0), 0.2, 0.95);
}
// wat missers opleveren: jouw focus, en de ander die open staat
const bijKans = (ik, hij) => (ik.focus ?? 0) * FOCUS.kans + (hij.open ? OPEN.kans : 0) + (hij.mank ? MANK : 0);
export const meerFocus = (ik) => { ik.focus = Math.min(FOCUS.max, (ik.focus ?? 0) + 1); return ik.focus; };
