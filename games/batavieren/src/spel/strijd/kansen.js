// Hoe vaak een aanval of schop raakt, en wat missers daaraan veranderen (focus, openstaan).
import { AANVALLEN, ZONES, SCHOP, MANK, SCHIET } from "../regels.js";
import { kansErbij, kenmerkenVan } from "../kenmerken.js";
import { terreinKans } from "./terrein.js";
import { RITME, clamp, FOCUS, OPEN } from "./getallen.js";
import { isGewoonte } from "./truc.js";

// Steeds dezelfde aanval: hoeveel trefkans dat kost tegen deze tegenstander (0 = niets). Lopen of verdedigen
// ertussen helpt niet, een andere aanval wel. Schieten telt niet mee: daar is je munitie de rem.
export function voorspelbaar(ik, hij, soort) {
  if (ik.vorige !== soort) return 0;
  const n = Math.min(RITME.maxVoorspelbaar, RITME.voorspelbaar * Math.max(0, (ik.zelfde ?? 1) - 1));
  return isGewoonte(hij, "geheugen") ? Math.max(RITME.geheugen, n) : n;
}

// zone: waar je op mikt (ZONES in regels.js: het hoofd is lastiger te raken); tegen: een tegenaanval (nooit voorspelbaar)
export function trefkans(g, ik, hij, soort, zone = null, tegen = false) {
  let k = AANVALLEN[soort].kans + (ik.beh - hij.beh) * 0.02 + kansErbij(ik, kenmerkenVan(soort)) + bijKans(ik, hij) + (ZONES[zone]?.mik ?? 0)
    + (ik.vorige && ik.vorige !== soort ? RITME.wissel : 0) + terreinKans(g, ik, hij, soort) - (tegen ? 0 : voorspelbaar(ik, hij, soort));
  if (hij.verdedigt) k -= 0.15;
  if (ik.sta < ik.maxSta * 0.2) k -= 0.1;
  return clamp(k, 0.1, 0.95);
}
// schieten: van te dichtbij en van heel ver raak je minder vaak; d = de afstand in vakken
export function schietkans(g, ik, hij, d, zone = null) {
  let k = SCHIET.kans + (ik.schiet.kans ?? 0) + (ik.beh - hij.beh) * 0.02 + kansErbij(ik, kenmerkenVan("schiet")) + bijKans(ik, hij) + (ZONES[zone]?.mik ?? 0)
    + (ik.vorige && ik.vorige !== "schiet" ? RITME.wissel : 0) + (d <= 1 ? SCHIET.dicht : Math.max(0, d - 2) * SCHIET.ver) + terreinKans(g, ik, hij, "schiet");
  if (hij.verdedigt) k -= 0.15;
  if (ik.sta < ik.maxSta * 0.2) k -= 0.1;
  return clamp(k, 0.1, 0.95);
}
export function schopkans(g, ik, hij) {
  return clamp(SCHOP.kans + (ik.beh - hij.beh) * 0.02 + kansErbij(ik, ["schop"]) + bijKans(ik, hij) + terreinKans(g, ik, hij, "schop") - (ik.sta < ik.maxSta * 0.2 ? 0.1 : 0), 0.2, 0.95);
}
// wat missers opleveren: jouw focus, en de ander die open staat
const bijKans = (ik, hij) => (ik.focus ?? 0) * FOCUS.kans + (hij.open ? OPEN.kans : 0) + (hij.mank ? MANK : 0);
export const meerFocus = (ik) => { ik.focus = Math.min(FOCUS.max, (ik.focus ?? 0) + 1); return ik.focus; };
