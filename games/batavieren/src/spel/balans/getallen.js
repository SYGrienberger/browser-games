// De getallen van het balansmodel (uitleg en formules: ../balans.js).
export const GROEI = 1.12;                 // per tier: schade en stevigheid
export const MAX_BESCHERMING = 0.75;
export const BESCHERMING_PER_TIER = 0.015; // procentpunt per tier
export const BLOK_PER_TIER = 0.02, MAX_BLOK = 0.85;
// Het leven dat pantser uit gebied T geeft; deel: welk stuk (een borststuk is 1).
export const pantserLeven = (T, deel = 1) => Math.round(11 * 1.25 ** (T - 3) * deel);
export const tierMaal = (T) => GROEI ** (T - 1);

export const GEBIEDEN = ["Woud", "Noviomagus", "Castellum", "De Venen", "Brandend dorp", "De Kust", "Het Hoogland", "Over de Rijn", "Colonia", "Vetera"];
export const levelVoorGebied = (T) => Math.max(1, 10 * T - 5);

export const AANVAL = {
  snel: { kans: 0.85, maal: 0.6, kost: 8 },
  normaal: { kans: 0.7, maal: 1, kost: 14 },
  zwaar: { kans: 0.5, maal: 1.7, kost: 24 },
};
export const ZONE = {
  hoofd: { kans: 0.18, mik: -0.12, maal: 1.35, stuk: "helm" },
  romp: { kans: 0.46, mik: 0.05, maal: 1, stuk: "borst" },
  armen: { kans: 0.18, mik: 0, maal: 0.85, stuk: "armen" },
  benen: { kans: 0.18, mik: 0, maal: 0.9, stuk: "benen" },
};
export const GRAAD = { schampt: { deel: 0.25, maal: 0.5, slijt: 0.5, pantser: 1 }, voltreffer: { deel: 0.2, maal: 1.3, slijt: 1.25, pantser: 0.5 } };
export const KRIT = 1.6;
export const RITME = { woede: 0.08, woedeKrit: 0.05, maxWoede: 3, wissel: 0.05, combo: 3, saai: 3, voorspelbaar: 0.08, maxVoorspelbaar: 0.24, open: 0.15, openMaal: 1.25, verdedigt: 0.15 };
export const RUST = 0.4, ADEM = 0.15;      // deel van je uithouding terug bij rusten / verdedigen zonder geraakt te worden
export const PUBLIEK = { max: 0.3, raak: 0.05, combo: 0.12, saai: -0.04, rust: -0.08 };
export const AFSTAND = { start: 4, ren: 3, renKost: 12, dichtbij: -0.15 };
