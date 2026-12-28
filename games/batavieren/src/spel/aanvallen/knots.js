// Bewegingen: knotsen en hamers. Wat een sleutel betekent, staat bovenin ../aanvallen.js.
import { zak, gevest } from "./delen.js";

export const knots = {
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
    [0.3, { ...gevest, R: [-61, -38, -100, 0], w: 0, wy: 50, draai: 34, lean: -2, stap: -0.2, ...zak }],
    [0.52, { ...gevest, R: [-118, -34, -35, 0], w: -45, wy: 25, draai: 26, lean: -16, stap: -0.3, Rl: [-10, 8], Ll: [12, 6] }, "uit"],
    [0.7, { ...gevest, R: [-79, -22, -6, 0], w: 87, draai: -14, lean: 24, stap: 1, Rl: [-46, 48], Ll: [30, 14] }, "hard"],
    [0.8, { ...gevest, R: [-61, -28, -6, 0], w: 112, wy: -8, draai: -18, lean: 30, stap: 1, Rl: [-50, 60], Ll: [30, 24] }, "uit"],
    [1.02, { ...gevest, R: [-60, -28, -8, 0], w: 112, wy: -8, draai: -18, lean: 29, stap: 1, Rl: [-50, 60], Ll: [30, 24] }]] },
  sprongklap: { soort: "slag", raak: 0.86, stop: 0.18, k: [
    [0.34, { ...gevest, R: [-58, -38, -62, 0], w: 40, draai: 16, lean: 18, stap: -0.4, Rl: [-62, 92], Ll: [-20, 84] }, "uit"],
    [0.64, { ...gevest, R: [-118, -34, -35, 0], w: -60, draai: 6, lean: -20, stap: 0.45, hop: 0.42, Rl: [-70, 96], Ll: [14, 80] }, "uit"],
    [0.86, { ...gevest, R: [-80, -22, -6, 0], w: 85, draai: -4, lean: 28, stap: 1, Rl: [-62, 74], Ll: [26, 40] }, "hard"],
    [0.94, { ...gevest, R: [-61, -26, -6, 0], w: 108, draai: -4, lean: 34, stap: 1, Rl: [-66, 86], Ll: [26, 54] }, "uit"],
    [1.22, { ...gevest, R: [-60, -26, -8, 0], w: 108, draai: -4, lean: 33, stap: 1, Rl: [-66, 86], Ll: [26, 54] }]] },
};
