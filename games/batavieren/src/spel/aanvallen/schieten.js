// Bewegingen van de afstandswapens (figuur/afstand.js). Sleutels en houdingen zoals in ../aanvallen.js, plus wat
// metAfstand (figuur/houding.js) leest: v, vy, vz, kv, steun, pees, trek, los en zwenk. Nog bij elke beweging:
//   momenten  laad: het projectiel ligt erop; los: weg is hij; opnieuw: vanaf hier spannen voor de volgende keer
//             (alleen als hij nog munitie heeft)
//   zwiep     [tijden] waarop je hem door de lucht hoort gaan
//   blijft    het wapen blijft in de hand voor een volgend schot (wat je gooit, ben je kwijt)
// Welke beweging bij welk wapen hoort: SCHOT, per cat (AFSTANDSWAPENS in regels/schieten.js) of per wapen.
import { POSES } from "../figuur/houding.js";

const wijd = { Rl: [14, 10], Ll: [-22, 14] }, door = { Rl: [22, 18], Ll: [-34, 28] };
const vast = { steun: 1, pees: 1, zwenk: 58 };

export const SCHIETEN = {
  // pijl uit de koker, op de pees, spannen tot aan de kin, stil … en los; de pees trilt na
  boogschot: { momenten: { laad: 0.42, los: 1.12 }, zwiep: [], blijft: true, k: [
    [0.22, { L: [-42, 8, -34, 0], R: [-158, 26, -128, 0], v: 24, vz: -14, draai: 12, lean: 0, ...wijd }, "uit"],
    [0.44, { L: [-66, 14, -14, 0], R: [-60, 20, -90, 0], ...vast, trek: 0, v: 26, vz: -10, draai: 22, lean: 5, ...wijd }],
    [0.56, { L: [-70, 8, -12, 0], R: [-60, 20, -90, 0], ...vast, trek: 0.06, v: 16, vz: -6, draai: 26, lean: 3, ...wijd }],
    [0.92, { L: [-90, -6, -3, 0], R: [-70, 30, -120, 0], ...vast, trek: 0.76, v: -4, draai: 52, lean: -4, ...door }, "uit"],
    [1.12, { L: [-90, -6, -3, 0], R: [-70, 30, -120, 0], ...vast, trek: 0.8, v: -3, draai: 54, lean: -5, ...door }],
    [1.15, { L: [-92, -6, -2, 0], R: [-74, 52, -118, 0], steun: 0, trek: -0.14, v: -7, draai: 56, lean: -6, ...door }, "hard"],
    [1.2, { L: [-91, -6, -2, 0], R: [-72, 62, -104, 0], trek: 0.09, v: -5, draai: 56, lean: -6, ...door }],
    [1.26, { L: [-90, -6, -3, 0], R: [-70, 64, -96, 0], trek: -0.05, v: -2, draai: 55, lean: -5, ...door }],
    [1.34, { L: [-88, -6, -4, 0], R: [-66, 60, -92, 0], trek: 0, v: 0, draai: 52, lean: -4, ...door }],
    [1.6, { L: [-56, 4, -24, 0], R: [-30, 18, -60, 0], trek: 0, v: 18, vz: -8, draai: 20, lean: 2, ...wijd }]] },
  // kolf aan de schouder, richten, terugslag; daarna voet in de beugel en met de hele rug de pees terugtrekken
  boutschot: { momenten: { laad: 0, los: 0.72, opnieuw: 1.0, geladen: 1.8 }, zwiep: [], blijft: true, k: [
    [0.2, { R: [-34, 14, -92, 0], steun: 1, v: 30, draai: 8, lean: 2, ...wijd }],
    [0.46, { R: [-66, 22, -112, 0], steun: 1, v: -1, draai: 26, lean: 5, ...door }, "uit"],
    [0.72, { R: [-68, 22, -112, 0], steun: 1, v: 0, draai: 28, lean: 6, ...door }],
    [0.77, { R: [-60, 26, -124, 0], steun: 1, v: -13, trek: 1, draai: 36, lean: -7, ...door }, "hard"],
    [1.0, { R: [-64, 22, -114, 0], steun: 1, v: 0, trek: 1, draai: 28, lean: 3, ...door }],
    [1.24, { R: [-46, 12, -26, 0], steun: 1, pees: 1, v: 84, trek: 1, draai: 0, lean: 40, Rl: [-46, 62], Ll: [6, 44] }],
    [1.58, { R: [-42, 16, -52, 0], steun: 1, pees: 1, v: 86, trek: 0, draai: 0, lean: 16, Rl: [-36, 40], Ll: [6, 26] }, "uit"],
    [1.8, { R: [-32, 14, -70, 0], steun: 1, v: 46, trek: 0, draai: 6, lean: 8, ...wijd }],
    [2.0, { R: [-34, 14, -86, 0], steun: 1, v: 30, trek: 0, draai: 8, lean: 3, ...wijd }]] },
  // steen in de lap, drie keer rond boven het hoofd, steeds sneller, en op het juiste moment één koord loslaten
  slingerschot: { momenten: { laad: 0.24, los: 1.16 }, zwiep: [0.5, 0.74, 0.92, 1.05], blijft: true, k: [
    [0.24, { R: [-62, 14, -62, 0], steun: 1, v: -4, draai: 4, lean: 8, ...wijd }],
    [0.42, { R: [-128, 22, -58, 0], L: [-62, 24, -40, 0], v: -58, vy: -60, draai: 16, lean: -2, ...wijd }],
    [0.68, { R: [-166, 14, -26, 0], L: [-70, 18, -26, 0], v: -78, vy: -360, draai: 22, lean: -6, ...wijd }],
    [0.88, { R: [-170, 12, -22, 0], L: [-76, 14, -20, 0], v: -84, vy: -720, draai: 28, lean: -8, stap: -0.2, ...wijd }],
    [1.08, { R: [-172, 12, -26, 0], L: [-80, 12, -14, 0], v: -86, vy: -1260, draai: 30, lean: -10, stap: -0.3, ...wijd }],
    [1.16, { R: [-122, 4, -10, 0], L: [-50, 20, -40, 0], v: -96, vy: -1440, draai: -14, lean: 12, stap: 0.8, Rl: [-34, 24], Ll: [26, 10] }, "hard"],
    [1.3, { R: [-58, -14, -14, 0], L: [-20, 30, -50, 0], v: -62, vy: -1440, los: 1, draai: -36, lean: 20, stap: 1, Rl: [-40, 32], Ll: [30, 12] }, "uit"],
    [1.6, { R: [-28, 6, -40, 0], L: [-20, 14, -50, 0], v: 4, vy: -1440, los: 0.3, draai: -10, lean: 8, stap: 0.3, ...wijd }]] },
  // de lange stok met twee handen over het hoofd: de kei zwaait door en vliegt van de punt
  stokschot: { momenten: { laad: 0.2, los: 1.0 }, zwiep: [0.4, 0.86], blijft: true, k: [
    [0.2, { R: [-46, 10, -60, 0], steun: 1, v: 44, kv: 0, draai: 6, lean: 10, ...wijd }],
    [0.52, { R: [-138, 16, -74, 0], steun: 1, v: -62, kv: 26, draai: 26, lean: -8, stap: -0.4, ...wijd }],
    [0.78, { R: [-160, 14, -84, 0], steun: 1, v: -112, kv: -14, draai: 34, lean: -18, stap: -0.6, Rl: [16, 26], Ll: [-30, 8] }, "uit"],
    [1.0, { R: [-126, 6, -18, 0], steun: 1, v: 18, kv: -128, draai: -10, lean: 14, stap: 0.8, Rl: [-34, 26], Ll: [28, 10] }, "hard"],
    [1.14, { R: [-78, 4, -12, 0], steun: 1, v: 82, kv: -60, draai: -22, lean: 26, stap: 1, Rl: [-46, 42], Ll: [32, 16] }, "uit"],
    [1.3, { R: [-66, 4, -16, 0], steun: 1, v: 96, kv: 24, draai: -20, lean: 24, stap: 1, Rl: [-46, 42], Ll: [32, 16] }],
    [1.6, { R: [-40, 10, -56, 0], steun: 0.6, v: 26, kv: 0, draai: 0, lean: 6, stap: 0.3, ...wijd }]] },
  // aanloopje, arm ver naar achteren, en met het hele lijf erachteraan
  worp: { momenten: { laad: 0.16, los: 0.96 }, zwiep: [0.88], blijft: false, k: [
    [0.18, { R: [-150, 24, -122, 0], L: [-30, 12, -50, 0], v: 40, draai: 14, lean: 0, ...wijd }, "uit"],
    [0.4, { R: [-112, 30, -108, 0], L: [-84, 8, -10, 0], v: 86, draai: 34, lean: -4, stap: 0.1, Rl: [-34, 40], Ll: [16, 10] }],
    [0.58, { R: [-108, 34, -100, 0], L: [-88, 6, -8, 0], v: 82, draai: 40, lean: -4, stap: 0.45, hop: 0.05, Rl: [18, 20], Ll: [-40, 44] }],
    [0.8, { R: [-94, 40, -64, 0], L: [-94, 4, -4, 0], v: 78, draai: 58, lean: -14, stap: 0.6, Rl: [22, 30], Ll: [-44, 14] }, "uit"],
    [0.96, { R: [-142, 6, -14, 0], L: [-30, 24, -60, 0], v: 88, draai: -18, lean: 16, stap: 1, Rl: [34, 20], Ll: [-44, 34] }, "hard"],
    [1.12, { R: [-58, -18, -20, 0], L: [10, 24, -50, 0], v: 130, draai: -46, lean: 30, stap: 1.15, Rl: [40, 36], Ll: [-56, 54] }, "uit"],
    [1.4, { R: [-44, -8, -30, 0], L: [0, 20, -46, 0], v: 120, draai: -26, lean: 20, stap: 1, Rl: [28, 24], Ll: [-40, 36] }]] },
  // even wegen in de hand, dan met een grote boog over het hoofd
  lob: { momenten: { laad: 0.14, los: 0.98 }, zwiep: [0.9], blijft: false, k: [
    [0.16, { R: [-20, 10, -40, 0], v: 0, draai: 6, lean: 8, ...wijd }],
    [0.34, { R: [-44, 14, -92, 0], v: 0, draai: 6, lean: 2, ...wijd }],
    [0.44, { R: [-50, 14, -104, 0], v: 0, draai: 8, lean: 0, hop: 0.02, ...wijd }],
    [0.78, { R: [-176, 30, -96, 0], L: [-92, 8, -8, 0], v: 0, draai: 44, lean: -18, stap: -0.4, Rl: [18, 34], Ll: [-36, 10] }, "uit"],
    [0.98, { R: [-148, 4, -10, 0], L: [-34, 24, -56, 0], v: 0, draai: -16, lean: 14, stap: 0.9, Rl: [32, 18], Ll: [-42, 30] }, "hard"],
    [1.14, { R: [-64, -14, -18, 0], L: [6, 24, -50, 0], v: 0, draai: -40, lean: 28, stap: 1, Rl: [38, 34], Ll: [-54, 50] }, "uit"],
    [1.4, { R: [-46, -6, -30, 0], L: [0, 18, -46, 0], v: 0, draai: -22, lean: 18, stap: 0.9, Rl: [26, 24], Ll: [-38, 34] }]] },
};
const SCHOT = { boog: "boogschot", kruisboog: "boutschot", slinger: "slingerschot", stokslinger: "stokschot", werp: "worp", werpsteen: "lob", brandpot: "lob" };
// De beweging van een afstandswapen (id: het model), hoger of lager gericht op zone.
const HOOG = { hoofd: -5, romp: 0, armen: -2, benen: 7 };
export function schotVan(id, cat, zone = "romp") {
  const naam = SCHOT[id] ?? SCHOT[cat], S = SCHIETEN[naam], op = S.blijft && (cat === "boog" || cat === "kruisboog") ? HOOG[zone] ?? 0 : 0;
  const k = S.k.map(([t, h, verloop]) => {
    const p = { ...POSES.staan, w: 0, s: 0, ...h };                       // (het wapen en schild op je rug doen niet mee)
    if (op && Math.abs(t - S.momenten.los) <= 0.3) { p.v = (p.v ?? 0) + op; p.lean += op * 0.4; }
    return [t, p, verloop];
  });
  return { ...S, id: naam, raak: S.momenten.los, stop: 0, k, duur: k.at(-1)[0] };
}
