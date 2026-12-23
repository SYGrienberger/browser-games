// Sets: epische stukken die bij elkaar horen (data/items/episch/). Draag je er 2, 4, 6 of 8 van dezelfde set, dan
// krijg je er steeds een bonus bij. Een bonus bestaat uit aanpassingen (spel/kenmerken.js) en mods (spel/mods.js).
import { ITEM } from "../data/items.js";
import { SETS } from "../data/items/episch.js";
import { basisVan } from "./inventaris.js";

export { SETS };
export const STAPPEN = [2, 4, 6, 8];
// Hoeveel stukken van elke set je draagt: { roedel: 4 }. aan: per slot een ref (uid of item-id).
export function telSets(aan) {
  const n = {};
  for (const ref of Object.values(aan)) { const s = ITEM[basisVan(ref)]?.set; if (s) n[s] = (n[s] ?? 0) + 1; }
  return n;
}
// Alles wat je sets je nu geven.
export function setBonus(aan) {
  const uit = { aanpassingen: [], mods: [] };
  for (const [id, n] of Object.entries(telSets(aan))) for (const k of STAPPEN) if (n >= k) { const B = SETS[id].bonus[k]; uit.aanpassingen.push(...(B.aanpassingen ?? [])); uit.mods.push(...(B.mods ?? [])); }
  return uit;
}
export const stukkenVan = (id) => Object.values(ITEM).filter((it) => it.set === id);
