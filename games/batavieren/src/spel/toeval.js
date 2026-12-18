// Voorspelbaar toeval. Alles in een gevecht dat van toeval afhangt, komt uit zo'n generator met een
// seed: met dezelfde seed en dezelfde acties loopt een gevecht precies hetzelfde. Daardoor kan de
// server een gevecht naspelen (anticheat) en kunnen spelers in een raid hetzelfde gevecht zien.
// Gebruik in spel/ dus nooit Math.random voor iets dat de uitkomst bepaalt.

// mulberry32: klein, snel en goed genoeg voor een spel. Geeft een functie die 0 ≤ x < 1 teruggeeft.
export function toeval(seed) {
  return () => { seed = (seed + 0x6d2b79f5) | 0; let t = seed; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
// Een tekst als getal, om een seed van te maken (hash("woud") + ronde …).
export const hash = (s) => [...String(s)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 7);
// Een nieuwe seed (hier mag het echte toeval in: de seed zelf wordt bewaard).
export const nieuwSeed = () => (Math.random() * 2 ** 32) >>> 0;
// Een tweede, onafhankelijke stroom uit dezelfde seed (bijv. voor de AI, zodat zijn keuzes de
// worpen van het gevecht niet verschuiven).
export const afgeleid = (seed, n) => toeval((Math.imul(seed ^ 0x5bd1e995, 0x9e3779b1) + n) | 0);
