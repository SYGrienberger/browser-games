// Bouwstenen voor helmen: de bol, de rand, wangplaten, nek, kam en nekvel. Het hoofd is een bol van 0.13 rond (0, 0, 0), het
// gezicht kijkt naar +z. Hoorns, pluimen en vacht zijn doek(): daar gaat een arm of wapen gewoon langs.
import * as THREE from "three";
import { mat } from "../../pixel.js";
import { add, ball, box, cyl, doek, dome, mesh } from "../bouw.js";
import { helmgroep } from "../passen.js";
import { draai, k, kanten, rek } from "./hulp.js";

export const HALF = Math.PI / 2, wit = (map, side) => mat("#ffffff", map, side);
export const zacht = (o) => { o.traverse((m) => { m.userData.doek = true; }); return o; };
export const bol = (h, m, sx = 1, sy = 1, sz = 1, r = 0.142) => add(h, dome(r, typeof m === "string" ? k(m) : m), sx, sy, sz);
export const band = (h, kleur, r = 0.146, hoog = 0.028, y = 0.005) => h.add(cyl(r, r, hoog, k(kleur), 0, y, 0, 14));
export const wang = (h, kleur, { b = 0.07, l = 0.11, y = -0.06, z = 0.03 } = {}) => kanten((s) => h.add(box(0.016, l, b, k(kleur), s * 0.134, y, z)));
export const nek = (h, kleur, b = 0.22, d = 0.07) => h.add(draai(box(b, 0.016, d, k(kleur), 0, -0.065, -0.155), -0.35), box(b, 0.07, 0.016, k(kleur), 0, -0.035, -0.132));
export const neus = (h, kleur, l = 0.09, b = 0.024) => h.add(box(b, l, 0.02, k(kleur), 0, 0.01 - l / 2, 0.146));
// een nekvel van ringetjes, vacht of stof: van oor tot oor om het achterhoofd
export const gordijn = (h, m, len = 0.14, wijd = 1.12) => { const g = new THREE.CylinderGeometry(0.145, 0.145 * wijd, len, 16, 2, true, HALF * 0.75, Math.PI * 2 - HALF * 1.5); h.add(doek(mesh(g, m, 0, -len / 2 + 0.005, 0))); };
// een kam van n stukken over het hoofd; dwars: van oor tot oor
export const kam = (h, n, hoog, kl, kl2, { van = 0.8, tot = -1.1, r = 0.15, breed = 0.045, dwars = false } = {}) => { const g = new THREE.Group(); for (let i = 0; i < n; i++) { const a = van + ((tot - van) * i) / (n - 1), b = box(breed, hoog, (r * Math.abs(tot - van)) / n * 1.45, k(i % 2 ? kl : kl2), 0, Math.cos(a) * (r + hoog / 2), Math.sin(a) * (r + hoog / 2)); b.rotation.x = a; g.add(b); } if (dwars) g.rotation.y = HALF; h.add(zacht(g)); };
export const helm = (naam, als, f, y = 0.05) => [naam, als, (rig, r, M, o) => { rig.flags.helm = true; f(helmgroep(rig, y), rig, M, o); }];
export const oren = (h, m, r = 0.045, x = 0.1, y = 0.135, z = 0) => kanten((s) => h.add(doek(rek(ball(r, m, s * x, y, z, 8, 6), 1, 1, 0.55))));
