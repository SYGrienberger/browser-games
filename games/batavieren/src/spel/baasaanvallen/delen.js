// Wat de aanvallen van de raidbazen delen: plekken, kleuren en vaste stukjes houding.
import * as THREE from "three";
import { POSES } from "../figuur.js";

export const HX = -1.5, HZ = 0.35;                      // waar de speler staat
export const VUUR = ["#fff6c0", "#ffd84a", "#ff9a2a", "#e2501e", "#7a2a24", "#3a2a2c"], BLIKSEM = ["#ffffff", "#d8f0ff", "#8ac8ff", "#4a7ae8"], MODDER = ["#6a5236", "#4a3a2a", "#33281f"], WATER = ["#f0fcff", "#a8dce0", "#5fa8b8", "#3f7f98"], GIF = ["#e4ff8a", "#a8e03a", "#6aa82a", "#3f6a24"], STOF = ["#d8c8a0", "#b0a080", "#8a7c66"];
export const tussen = (a, b) => a + Math.random() * (b - a), klem = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), glad = (t) => t * t * (3 - 2 * t);
const V = THREE.Vector3;
export const P = POSES, op = (t, a, b) => klem((t - a) / (b - a)), bij = (t, a, b) => t >= a && t < b, W = (x, y, z = HZ) => new V(x, y, z);
export const LIG = { val: 1, y: 0, p: "raak" }, OP = { val: 0, x: 0, y: 0, rol: 0, p: "uitpuffen" }, VAST = { ...P.raak, R: [-8, 6, -20, 0], L: [-8, 6, -20, 0], lean: -4, Rl: [0, 4], Ll: [4, 4] }, BLOK = P.verdedig;
