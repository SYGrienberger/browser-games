// Bewegingen: speren. Wat een sleutel betekent, staat bovenin ../aanvallen.js.
import { laag, zak, steel } from "./delen.js";

export const speer = {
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
    [0.62, { ...steel, R: [-86, 14, -8, 0], draai: -26, lean: 20, stap: 1, w: 95, Rl: [-60, 56], Ll: [38, 4] }, "hard"],
    [0.84, { ...steel, R: [-82, 14, -12, 0], draai: -24, lean: 20, stap: 1, w: 95, Rl: [-60, 58], Ll: [38, 4] }]] },
  stormsteek: { soort: "steek", raak: 0.74, stop: 0.13, k: [
    [0.36, { ...steel, R: [24, 20, -80, 0], draai: 34, lean: 2, stap: -0.35, w: 86, ...zak }, "uit"],
    [0.6, { ...steel, R: [20, 16, -88, 0], draai: 24, lean: 14, stap: 0.55, hop: 0.16, w: 88, Rl: [-72, 74], Ll: [30, 40] }],
    [0.74, { ...steel, R: [-93, 14, -4, 0], draai: -34, lean: 27, stap: 1, w: 95, Rl: [-66, 58], Ll: [44, 2] }, "hard"],
    [1.0, { ...steel, R: [-90, 18, -6, 0], draai: -32, lean: 27, stap: 1, w: 95, Rl: [-66, 60], Ll: [44, 2] }]] },
};
