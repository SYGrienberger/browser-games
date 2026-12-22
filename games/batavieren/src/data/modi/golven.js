// De golven van de spelmodus overleven (overleven.js), los van het scherm zodat ze te testen zijn.
import { maakTegen } from "../vrijspel.js";

export const GOLF_BELONING = 12;          // sestertii per gewonnen golf
export const HERSTEL = 0.25;              // deel van je leven dat je na een golf terugkrijgt (nooit meer dan je had toen je begon)

// De vijanden van golf k in gebied G (alleen afhankelijk van k: iedereen krijgt dezelfde golven).
export function golfVijanden(G, k) {
  const sterk = (k - 1) * 3;
  if (k % 4 === 0) return [0, 1].map((i) => { const t = maakTegen(G, sterk, 9000 + k * 10 + i, `Golf ${k}`); t.stats = { ...t.stats, hp: Math.round(t.stats.hp * 0.65) }; return t; });
  return [maakTegen(G, sterk, 9000 + k * 10, `Golf ${k}`)];
}

