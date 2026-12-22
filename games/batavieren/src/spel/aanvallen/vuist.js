// Bewegingen: vuisten (hand: "L" = de linkerhand raakt). Wat een sleutel betekent, staat bovenin ../aanvallen.js.
import { zak } from "./delen.js";
import { POSES } from "../figuur.js";

export const vuist = {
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
};
