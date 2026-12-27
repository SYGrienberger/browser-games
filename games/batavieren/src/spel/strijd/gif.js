// Gif en brand: een paar beurten lang kost het je leven, aan het begin van je eigen beurt. Een nieuwe dosis telt
// niet op: de zwaarste blijft. strijder.gif = { n: beurten, schade, soort: "gif" | "brand" | "bloed" | "vorst" | "vloek", door: id }.
// Altijd hele levens: het level van een move maakt er anders 3,27 van, en dat komt zo in beeld en in je wonden.
import { verlies, valt } from "./klap.js";

export function vergiftig(doel, door, n, schade, soort, ev) {
  if (doel.hp <= 0) return;
  doel.wonden = [...new Set([...(doel.wonden ?? []), soort])];     // wat hij dit gevecht al had (MITS in vaardigheden/spreuken/effecten.js)
  const oud = doel.gif;
  doel.gif = { n: Math.max(n, oud?.n ?? 0), schade: Math.max(1, Math.round(schade), oud?.schade ?? 0), soort, door: door.id };
  if (!oud) ev.push({ type: "vergiftigd", wie: doel.id, soort });
}
// Aan het begin van zijn beurt. Geeft true terug als hij eraan neergaat.
export function gifWerkt(g, ik, ev) {
  const G = ik.gif; if (!G) return false;
  if (--G.n <= 0) delete ik.gif;
  const na = []; verlies(g, ik, G.schade, na);
  ev.push({ type: "gif", wie: ik.id, soort: G.soort, schade: G.schade }, ...na);
  valt(g, g.s[G.door] ?? ik, ik, ev);
  return ik.hp <= 0;
}
