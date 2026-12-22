// Pantser: waar een klap valt, wat elk stuk dekt en hoeveel het tegenhoudt.
import { SOORTEN } from "./wapens.js";

// Pantser en kleding (look-id). Een treffer valt op een zone (ZONES: hoe vaak), en een stuk
// dekt een deel van een of meer zones (dekt). Zelfde model als src/spel/balans.js:
//   weer   per schadesoort (SOORTEN) welk deel van de klap het tegenhoudt (max MAX_WEER); de
//          doorslag van het wapen (W.door) telt daar niet van mee
//   houdt  stevigheid: elke treffer haalt er ruwe schade × W.breek af; op 0 ligt het stuk eraf,
//          tot het eind van het gevecht. Na het gevecht is het weer heel.
// Metaal houdt zwaarden goed tegen, maar een knots (stomp, hoge breek) gaat erdoor en slaat het
// snel kapot; gewatteerd vangt stomp op. vast: kleding, beschermt een beetje en slijt niet.
// ZONES: waar een klap valt. Je kiest zelf waar je op mikt (actie.zone); zonder keuze valt hij
// willekeurig (kans). mik: + trefkans, maal: × schade. Elke plek doet ook iets eigens bij een echte
// treffer (niet geschampt of geblokt), zodat mikken een keuze is en geen rekensom:
//   hoofd  verdoof: + kans op verdoven (lastig te raken, doet pijn)
//   romp   makkelijk te raken, gewone schade
//   armen  zwak: zijn volgende aanval doet × ZWAK schade (tegen wie hard slaat)
//   benen  mank: tot na zijn volgende beurt rent hij niet en raak je hem makkelijker (+ MANK)
// Een groot monster (grootte > 1) merkt niets van die effecten.
export const ZONES = {
  hoofd: { naam: "Hoofd", kans: 0.18, mik: -0.12, maal: 1.35, verdoof: 0.08, effect: "kan verdoven" },
  romp: { naam: "Romp", kans: 0.46, mik: 0.05, maal: 1, effect: "makkelijk raak" },
  armen: { naam: "Armen", kans: 0.18, mik: 0, maal: 0.85, zwak: true, effect: "zijn klap wordt zwakker" },
  benen: { naam: "Benen", kans: 0.18, mik: 0, maal: 0.9, mank: true, effect: "hij kan niet rennen" },
};
export const ZWAK = 0.8, MANK = 0.05;
export const MAX_WEER = 0.75;
export const PANTSER = {
  // borst (slot pantser)
  leer: { naam: "Leren borststuk", plek: "pantser", dekt: { romp: 0.85 }, weer: { snij: 0.45, stomp: 0.2, doorboor: 0.35, vuur: 0.1 }, houdt: 34 },
  wambuis: { naam: "Gewatteerd wambuis", plek: "pantser", dekt: { romp: 0.95, armen: 0.4 }, weer: { snij: 0.25, stomp: 0.55, doorboor: 0.25, vuur: 0.15 }, houdt: 44 },
  malien: { naam: "Maliënkolder", plek: "pantser", dekt: { romp: 0.95, armen: 0.4, benen: 0.15 }, weer: { snij: 0.6, stomp: 0.15, doorboor: 0.4 }, houdt: 46 },
  schubben: { naam: "Schubbenpantser", plek: "pantser", dekt: { romp: 0.95, armen: 0.25 }, weer: { snij: 0.6, stomp: 0.2, doorboor: 0.55 }, houdt: 50 },
  lorica: { naam: "Lorica", plek: "pantser", dekt: { romp: 1, armen: 0.35 }, weer: { snij: 0.7, stomp: 0.25, doorboor: 0.6 }, houdt: 56 },
  // hoofd
  kap: { naam: "Leren kap", plek: "helm", dekt: { hoofd: 0.75 }, weer: { snij: 0.35, stomp: 0.15, doorboor: 0.25, vuur: 0.05 }, houdt: 16 },
  wolf: { naam: "Wolfskop", plek: "helm", dekt: { hoofd: 0.8 }, weer: { snij: 0.35, stomp: 0.25, doorboor: 0.25, vuur: 0.1 }, houdt: 18 },
  brons: { naam: "Bronzen helm", plek: "helm", dekt: { hoofd: 0.8 }, weer: { snij: 0.5, stomp: 0.2, doorboor: 0.45 }, houdt: 24 },
  galea: { naam: "Galea", plek: "helm", dekt: { hoofd: 0.9 }, weer: { snij: 0.6, stomp: 0.25, doorboor: 0.55 }, houdt: 30 },
  // armen en benen
  armstukken: { naam: "Leren armstukken", plek: "armen", dekt: { armen: 0.6 }, weer: { snij: 0.4, stomp: 0.15, doorboor: 0.3 }, houdt: 14 },
  manica: { naam: "Manica", plek: "armen", dekt: { armen: 0.8 }, weer: { snij: 0.55, stomp: 0.2, doorboor: 0.45 }, houdt: 24 },
  beenkappen: { naam: "Leren beenkappen", plek: "benen", dekt: { benen: 0.55 }, weer: { snij: 0.4, stomp: 0.15, doorboor: 0.3 }, houdt: 14 },
  ocreae: { naam: "Ocreae", plek: "benen", dekt: { benen: 0.7 }, weer: { snij: 0.55, stomp: 0.25, doorboor: 0.5 }, houdt: 26 },
  // kleding: beschermt een beetje, slijt niet
  tuniek: { naam: "Tuniek", plek: "boven", vast: true, dekt: { romp: 0.8, armen: 0.3 }, weer: { snij: 0.05, stomp: 0.05, doorboor: 0.03 } },
  mouwloos: { naam: "Mouwloze tuniek", plek: "boven", vast: true, dekt: { romp: 0.8 }, weer: { snij: 0.05, stomp: 0.05, doorboor: 0.03 } },
  lang: { naam: "Tuniek met lange mouwen", plek: "boven", vast: true, dekt: { romp: 0.8, armen: 0.9 }, weer: { snij: 0.08, stomp: 0.07, doorboor: 0.06 } },
  ruit: { naam: "Ruitbroek", plek: "onder", vast: true, dekt: { benen: 0.8 }, weer: { snij: 0.05, stomp: 0.05, doorboor: 0.03 } },
  broek: { naam: "Effen broek", plek: "onder", vast: true, dekt: { benen: 0.8 }, weer: { snij: 0.05, stomp: 0.05, doorboor: 0.03 } },
  rok: { naam: "Leren rok", plek: "onder", vast: true, dekt: { benen: 0.45 }, weer: { snij: 0.15, stomp: 0.06, doorboor: 0.1 } },
  laarzen: { naam: "Laarzen", plek: "schoenen", vast: true, dekt: { benen: 0.3 }, weer: { snij: 0.1, stomp: 0.06, doorboor: 0.08 } },
  windsels: { naam: "Beenwindsels", plek: "schoenen", vast: true, dekt: { benen: 0.35 }, weer: { snij: 0.06, stomp: 0.08, doorboor: 0.05 } },
  mantel: { naam: "Wollen mantel", plek: "mantel", vast: true, dekt: { romp: 0.4, armen: 0.2 }, weer: { snij: 0.08, stomp: 0.08, doorboor: 0.05, vuur: 0.1 } },
  vel: { naam: "Berenvel", plek: "mantel", vast: true, dekt: { romp: 0.55, armen: 0.3 }, weer: { snij: 0.15, stomp: 0.2, doorboor: 0.15, vuur: 0.2 } },
};
// Een stuk pantser voor in een gevecht (over: hoeveel stevigheid er nog is).
// P: de waarden van het stuk (standaard uit PANTSER; een exemplaar kan ze aanpassen, zie inventaris.js),
// ref: welk exemplaar het is (voor de look). Kleding (vast) slijt niet: over is dan null.
export const stuk = (id, P = PANTSER[id], ref = null) => ({ ...P, id, ref, weer: { ...P.weer }, houdt: P.vast ? null : P.houdt, over: P.vast ? null : P.houdt });
// Doet een stuk nog mee? (kleding altijd; pantser tot het eraf geslagen is)
export const heel = (st) => !!st.vast || st.over > 0;
// Welk deel van een klap met dit wapen een stuk tegenhoudt: per schadesoort deel × bescherming, min de doorslag.
export const tegenhoudt = (st, W) => Math.min(MAX_WEER, Object.entries(W.delen).reduce((t, [soort, deel]) => t + deel * Math.min(MAX_WEER, st.weer[soort] ?? 0), 0) * (1 - W.door));
export const vangtOp = tegenhoudt;
// Een zuivere klap van één soort (om bescherming te laten zien).
const zuiver = (soort) => ({ delen: { [soort]: 1 }, door: 0 });
// Welk stuk vangt een klap op deze zone op? Het sterkste stuk eerst; dekt het de plek niet, dan het volgende.
export function raaktStuk(stukken, zone, W, R) {
  return stukken.filter((p) => heel(p) && p.dekt[zone]).sort((a, b) => vangtOp(b, W) - vangtOp(a, W)).find((p) => R() < p.dekt[zone]);
}
export function kiesZone(R) { let r = R(); for (const [z, Z] of Object.entries(ZONES)) if ((r -= Z.kans) < 0) return z; return "romp"; }
// Hoeveel het pantser per zone gemiddeld tegenhoudt van een klap met wapen W, in procenten (de mikrij
// laat het zien: zo zie je waar een gat zit).
export function dekkingTegen(stukken, W) {
  const uit = {};
  for (const zone of Object.keys(ZONES)) {
    let over = 1, v = 0;
    for (const p of stukken.filter((p) => heel(p) && p.dekt[zone]).sort((a, b) => vangtOp(b, W) - vangtOp(a, W))) { v += over * p.dekt[zone] * vangtOp(p, W); over *= 1 - p.dekt[zone]; }
    uit[zone] = Math.round(v * 100);
  }
  return uit;
}
// Verwachte bescherming per zone tegen een klap van elke schadesoort, in procenten (om te laten zien).
export function beschermingPerZone(stukken) {
  const per = Object.fromEntries(Object.keys(SOORTEN).map((k) => [k, dekkingTegen(stukken, zuiver(k))]));
  const uit = {};
  for (const zone of Object.keys(ZONES)) uit[zone] = Object.fromEntries(Object.keys(SOORTEN).map((k) => [k, per[k][zone]]));
  return uit;
}
// Gemiddeld over het hele lichaam, in procenten: per schadesoort ({ snij, doorboor, stomp }).
export function bescherming(stukken) {
  const z = beschermingPerZone(stukken), r = (k) => Math.round(Object.entries(ZONES).reduce((t, [id, Z]) => t + Z.kans * z[id][k], 0));
  return Object.fromEntries(Object.keys(SOORTEN).map((k) => [k, r(k)]));
}
