// Bewegingen van de moves (data/moves.js). Wat een sleutel betekent, staat bovenin ../aanvallen.js.
import { zak, gevest } from "./delen.js";

export const kunsten = {
  // een zwaard: ver achterlangs opgehaald, dan van heup tot schouder doorgetrokken
  bloedhaal: { soort: "slag", raak: 0.62, stop: 0.12, k: [
    [0.42, { R: [34, 40, -40, 0], w: 118, wy: 95, draai: 58, lean: 12, stap: -0.4, ...zak }, "uit"],
    [0.62, { R: [-70, 8, -10, 0], w: 86, wy: 10, draai: 0, lean: 8, stap: 1, Rl: [-44, 34], Ll: [32, 8] }, "hard"],
    [0.74, { R: [-138, -28, -16, 0], w: 24, wy: -80, draai: -48, lean: -6, stap: 1, hop: 0.05, Rl: [-34, 18], Ll: [30, 6] }, "uit"],
    [1.0, { R: [-140, -28, -20, 0], w: 18, wy: -84, draai: -50, lean: -5, stap: 1, Rl: [-34, 20], Ll: [30, 6] }]] },
  // een knots: uit een sprong recht op de grond
  grondklap: { soort: "slag", vast: true, raak: 0.72, stop: 0.22, k: [
    [0.3, { ...gevest, R: [-60, -38, -52, 0], w: 40, draai: 12, lean: 16, stap: -0.2, ...zak }, "uit"],
    [0.54, { ...gevest, R: [-136, -38, -26, 0], w: -70, lean: -20, stap: 0.2, hop: 0.2, Rl: [-60, 90], Ll: [10, 84] }, "uit"],
    [0.72, { ...gevest, R: [-61, -28, -8, 0], w: 118, lean: 44, stap: 0.5, Rl: [-84, 104], Ll: [30, 66] }, "hard"],
    [1.1, { ...gevest, R: [-60, -28, -10, 0], w: 118, lean: 43, stap: 0.5, Rl: [-84, 104], Ll: [30, 66] }]] },
  // een schild: ingedoken achter de rand, dan met het hele gewicht erachter
  schildstoot: { soort: "stoot", hand: "L", raak: 0.42, stop: 0.12, k: [
    [0.26, { L: [-30, 6, -112, 0], R: [10, 26, -60, 0], s: 0, draai: -34, lean: 14, stap: -0.4, ...zak }, "uit"],
    [0.42, { L: [-88, 0, -14, 0], R: [34, 24, -40, 0], s: 0, draai: 40, lean: 20, stap: 1, hop: 0.05, Rl: [26, 10], Ll: [-54, 44] }, "hard"],
    [0.66, { L: [-84, 0, -20, 0], R: [34, 24, -40, 0], s: 0, draai: 36, lean: 18, stap: 1, Rl: [26, 12], Ll: [-52, 44] }]] },
  // het hele lijf: schouder vooruit
  ram: { soort: "stoot", hand: "L", vast: true, raak: 0.2, stop: 0.16, k: [
    [0.08, { L: [-50, 34, -124, 0], R: [20, 24, -80, 0], s: 0, draai: 44, lean: 36, stap: 0.2, Rl: [-30, 40], Ll: [10, 30] }],
    [0.2, { L: [-46, 40, -128, 0], R: [30, 30, -70, 0], s: 0, draai: 62, lean: 36, stap: 1, hop: 0.06, Rl: [32, 16], Ll: [-66, 60] }, "hard"],
    [0.5, { L: [-46, 40, -128, 0], R: [30, 30, -70, 0], s: 0, draai: 58, lean: 30, stap: 1, Rl: [30, 18], Ll: [-60, 58] }, "uit"]] },
};
