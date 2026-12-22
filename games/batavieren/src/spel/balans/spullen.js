// Wapens, pantser en schilden van het balansmodel, per variant en tier.
import { tierMaal, MAX_BESCHERMING, BESCHERMING_PER_TIER, MAX_BLOK, BLOK_PER_TIER, GRAAD } from "./getallen.js";

// Schadesoorten van een wapen (samen 1): snij, prik, stomp.
// door: doorslag (deel van de bescherming dat niet telt), breek: × ruwe schade op de stevigheid,
// krit, verdoof: kansen; kans: + trefkans; gewicht: + kosten in uithouding; tweehandig: geen schild.
export const WAPEN = {
  speer: { naam: "Speer", basis: 7.9, bereik: 2, delen: { prik: 1 },
    v: { A: { maal: 1, door: 0.1, krit: 0.04, breek: 0.8 }, B: { maal: 1.1, door: 0.05, krit: 0.03, breek: 1, kans: -0.03, gewicht: 0.1 }, C: { maal: 0.95, door: 0.3, krit: 0.05, breek: 0.8 } } },
  zwaard: { naam: "Zwaard", basis: 8, bereik: 1, delen: { snij: 1 },
    v: { A: { maal: 1, door: 0.1, krit: 0.08, breek: 0.6 }, B: { maal: 1.05, door: 0.05, krit: 0.06, breek: 0.7, gewicht: 0.1 }, C: { maal: 0.95, door: 0.2, krit: 0.15, breek: 0.5, delen: { snij: 0.5, prik: 0.5 } } } },
  knots: { naam: "Knots en hamer", basis: 8.4, bereik: 1, delen: { stomp: 1 }, kans: -0.08, gewicht: 0.25,
    v: { A: { maal: 1, door: 0.15, krit: 0.04, breek: 1.8, verdoof: 0.1 }, B: { maal: 1.08, door: 0.1, krit: 0.03, breek: 2, verdoof: 0.14, tweehandig: true, gewicht: 0.15 }, C: { maal: 0.95, door: 0.3, krit: 0.04, breek: 2.2, verdoof: 0.1 } } },
  bijl: { naam: "Bijl", basis: 8, bereik: 1, delen: { snij: 0.6, stomp: 0.4 }, kans: -0.04, gewicht: 0.12,
    v: { A: { maal: 1, door: 0.15, krit: 0.06, breek: 1.2 }, B: { maal: 1.15, door: 0.15, krit: 0.06, breek: 1.4, kans: -0.05, tweehandig: true, gewicht: 0.15 }, C: { maal: 0.9, door: 0.15, krit: 0.1, breek: 1.1, kans: 0.05 } } },
  afstand: { naam: "Afstand", afstand: true,
    v: { A: { naam: "boog", basis: 10, bereik: 5, delen: { prik: 1 }, maal: 1, door: 0.1, krit: 0.08, breek: 0.5, tweehandig: true },
         B: { naam: "kruisboog", basis: 13.5, bereik: 6, delen: { prik: 1 }, maal: 1, door: 0.35, krit: 0.06, breek: 0.7, herladen: 1, tweehandig: true },
         C: { naam: "slinger", basis: 8.75, bereik: 4, delen: { stomp: 1 }, maal: 1, door: 0.1, krit: 0.04, breek: 0.8, verdoof: 0.08 } } },
};
// Pantser per plek, variant A gebalanceerd, B zwaar, C gewatteerd. Bescherming op tier 1 per soort, S = stevigheid op tier 1.
export const PANTSER = {
  helm: { A: { b: { snij: 0.4, prik: 0.3, stomp: 0.2 }, S: 32 }, B: { b: { snij: 0.5, prik: 0.4, stomp: 0.3 }, S: 42, gewicht: 0.02 }, C: { b: { snij: 0.25, prik: 0.2, stomp: 0.4 }, S: 28 } },
  borst: { A: { b: { snij: 0.5, prik: 0.4, stomp: 0.25 }, S: 56 }, B: { b: { snij: 0.6, prik: 0.45, stomp: 0.3 }, S: 90, gewicht: 0.04 }, C: { b: { snij: 0.3, prik: 0.3, stomp: 0.5 }, S: 54 } },
  armen: { A: { b: { snij: 0.45, prik: 0.35, stomp: 0.2 }, S: 24 }, B: { b: { snij: 0.6, prik: 0.45, stomp: 0.3 }, S: 36, gewicht: 0.02 }, C: { b: { snij: 0.3, prik: 0.3, stomp: 0.45 }, S: 24 } },
  benen: { A: { b: { snij: 0.45, prik: 0.35, stomp: 0.2 }, S: 32 }, B: { b: { snij: 0.6, prik: 0.45, stomp: 0.3 }, S: 48, gewicht: 0.02 }, C: { b: { snij: 0.3, prik: 0.3, stomp: 0.45 }, S: 32 } },
};
export const SCHILD = { A: { blok: 0.55, S: 20 }, B: { blok: 0.7, S: 30, gewicht: 0.04 }, C: { blok: 0.4, S: 14, kans: 0.05 } };
export const PLEKKEN = ["helm", "borst", "armen", "benen"];

// ── formules ─────────────────────────────────────────────────────────────────────────────────

export function wapenVan(cat, v = "A", T = 1, { zeldzaam = 1, smid = 0 } = {}) {
  const C = WAPEN[cat], V = C.v[v];
  const basis = V.basis ?? C.basis;
  return { cat, v, T, naam: V.naam ?? C.naam, bereik: V.bereik ?? C.bereik, delen: V.delen ?? C.delen, afstand: !!C.afstand,
    schade: basis * V.maal * tierMaal(T) * zeldzaam * (1 + 0.08 * smid),
    door: V.door ?? 0, krit: V.krit ?? 0, breek: V.breek ?? 1, verdoof: V.verdoof ?? 0, kans: (C.kans ?? 0) + (V.kans ?? 0),
    gewicht: (C.gewicht ?? 0) + (V.gewicht ?? 0), tweehandig: !!V.tweehandig, herladen: V.herladen ?? 0 };
}
export function pantserVan(plek, v, T = 1, { zeldzaam = 1, dracht = 1 } = {}) {
  const P = PANTSER[plek][v];
  return { plek, v, T, b: Object.fromEntries(Object.entries(P.b).map(([s, x]) => [s, Math.min(MAX_BESCHERMING, x + BESCHERMING_PER_TIER * (T - 1))])),
    S: P.S * tierMaal(T) * zeldzaam * (1 + 0.01 * (dracht - 1)), kans: P.kans ?? 0, gewicht: P.gewicht ?? 0 };
}
export function schildVan(v, T = 1, { zeldzaam = 1, dracht = 1 } = {}) {
  const P = SCHILD[v];
  return { v, T, blok: Math.min(MAX_BLOK, P.blok + BLOK_PER_TIER * (T - 1)), S: P.S * tierMaal(T) * zeldzaam * (1 + 0.01 * (dracht - 1)), kans: P.kans ?? 0, gewicht: P.gewicht ?? 0 };
}
// Welk deel van een klap een stuk tegenhoudt (per schadesoort het deel van de klap × de bescherming).
export const tegen = (stuk, W, graad = "raak") => (stuk ? Object.entries(W.delen).reduce((t, [s, d]) => t + d * (stuk.b[s] ?? 0), 0) * (1 - W.door) * (graad === "voltreffer" ? GRAAD.voltreffer.pantser : 1) : 0);

// Een standaardset: alle vier plekken in dezelfde variant, plus een schild van die variant.
export const set = (v, schild = true) => ({ pantser: Object.fromEntries(PLEKKEN.map((p) => [p, v])), schild: schild ? v : null });
