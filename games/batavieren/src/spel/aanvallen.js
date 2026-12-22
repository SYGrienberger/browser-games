// Hoe een aanval eruitziet. Alleen beeld: of hij raakt en hoe hard, beslist strijd.js.
//
//   SLAGEN      de bewegingen: sleutelhoudingen waartussen gemengd wordt
//   PER_WAPEN   welke beweging bij welke aanval hoort, per wapensoort (cat in WAPENS) of per wapen
//   aanvalVan   kiest de beweging en richt hem op de hoogte waar je op mikt
//
// Regels (scripts/check.js bewaakt ze): speren steken alleen, knotsen en bijlen slaan alleen, zwaarden
// kunnen allebei, en binnen een wapensoort ziet elke aanval er anders uit.
//
// Een houding is een (deel van een) pose uit POSES (figuur.js), plus:
//   draai  romp om zijn as (+ = uithalen)       wy    wapen opzij (graden)
//   hop    omhoog (meter)                       stap  naar voren, 1 = tot waar het wapen raakt
//   twee   linkerhand aan de steel (0..1)       greep waar op de steel (meter vanaf de rechterhand)
// Een sleutel is [tijd in s, houding, verloop]: "hard" versnelt tot de klap, "uit" remt af, anders vloeiend.
// raak: wanneer de klap valt (daar is ook een sleutel); stop: hoe lang alles dan even stilstaat.
import { POSES, blendPose } from "./figuur.js";

const laag = { Rl: [-58, 72], Ll: [22, 48] }, zak = { Rl: [-48, 66], Ll: [14, 52] };
const steel = { twee: 1, greep: 0.3 }, gevest = { twee: 1, greep: -0.1 };

export const SLAGEN = {
  // ---- speren
  prik: { soort: "steek", raak: 0.24, stop: 0.03, k: [
    [0.14, { R: [34, 14, -100, 0], draai: 14, stap: -0.2, w: 88 }],
    [0.24, { R: [-60, 8, -14, 0], draai: -16, lean: 7, stap: 1, w: 91 }, "hard"],
    [0.32, { R: [-54, 8, -22, 0], draai: -14, lean: 6, stap: 1, w: 91 }]] },
  stoot: { soort: "steek", raak: 0.4, stop: 0.06, k: [
    [0.27, { R: [30, 20, -108, 0], draai: 26, lean: -4, stap: -0.3, w: 89, Rl: [-8, 14], Ll: [12, 20] }, "uit"],
    [0.4, { R: [-68, 6, -8, 0], draai: -24, lean: 12, stap: 1, w: 88, Rl: [-38, 32], Ll: [28, 6] }, "hard"],
    [0.56, { R: [-64, 6, -14, 0], draai: -22, lean: 12, stap: 1, w: 88, Rl: [-38, 34], Ll: [28, 6] }]] },
  bovenhands: { soort: "steek", raak: 0.44, stop: 0.06, hoog: "hoofd", k: [
    [0.3, { R: [-55, 28, -128, 0], draai: 26, lean: -5, stap: -0.3, w: 84 }, "uit"],
    [0.44, { R: [-108, 8, -8, 0], draai: -24, lean: 7, stap: 1, w: 84, Rl: [-26, 18], Ll: [22, 6] }, "hard"],
    [0.6, { R: [-105, 8, -12, 0], draai: -22, lean: 7, stap: 1, w: 84, Rl: [-26, 18], Ll: [22, 6] }]] },
  lageSteek: { soort: "steek", raak: 0.46, stop: 0.06, hoog: "benen", k: [
    [0.32, { ...steel, R: [26, 18, -90, 0], draai: 26, lean: 8, stap: -0.3, w: 96, ...zak }, "uit"],
    [0.46, { ...steel, R: [-52, 8, -10, 0], draai: -18, lean: 22, stap: 1, w: 98, ...laag }, "hard"],
    [0.62, { ...steel, R: [-50, 8, -14, 0], draai: -18, lean: 22, stap: 1, w: 98, ...laag }]] },
  uitval: { soort: "steek", raak: 0.62, stop: 0.11, k: [
    [0.45, { ...steel, R: [30, 18, -95, 0], draai: 30, lean: -6, stap: -0.4, w: 88, Rl: [-4, 24], Ll: [14, 30] }, "uit"],
    [0.62, { ...steel, R: [-76, 6, -8, 0], draai: -26, lean: 20, stap: 1, w: 84, Rl: [-60, 56], Ll: [38, 4] }, "hard"],
    [0.84, { ...steel, R: [-72, 6, -12, 0], draai: -24, lean: 20, stap: 1, w: 84, Rl: [-60, 58], Ll: [38, 4] }]] },
  stormsteek: { soort: "steek", raak: 0.74, stop: 0.13, k: [
    [0.36, { ...steel, R: [24, 20, -80, 0], draai: 34, lean: 2, stap: -0.35, w: 86, ...zak }, "uit"],
    [0.6, { ...steel, R: [20, 16, -88, 0], draai: 24, lean: 14, stap: 0.55, hop: 0.16, w: 88, Rl: [-72, 74], Ll: [30, 40] }],
    [0.74, { ...steel, R: [-83, 4, -4, 0], draai: -34, lean: 27, stap: 1, w: 84, Rl: [-66, 58], Ll: [44, 2] }, "hard"],
    [1.0, { ...steel, R: [-79, 4, -8, 0], draai: -32, lean: 27, stap: 1, w: 84, Rl: [-66, 60], Ll: [44, 2] }]] },

  // ---- zwaarden en dolken
  korteSteek: { soort: "steek", raak: 0.26, stop: 0.04, k: [
    [0.15, { R: [40, 12, -98, 0], draai: 18, w: 90, stap: -0.2 }],
    [0.26, { R: [-58, 6, -10, 0], draai: -24, lean: 9, stap: 1, w: 90, L: [-20, 26, -70, 0], Rl: [-26, 18], Ll: [20, 6] }, "hard"],
    [0.36, { R: [-54, 6, -16, 0], draai: -22, lean: 9, stap: 1, w: 90, L: [-20, 26, -70, 0], Rl: [-26, 18], Ll: [20, 6] }]] },
  dwarsslag: { soort: "slag", raak: 0.44, stop: 0.07, k: [
    [0.3, { R: [-62, 62, -55, 0], w: 82, wy: 125, draai: 42, lean: -2, stap: -0.2 }, "uit"],
    [0.44, { R: [-72, 12, -14, 0], w: 90, draai: -6, lean: 8, stap: 1, Rl: [-26, 16], Ll: [22, 8] }, "hard"],
    [0.54, { R: [-66, -32, -42, 0], w: 93, wy: -115, draai: -44, lean: 9, stap: 1, Rl: [-26, 16], Ll: [22, 8] }, "uit"],
    [0.7, { R: [-62, -32, -48, 0], w: 95, wy: -122, draai: -46, lean: 8, stap: 1, Rl: [-26, 16], Ll: [22, 8] }]] },
  opwaarts: { soort: "slag", raak: 0.4, stop: 0.06, k: [
    [0.28, { R: [10, 22, -30, 0], w: 128, wy: 30, draai: 28, lean: 14, stap: -0.1, ...zak }, "uit"],
    [0.4, { R: [-60, 6, -18, 0], w: 88, draai: -8, lean: 6, stap: 1, Rl: [-26, 24], Ll: [20, 14] }, "hard"],
    [0.5, { R: [-150, 0, -18, 0], w: 0, wy: -15, draai: -26, lean: -9, stap: 1, hop: 0.03, Rl: [-14, 6], Ll: [16, 2] }, "uit"],
    [0.68, { R: [-152, 0, -20, 0], w: -6, wy: -15, draai: -26, lean: -8, stap: 1, Rl: [-14, 6], Ll: [16, 4] }]] },
  schuineHouw: { soort: "slag", raak: 0.6, stop: 0.11, k: [
    [0.42, { ...gevest, R: [-150, 26, -72, 0], w: -45, wy: 40, draai: 32, lean: -10, stap: -0.3, Rl: [-6, 16] }, "uit"],
    [0.6, { ...gevest, R: [-74, 4, -14, 0], w: 82, wy: 6, draai: -10, lean: 14, stap: 1, Rl: [-40, 34], Ll: [28, 8] }, "hard"],
    [0.7, { ...gevest, R: [-44, -16, -20, 0], w: 116, wy: -35, draai: -36, lean: 22, stap: 1, Rl: [-42, 40], Ll: [30, 10] }, "uit"],
    [0.9, { ...gevest, R: [-42, -16, -24, 0], w: 118, wy: -38, draai: -36, lean: 21, stap: 1, Rl: [-42, 40], Ll: [30, 10] }]] },
  onderhands: { soort: "steek", raak: 0.38, stop: 0.06, k: [
    [0.26, { R: [48, 16, -50, 0], w: 100, draai: 26, lean: 12, stap: -0.2, ...zak }, "uit"],
    [0.38, { R: [-44, 4, -52, 0], w: 66, draai: -22, lean: 4, stap: 1, hop: 0.02, Rl: [-24, 14], Ll: [22, 4] }, "hard"],
    [0.54, { R: [-46, 4, -54, 0], w: 64, draai: -22, lean: 3, stap: 1, Rl: [-24, 14], Ll: [22, 6] }]] },
  dolkstoot: { soort: "steek", raak: 0.58, stop: 0.1, k: [
    [0.42, { R: [-158, 14, -62, 0], w: 60, draai: 24, lean: -10, stap: -0.3, Rl: [-6, 16] }, "uit"],
    [0.58, { R: [-97, 4, -20, 0], w: 113, draai: -18, lean: 18, stap: 1, Rl: [-42, 38], Ll: [30, 6] }, "hard"],
    [0.78, { R: [-80, 4, -22, 0], w: 126, draai: -20, lean: 21, stap: 1, Rl: [-42, 40], Ll: [30, 8] }]] },

  // ---- bijlen
  hak: { soort: "slag", raak: 0.28, stop: 0.04, k: [
    [0.17, { R: [-96, 12, -88, 0], w: -8, draai: 12, lean: -3, stap: -0.2 }, "uit"],
    [0.28, { R: [-68, 6, -16, 0], w: 84, draai: -10, lean: 9, stap: 1, Rl: [-24, 16], Ll: [20, 6] }, "hard"],
    [0.4, { R: [-58, 4, -22, 0], w: 98, draai: -12, lean: 11, stap: 1, Rl: [-24, 18], Ll: [20, 6] }]] },
  bijlzwaai: { soort: "slag", raak: 0.48, stop: 0.08, k: [
    [0.34, { R: [-128, 48, -62, 0], w: -10, wy: 75, draai: 42, lean: -6, stap: -0.3, Rl: [-6, 14] }, "uit"],
    [0.48, { R: [-74, 10, -12, 0], w: 88, wy: 8, draai: -6, lean: 12, stap: 1, Rl: [-32, 24], Ll: [26, 8] }, "hard"],
    [0.6, { R: [-40, -26, -24, 0], w: 112, wy: -70, draai: -40, lean: 17, stap: 1, Rl: [-34, 28], Ll: [26, 10] }, "uit"],
    [0.76, { R: [-38, -26, -28, 0], w: 114, wy: -76, draai: -42, lean: 16, stap: 1, Rl: [-34, 28], Ll: [26, 10] }]] },
  klapVanBoven: { soort: "slag", raak: 0.7, stop: 0.13, k: [
    [0.46, { ...gevest, R: [-162, 8, -66, 0], w: -75, draai: 12, lean: -14, stap: -0.3, Rl: [-4, 20], Ll: [8, 24] }, "uit"],
    [0.58, { ...gevest, R: [-160, 8, -50, 0], w: -50, draai: 10, lean: -12, stap: 0.3, hop: 0.12, Rl: [-40, 60], Ll: [22, 40] }],
    [0.7, { ...gevest, R: [-81, 4, -12, 0], w: 86, draai: -8, lean: 20, stap: 1, Rl: [-48, 46], Ll: [32, 8] }, "hard"],
    [0.79, { ...gevest, R: [-52, 2, -12, 0], w: 110, draai: -10, lean: 28, stap: 1, Rl: [-52, 56], Ll: [32, 14] }, "uit"],
    [1.0, { ...gevest, R: [-52, 2, -14, 0], w: 110, draai: -10, lean: 27, stap: 1, Rl: [-52, 56], Ll: [32, 14] }]] },
  terugslag: { soort: "slag", raak: 0.62, stop: 0.12, k: [
    [0.44, { R: [-58, -38, -62, 0], w: 78, wy: -140, draai: -48, lean: 4, stap: -0.3, ...zak }, "uit"],
    [0.62, { R: [-76, 6, -8, 0], w: 88, draai: 6, lean: 10, stap: 1, Rl: [-38, 32], Ll: [28, 8] }, "hard"],
    [0.73, { R: [-74, 52, -12, 0], w: 86, wy: 95, draai: 38, lean: 4, stap: 1, Rl: [-36, 30], Ll: [28, 8] }, "uit"],
    [0.94, { R: [-70, 54, -16, 0], w: 86, wy: 100, draai: 40, lean: 3, stap: 1, Rl: [-36, 30], Ll: [28, 8] }]] },

  // ---- knotsen en hamers
  tik: { soort: "slag", raak: 0.28, stop: 0.04, k: [
    [0.17, { R: [-60, 44, -92, 0], w: 40, wy: 60, draai: 22, stap: -0.2 }, "uit"],
    [0.28, { R: [-66, 8, -24, 0], w: 84, wy: 4, draai: -10, lean: 6, stap: 1, Rl: [-22, 14], Ll: [18, 6] }, "hard"],
    [0.4, { R: [-62, -8, -40, 0], w: 80, wy: -34, draai: -20, lean: 6, stap: 1, Rl: [-22, 14], Ll: [18, 6] }, "uit"]] },
  zwaai: { soort: "slag", raak: 0.52, stop: 0.09, k: [
    [0.37, { R: [-36, 78, -34, 0], w: 88, wy: 150, draai: 54, lean: 2, stap: -0.3, Rl: [-2, 18], Ll: [6, 24] }, "uit"],
    [0.52, { R: [-70, 12, -8, 0], w: 92, wy: 4, draai: -8, lean: 13, stap: 1, Rl: [-36, 28], Ll: [28, 8] }, "hard"],
    [0.64, { R: [-78, -36, -46, 0], w: 78, wy: -125, draai: -54, lean: 12, stap: 1, Rl: [-36, 30], Ll: [28, 10] }, "uit"],
    [0.84, { R: [-76, -36, -52, 0], w: 76, wy: -132, draai: -56, lean: 11, stap: 1, Rl: [-36, 30], Ll: [28, 10] }]] },
  benenzwaai: { soort: "slag", raak: 0.54, stop: 0.09, hoog: "benen", k: [
    [0.38, { R: [-30, 60, -30, 0], w: 92, wy: 130, draai: 50, lean: 10, stap: -0.3, ...zak }, "uit"],
    [0.54, { R: [-42, 8, -10, 0], w: 116, wy: 4, draai: -8, lean: 26, stap: 1, Rl: [-58, 74], Ll: [20, 52] }, "hard"],
    [0.64, { R: [-40, -30, -24, 0], w: 108, wy: -110, draai: -50, lean: 24, stap: 1, Rl: [-58, 74], Ll: [20, 52] }, "uit"],
    [0.84, { R: [-38, -30, -28, 0], w: 104, wy: -118, draai: -52, lean: 22, stap: 1, Rl: [-56, 70], Ll: [20, 50] }]] },
  beuk: { soort: "slag", raak: 0.7, stop: 0.14, k: [
    [0.3, { ...gevest, R: [-60, 40, -100, 0], w: 0, wy: 50, draai: 34, lean: -2, stap: -0.2, ...zak }],
    [0.52, { ...gevest, R: [-168, 20, -40, 0], w: -60, wy: 25, draai: 26, lean: -16, stap: -0.3, Rl: [-10, 8], Ll: [12, 6] }, "uit"],
    [0.7, { ...gevest, R: [-83, 2, -10, 0], w: 87, draai: -14, lean: 24, stap: 1, Rl: [-46, 48], Ll: [30, 14] }, "hard"],
    [0.8, { ...gevest, R: [-44, -4, -12, 0], w: 112, wy: -8, draai: -18, lean: 30, stap: 1, Rl: [-50, 60], Ll: [30, 24] }, "uit"],
    [1.02, { ...gevest, R: [-44, -4, -14, 0], w: 112, wy: -8, draai: -18, lean: 29, stap: 1, Rl: [-50, 60], Ll: [30, 24] }]] },
  sprongklap: { soort: "slag", raak: 0.86, stop: 0.18, k: [
    [0.34, { ...gevest, R: [-20, 14, -70, 0], w: 40, draai: 16, lean: 18, stap: -0.4, Rl: [-62, 92], Ll: [-20, 84] }, "uit"],
    [0.64, { ...gevest, R: [-172, 6, -72, 0], w: -95, draai: 6, lean: -20, stap: 0.45, hop: 0.42, Rl: [-70, 96], Ll: [14, 80] }, "uit"],
    [0.86, { ...gevest, R: [-87, 2, -8, 0], w: 85, draai: -4, lean: 28, stap: 1, Rl: [-62, 74], Ll: [26, 40] }, "hard"],
    [0.94, { ...gevest, R: [-48, 0, -10, 0], w: 108, draai: -4, lean: 34, stap: 1, Rl: [-66, 86], Ll: [26, 54] }, "uit"],
    [1.22, { ...gevest, R: [-48, 0, -12, 0], w: 108, draai: -4, lean: 33, stap: 1, Rl: [-66, 86], Ll: [26, 54] }]] },

  // ---- vuisten (hand: "L" = de linkerhand raakt)
  linkse: { soort: "stoot", hand: "L", raak: 0.2, stop: 0.03, k: [
    [0.11, { L: [10, 14, -120, 0], R: [-40, 10, -110, 0], draai: -14, stap: -0.2, s: 60 }],
    [0.2, { L: [-86, 4, -4, 0], R: [-40, 10, -112, 0], draai: 24, lean: 7, stap: 1, s: 80, Rl: [6, 8], Ll: [-24, 18] }, "hard"],
    [0.28, { L: [-78, 4, -18, 0], R: [-40, 10, -112, 0], draai: 20, lean: 6, stap: 1, s: 80, Rl: [6, 8], Ll: [-24, 18] }]] },
  rechtse: { soort: "stoot", raak: 0.36, stop: 0.06, k: [
    [0.24, { R: [24, 22, -124, 0], L: [-48, 10, -104, 0], draai: 32, lean: -3, stap: -0.3 }, "uit"],
    [0.36, { R: [-88, 2, -2, 0], L: [-40, 12, -112, 0], draai: -30, lean: 11, stap: 1, Rl: [-34, 26], Ll: [26, 6] }, "hard"],
    [0.5, { R: [-82, 2, -10, 0], L: [-40, 12, -112, 0], draai: -28, lean: 10, stap: 1, Rl: [-34, 26], Ll: [26, 6] }]] },
  opstoot: { soort: "stoot", raak: 0.52, stop: 0.1, k: [
    [0.36, { R: [28, 14, -70, 0], L: [-44, 10, -108, 0], draai: 34, lean: 18, stap: -0.2, ...zak }, "uit"],
    [0.52, { R: [-70, 4, -62, 0], L: [-20, 18, -90, 0], draai: -24, lean: -2, stap: 1, hop: 0.05, Rl: [-26, 14], Ll: [20, 2] }, "hard"],
    [0.62, { R: [-118, 2, -50, 0], L: [-14, 20, -80, 0], draai: -32, lean: -10, stap: 1, hop: 0.1, Rl: [-18, 6], Ll: [16, 2] }, "uit"],
    [0.78, { R: [-114, 2, -54, 0], L: [-14, 20, -80, 0], draai: -30, lean: -8, stap: 1, Rl: [-18, 8], Ll: [16, 4] }]] },
  handpalm: { soort: "stoot", hand: "L", raak: 0.34, stop: 0.08, k: [
    [0.22, { L: [30, 10, -130, 0], R: [-10, 30, -90, 0], draai: -30, lean: -4, stap: -0.3, ...zak }, "uit"],
    [0.34, { L: [-88, 0, 0, -70], R: [30, 26, -60, 0], draai: 34, lean: 12, stap: 1, s: 90, Rl: [30, 6], Ll: [-44, 42] }, "hard"],
    [0.52, { L: [-86, 0, -4, -70], R: [30, 26, -60, 0], draai: 32, lean: 12, stap: 1, s: 90, Rl: [30, 6], Ll: [-44, 42] }]] },
  drukpunt: { soort: "stoot", hand: "L", raak: 0.3, stop: 0.12, k: [
    [0.2, { L: [-120, 20, -120, 0], R: [-10, 24, -80, 0], draai: -18, lean: -6, stap: -0.1 }, "uit"],
    [0.3, { L: [-98, -4, -8, 10], R: [-6, 26, -80, 0], draai: 22, lean: 5, stap: 1, s: 90 }, "hard"],
    [0.5, { L: [-98, -4, -8, 10], R: [-6, 26, -80, 0], draai: 22, lean: 5, stap: 1, s: 90 }]] },

  wervelschop: { soort: "trap", vast: true, raak: 0.4, stop: 0.08, k: [
    [0.26, { R: [-40, 40, -60, 0], L: [-40, 40, -60, 0], draai: 60, lean: 4, stap: -0.2, ...zak }, "uit"],
    [0.4, { ...POSES.schop, draai: -50, lean: -26, stap: 1, hop: 0.12, Rl: [-104, 6] }, "hard"],
    [0.56, { ...POSES.schop, draai: -80, lean: -20, stap: 1, hop: 0.04, Rl: [-84, 20] }, "uit"]] },

  // ---- monsters (modellen.js vertaalt de houding naar zijn eigen lijf)
  hap: { soort: "slag", raak: 0.42, stop: 0.05, vast: true, k: [
    [0.28, POSES.klap, "uit"], [0.42, { ...POSES.slag, stap: 1 }, "hard"], [0.54, { ...POSES.slag, stap: 1 }]] },
};

// Per aanval: een beweging, of per zone een andere (rest = de overige zones), of een rij: de zoveelste klap
// van een vaardigheid. Een vaardigheid zonder regel valt terug op zijn anim (snel, normaal, zwaar).
export const PER_WAPEN = {
  speer: { snel: "prik", normaal: { hoofd: "bovenhands", benen: "lageSteek", rest: "stoot" }, zwaar: "uitval", doorsteek: "stormsteek" },
  zwaard: { snel: "korteSteek", normaal: "dwarsslag", zwaar: "schuineHouw", flits: ["korteSteek", "opwaarts"] },
  pugio: { snel: "korteSteek", normaal: "onderhands", zwaar: "dolkstoot", flits: ["onderhands", "korteSteek"] },
  bijl: { snel: "hak", normaal: "bijlzwaai", zwaar: "klapVanBoven", splijt: "terugslag" },
  knots: { snel: "tik", normaal: { benen: "benenzwaai", rest: "zwaai" }, zwaar: "beuk", verpletter: "sprongklap" },
  vuist: { snel: "linkse", normaal: "rechtse", zwaar: "opstoot" },
  klauw: { snel: "hap", normaal: "hap", zwaar: "hap" },
};
// Vaardigheden die met het lijf gaan, welk wapen je ook draagt.
const LIJF = { handpalm: "handpalm", drukpunt: "drukpunt", wervelschop: "wervelschop", vuistenregen: ["linkse", "rechtse", "opstoot"] };

// Hoger of lager mikken: dit komt bij de houding op (de uithaal krijgt er een deel van).
const HOOGTE = {
  steek: { hoofd: { R: -34, w: -5, lean: -3 }, armen: { R: -12, w: -2 }, romp: {}, benen: { R: 14, w: 12, lean: 10, zak: 1 } },
  slag: { hoofd: { R: -30, w: -14, lean: -4 }, armen: { R: -10, w: -4 }, romp: {}, benen: { R: 18, w: 14, lean: 10, zak: 1 } },
  stoot: { hoofd: { R: -20, lean: -2 }, armen: { R: -6 }, romp: { R: 4 }, benen: { R: 26, lean: 16, zak: 1 } },
};
function richt(S, zone) {
  const H = HOOGTE[S.soort]?.[zone];
  if (S.hoog || S.vast || !H) return S.k;                // deze beweging heeft al zijn eigen hoogte
  const arm = S.hand ?? "R";
  return S.k.map(([t, h, v], i) => {
    const deel = t < S.raak ? 0.35 : 1, p = { ...h };
    p[arm] = [h[arm][0] + (H.R ?? 0) * deel, ...h[arm].slice(1)];
    p.w = (h.w ?? POSES.staan.w) + (H.w ?? 0) * deel; p.lean = (h.lean ?? POSES.staan.lean) + (H.lean ?? 0) * deel;
    if (H.zak) for (const [b, dij, knie] of [["Rl", -24, 44], ["Ll", 2, 42]]) { const [a, c] = h[b] ?? POSES.staan[b]; p[b] = [Math.max(-72, a + dij * deel), Math.min(96, c + knie * deel)]; }
    return [t, p, v];
  });
}

// w: { cat, wapen (id) }; soort: snel | normaal | zwaar; vaardigheid: id of null; keer: de hoeveelste klap
// daarvan; schild: dan blijft de linkerhand aan het schild.
export function aanvalVan({ cat, wapen, soort = "normaal", vaardigheid = null, zone = "romp", keer = 0, schild = false }) {
  const T = PER_WAPEN[wapen] ?? PER_WAPEN[cat] ?? PER_WAPEN.vuist;
  let id = LIJF[vaardigheid] ?? T[vaardigheid] ?? T[soort] ?? T.normaal;
  if (Array.isArray(id)) id = id[keer % id.length];
  if (typeof id === "object") id = id[zone] ?? id.rest;
  const S = SLAGEN[id];
  const k = richt(S, zone).map(([t, h, v]) => [t, { ...POSES.staan, ...h, ...(schild ? { twee: 0 } : null) }, v]);
  return { ...S, id, k, duur: k.at(-1)[0] + S.stop };
}

const VERLOOP = { hard: (t) => t * t * t, uit: (t) => 1 - (1 - t) ** 3, zacht: (t) => t * t * (3 - 2 * t) };
// De houding op tijd t (s), beginnend vanuit de houding van.
export function houdingOp(a, t, van) {
  if (t > a.raak) t = Math.max(a.raak, t - a.stop);
  let t0 = 0;
  for (const [tijd, naar, verloop] of a.k) {
    if (t <= tijd) return blendPose(van, naar, VERLOOP[verloop ?? "zacht"](Math.max(0, (t - t0) / (tijd - t0))));
    t0 = tijd; van = naar;
  }
  return van;
}
