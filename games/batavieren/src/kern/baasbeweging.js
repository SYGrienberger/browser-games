// Houdingen van een raidbaas mengen, en ze afspelen langs een rij sleutels (baastoneel.js).
import { POSES } from "../spel/figuur.js";
import { glad } from "../spel/baasaanvallen.js";

const VERLOOP = { hard: (t) => t * t * t, uit: (t) => 1 - (1 - t) ** 3, lijn: (t) => t, zacht: glad };
export const meng = (a, b, t) => (typeof a === "number" ? a + ((b ?? 0) - a) * t : Array.isArray(a) ? a.map((v, i) => v + (b[i] - v) * t) : Object.fromEntries(Object.keys({ ...a, ...b }).map((k) => [k, meng(a[k] ?? 0, b[k] ?? 0, t)])));
export const kopie = (o) => structuredClone(o);

// sleutels: [tijd, stukje houding, verloop]; elk stukje komt bovenop het vorige. Aan het eind terug naar rust.
export function spoor(sleutels, rust, duur) {
  const k = []; let nu = kopie(rust); for (const [t, h, v] of sleutels ?? []) { nu = { ...nu, ...h, ...(typeof h.p === "string" ? { p: POSES[h.p] } : null) }; k.push([t, nu, v]); } k.push([duur, rust]);
  return (t) => { let t0 = 0, van = rust; for (const [tijd, naar, v] of k) { if (t <= tijd) return meng(van, naar, tijd > t0 ? VERLOOP[v ?? "zacht"]((t - t0) / (tijd - t0)) : 1); t0 = tijd; van = naar; } return kopie(rust); };
}
