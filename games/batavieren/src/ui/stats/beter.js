// Alleen tekst, zonder scherm: ook de check (scripts/check/verbeteren.js) leest dit.
import { waarden } from "../../spel/inventaris.js";

export const STATNAAM = { hp: "leven", sta: "uithouding", kracht: "kracht", beh: "behendigheid", charisma: "charisma", spreuk: "spreukkracht" };
const pct = (v) => `${Math.round(v * 100)}%`;

// Wat er aan het ding zelf beter wordt van x naar y (de volgende stap bij de smid): [naam, van, naar], bv. ["schade", "20–32", "21–33"].
export function beterRegels(x, y) {
  const a = waarden(x), b = waarden(y), uit = [], zet = (naam, p, q, f = (v) => v) => { if (f(p) !== f(q)) uit.push([naam, f(p), f(q)]); };
  if (b.wapen) { zet("schade", a.wapen.schade, b.wapen.schade, (v) => v.join("–")); zet("kritiek", a.wapen.krit, b.wapen.krit, pct); }
  if (b.blok != null) zet("blokt", 1 - a.blok, 1 - b.blok, pct);
  if (b.pantser?.houdt) { const gem = (P) => ["snij", "doorboor", "stomp"].reduce((t, k) => t + (P.weer[k] ?? 0), 0) / 3; zet("bescherming", gem(a.pantser), gem(b.pantser), pct); zet("stevigheid", a.pantser.houdt, b.pantser.houdt); }
  for (const k of Object.keys(b.bonus)) zet(STATNAAM[k], a.bonus[k] ?? 0, b.bonus[k], (v) => `+${v}`);
  return uit;
}
// Hetzelfde in één regel: "schade 20–32 → 21–33 · kritiek 8% → 9%".
export const beterTekst = (x, y) => beterRegels(x, y).map(([naam, van, naar]) => `${naam} ${van} → ${naar}`).join(" · ");
