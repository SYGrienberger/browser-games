// Afstandswapens: je tweede wapen. Je draagt het naast je gewone wapen (slot "afstand") en gebruikt ze in één
// gevecht allebei: schieten als de ander nog ver weg is, slaan als hij voor je staat.
//
// Wat het in toom houdt: je hebt per gevecht maar zoveel schoten bij je (munitie), een schot doet minder dan een
// klap, en met iemand op je huid mik je slecht (dicht). Een kruisboog moet je na elk schot spannen (herladen).
//
// AFSTANDSWAPENS: per model (spel/figuur/afstand/) de waarden van gebied 1; data/items/afstand.js laat ze per
// gebied meegroeien, net zo hard als gewone wapens. De velden zijn die van WAPENS, plus:
//   munitie   zoveel schoten per gevecht      herladen  zoveel beurten wachten na een schot
//   kans      trefkans erbij                  pijl      wat er vliegt: [één, meer]
// cat: hoe je ermee schiet (de beweging: spel/aanvallen/schieten.js).
export const SCHIET = {
  kans: 0.72, kost: 9,
  dicht: -0.2,       // de ander staat naast je
  ver: -0.03,        // per vak verder dan 2
  kracht: 0.6,       // jouw kracht telt voor dit deel mee (vergeleken met een klap)
};
const prik = { doorboor: 1 }, stomp = { stomp: 1 };
const boog = { cat: "boog", soort: "steek", bereik: 6, delen: prik, door: 0.1, breek: 0.5, schild: 0, krit: 0.1, verdoof: 0, munitie: 10, herladen: 0, kans: 0, pijl: ["pijl", "pijlen"] };
const werp = { cat: "werp", soort: "steek", bereik: 4, delen: prik, door: 0.2, breek: 1, schild: 0.2, krit: 0.06, verdoof: 0.02, munitie: 5, herladen: 0, kans: 0 };
export const AFSTANDSWAPENS = {
  boog: { ...boog, naam: "Boog", schade: [4, 6] },
  hoornboog: { ...boog, naam: "Hoornboog", schade: [4, 6] },
  kruisboog: { ...boog, cat: "kruisboog", naam: "Kruisboog", schade: [7, 10], bereik: 7, door: 0.25, breek: 0.7, schild: 0.15, krit: 0.06, munitie: 6, herladen: 1, pijl: ["bout", "bouten"] },
  slinger: { ...boog, cat: "slinger", soort: "slag", naam: "Slinger", schade: [4, 7], bereik: 5, delen: stomp, breek: 0.8, schild: 0.1, krit: 0.05, verdoof: 0.07, munitie: 8, pijl: ["steen", "stenen"] },
  stokslinger: { ...boog, cat: "stokslinger", soort: "slag", naam: "Stokslinger", schade: [4, 9], bereik: 6, delen: stomp, breek: 1.2, schild: 0.2, krit: 0.04, verdoof: 0.08, munitie: 6, kans: -0.06, pijl: ["kei", "keien"] },
  plumbata: { ...werp, naam: "Plumbata", schade: [5, 9], pijl: ["werppijl", "werppijlen"] },
  werpspies: { ...werp, naam: "Werpspies", schade: [5, 9], pijl: ["spies", "spiesen"] },
  harpoen: { ...werp, naam: "Harpoen", schade: [6, 10], munitie: 4, pijl: ["harpoen", "harpoenen"] },
  werpsteen: { ...werp, soort: "slag", naam: "Werpsteen", schade: [5, 9], delen: stomp, door: 0.1, verdoof: 0.08, pijl: ["steen", "stenen"] },
  brandpot: { ...werp, soort: "slag", naam: "Brandpot", schade: [5, 9], delen: { vuur: 0.7, stomp: 0.3 }, door: 0, breek: 1.2, pijl: ["pot", "potten"] },
};
// De waarden van een model, groei × zo sterk (per gebied).
export const schietWaarden = (id, groei = 1, extra = {}) => {
  const W = AFSTANDSWAPENS[id]; if (!W) return null;
  return { ...W, schade: W.schade.map((v) => Math.round(v * groei)), delen: { ...W.delen }, ...extra };
};
// "7 pijlen", "1 pijl"
export const munitieTekst = (W, n = W.munitie) => `${n} ${W.pijl[n === 1 ? 0 : 1]}`;
