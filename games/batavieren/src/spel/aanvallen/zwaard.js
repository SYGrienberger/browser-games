// Bewegingen: zwaarden en dolken. Wat een sleutel betekent, staat bovenin ../aanvallen.js.
import { zak, gevest } from "./delen.js";

export const zwaard = {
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
    [0.42, { ...gevest, R: [-120, -40, -35, 0], w: -45, wy: 40, draai: 32, lean: -10, stap: -0.3, Rl: [-6, 16] }, "uit"],
    [0.6, { ...gevest, R: [-72, -20, -6, 0], w: 82, wy: 6, draai: -10, lean: 14, stap: 1, Rl: [-40, 34], Ll: [28, 8] }, "hard"],
    [0.7, { ...gevest, R: [-66, -32, -20, 0], w: 116, wy: -35, draai: -36, lean: 22, stap: 1, Rl: [-42, 40], Ll: [30, 10] }, "uit"],
    [0.9, { ...gevest, R: [-62, -38, -21, 0], w: 118, wy: -38, draai: -36, lean: 21, stap: 1, Rl: [-42, 40], Ll: [30, 10] }]] },
  onderhands: { soort: "steek", raak: 0.38, stop: 0.06, k: [
    [0.26, { R: [48, 16, -50, 0], w: 100, draai: 26, lean: 12, stap: -0.2, ...zak }, "uit"],
    [0.38, { R: [-44, 4, -52, 0], w: 66, draai: -22, lean: 4, stap: 1, hop: 0.02, Rl: [-24, 14], Ll: [22, 4] }, "hard"],
    [0.54, { R: [-46, 4, -54, 0], w: 64, draai: -22, lean: 3, stap: 1, Rl: [-24, 14], Ll: [22, 6] }]] },
  dolkstoot: { soort: "steek", raak: 0.58, stop: 0.1, k: [
    [0.42, { R: [-158, 14, -62, 0], w: 60, draai: 24, lean: -10, stap: -0.3, Rl: [-6, 16] }, "uit"],
    [0.58, { R: [-97, 4, -20, 0], w: 113, draai: -18, lean: 18, stap: 1, Rl: [-42, 38], Ll: [30, 6] }, "hard"],
    [0.78, { R: [-80, 4, -22, 0], w: 126, draai: -20, lean: 21, stap: 1, Rl: [-42, 40], Ll: [30, 8] }]] },
};
