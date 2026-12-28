// Bewegingen: bijlen. Wat een sleutel betekent, staat bovenin ../aanvallen.js.
import { zak, gevest } from "./delen.js";

export const bijl = {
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
    [0.46, { ...gevest, R: [-133, -40, -35, 0], w: -75, draai: 12, lean: -14, stap: -0.3, Rl: [-4, 20], Ll: [8, 24] }, "uit"],
    [0.58, { ...gevest, R: [-133, -38, -35, 0], w: -50, draai: 10, lean: -12, stap: 0.3, hop: 0.12, Rl: [-40, 60], Ll: [22, 40] }],
    [0.7, { ...gevest, R: [-79, -28, -6, 0], w: 86, draai: -8, lean: 20, stap: 1, Rl: [-48, 46], Ll: [32, 8] }, "hard"],
    [0.79, { ...gevest, R: [-61, -26, -6, 0], w: 110, draai: -10, lean: 28, stap: 1, Rl: [-52, 56], Ll: [32, 14] }, "uit"],
    [1.0, { ...gevest, R: [-61, -28, -8, 0], w: 110, draai: -10, lean: 27, stap: 1, Rl: [-52, 56], Ll: [32, 14] }]] },
  terugslag: { soort: "slag", raak: 0.62, stop: 0.12, k: [
    [0.44, { R: [-66, -30, -50, 0], w: 74, wy: -128, draai: -48, lean: 4, stap: -0.3, ...zak }, "uit"],
    [0.62, { R: [-76, 6, -8, 0], w: 88, draai: 6, lean: 10, stap: 1, Rl: [-38, 32], Ll: [28, 8] }, "hard"],
    [0.73, { R: [-74, 52, -12, 0], w: 86, wy: 95, draai: 38, lean: 4, stap: 1, Rl: [-36, 30], Ll: [28, 8] }, "uit"],
    [0.94, { R: [-70, 54, -16, 0], w: 86, wy: 100, draai: 40, lean: 3, stap: 1, Rl: [-36, 30], Ll: [28, 8] }]] },
};
