// De golven van de spelmodus overleven (overleven.js), los van het scherm zodat ze te testen zijn.
import { maakTegen } from "../vrijspel.js";
import { metSpreuk } from "../vijandmoves.js";

export const GOLF_BELONING = 12;          // sestertii per gewonnen golf
export const HERSTEL = 0.25;              // deel van je leven dat je na een golf terugkrijgt (nooit meer dan je had toen je begon)

// Hoe zwaar golf k is: hij begint licht en groeit elke golf harder (anders lopen de
// krachten van krachten.js er vanaf een golf of tien bij weg). [begin, maal per golf], keer een tegenstander uit het vrije spel.
const GOLF = { leven: [0.4, 1.12], kracht: [0.6, 1.12], twee: 0.6 };
const SPREUK_VANAF = 3;                   // vanaf deze golf kan er iemand toveren
const maat = ([begin, maal], k) => begin * maal ** (k - 1);

// De vijanden van golf k in gebied G (alleen afhankelijk van k: iedereen krijgt dezelfde golven).
export function golfVijanden(G, k) {
  const sterk = (k - 1) * 2, twee = k % 4 === 0;
  return (twee ? [0, 1] : [0]).map((i) => {
    const t = maakTegen(G, sterk, 9000 + k * 10 + i, `Golf ${k}`);
    t.stats = { ...t.stats, hp: Math.round(t.stats.hp * maat(GOLF.leven, k) * (twee ? GOLF.twee : 1)), kracht: Math.max(1, Math.round(t.stats.kracht * maat(GOLF.kracht, k))) };
    return k >= SPREUK_VANAF ? metSpreuk(G, t, 9000 + k * 10 + i) : t;
  });
}
