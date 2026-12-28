// Wat de pantsers en kleren per gebied delen: stroken, platen en randen die de ronding van de romp en de ledematen volgen.
import * as THREE from "three";
import { mat } from "../../pixel.js";
import { add, ball, box, cone, cyl, doek, mesh } from "../bouw.js";
import { furT } from "../texturen.js";
import { both, coverChest, shell, skirt } from "../passen.js";
import { kraag, plooi } from "../vormen.js";
import { k, rek, rondom } from "./hulp.js";

export const wit = (map, side) => mat("#ffffff", map, side);
export const vacht = () => wit(furT());
// de straal van de romp op hoogte y, uit dezelfde lijn als de borst in lichaam.js; naar voren telt de buik mee
export function straal(M, y) { const w = M.waistR / M.chestR, L = [[-1, w], [0.15, w], [0.3, w * 0.7 + 0.3], [0.48, w * 0.35 + 0.63], [0.66, 1], [0.8, 1.02], [0.9, 0.96], [0.97, 0.78], [1.04, 0.4], [9, 0.4]], t = (y - 0.07) / M.torsoH, i = L.findIndex(([h]) => h >= t), [a, b] = [L[i - 1], L[i]]; return Math.max(M.chestR * (a[1] + ((b[1] - a[1]) * (t - a[0])) / (b[0] - a[0])), 0); }
// een punt op de romp: hoogte t (0 = taille, 1 = schouders), hoek a (0 = midden voor), uit: hoeveel buiten het lijf
export function punt(M, t, a = 0, uit = 1.15) { const y = M.torsoH * t, r = straal(M, y), z = Math.max(r * M.depth, M.bellyR ? M.front(y) : 0); return new THREE.Vector3(Math.sin(a) * r * uit, y, Math.cos(a) * z * uit); }
export const buiten = (M, a) => new THREE.Vector3(Math.sin(a) * M.depth, 0, Math.cos(a)).normalize();
// iets op de romp zetten, met zijn voorkant naar buiten
export function op(rig, M, o, t, a = 0, uit = 1.15, rol = 0) { o.position.copy(punt(M, t, a, uit)); const n = buiten(M, a); o.rotation.set(0, Math.atan2(n.x, n.z), rol, "YXZ"); rig.torso.add(o); return o; }
// een strook over de romp langs punten [t, a]: een riem, een rand, een koord
export function strook(rig, M, pts, breed, kleur, uit = 1.15, dik = 0.014) {
  const m = typeof kleur === "string" ? k(kleur) : kleur, P = [];
  for (let i = 0; i < pts.length - 1; i++) { const [a, b] = [pts[i], pts[i + 1]], n = Math.max(1, Math.round(Math.abs(b[1] - a[1]) / 0.28)); for (let j = 0; j < n; j++) P.push([a[0] + ((b[0] - a[0]) * j) / n, a[1] + ((b[1] - a[1]) * j) / n]); } P.push(pts.at(-1));
  for (let i = 0; i < P.length - 1; i++) {
    const p = punt(M, ...P[i], uit), q = punt(M, ...P[i + 1], uit), d = q.clone().sub(p), l = d.length(); if (l < 1e-4) continue; d.divideScalar(l);
    const n = buiten(M, (P[i][1] + P[i + 1][1]) / 2), x = new THREE.Vector3().crossVectors(d, n).normalize(), z = new THREE.Vector3().crossVectors(x, d), o = box(breed, l * 1.12, dik, m, 0, 0, 0);
    o.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, d, z)); o.position.copy(p).add(q).multiplyScalar(0.5); rig.torso.add(o);
  }
}
export const kruis = (rig, M, breed, kleur, uit = 1.16) => { strook(rig, M, [[1.02, -0.75], [0.15, 0.95]], breed, kleur, uit); strook(rig, M, [[1.02, 0.75], [0.15, -0.95]], breed, kleur, uit); };
export const gordel = (rig, M, t, breed, kleur, uit = 1.15) => { const y = M.torsoH * t, h = breed / 2, r = (d) => Math.max(straal(M, y + d), M.bellyR ? M.front(y + d) / M.depth : 0) * uit; add(rig.torso, cyl(r(h), r(-h), breed, typeof kleur === "string" ? k(kleur) : kleur, 0, y, 0, 18), 1, 1, M.depth * 1.01); };

// het omhulsel van een pantser: romp, rok (lengte) en mouwen (deel van de bovenarm)
export function romp(rig, M, m, { uit = 1.12, rok = 0.2, wijd = 1.28, mouw = 0.4, zoom, bol = m, hals } = {}) {
  rig.flags.armourK = uit + 0.01; coverChest(rig); shell(rig.parts.torso, m, uit, 1);
  if (rok) skirt(rig, m, rok, wijd, zoom, 1.08);
  if (mouw) both((s) => add(rig[s].up, cyl(M.armR * 1.6, M.armR * 1.5, M.upper * mouw, bol, 0, -M.upper * mouw * 0.46, 0, 9)));
  both((s) => add(rig[s].up, ball(M.armR * 1.62, bol, 0, -0.01, 0, 10, 8), 1, 0.92, 1));
  if (hals) add(rig.torso, cyl(M.neckR * 1.65, M.neckR * 1.95, 0.05, typeof hals === "string" ? k(hals) : hals, 0, M.neckY - 0.07, 0, 10), 1, 1, 0.8);
}
// leren stroken onder de taille (pteruges), over de rok heen
export function stroken(rig, M, { n = 16, len = 0.17, breed = 0.045, kleuren = ["red", "#8a1f28"], y = 0.04, dop } = {}) {
  const f = rig.skirtFit ?? { top: M.waistR * 1.08, bot: M.waistR * 1.15, len: 0.2, sz: 0.78 }, r = (f.top + (f.bot - f.top) * (len / f.len)) * 1.06 + 0.012, scheef = Math.atan((f.bot - f.top) / f.len);
  n = Math.round((n * (10 + (8 * M.waistR) / 0.15)) / 18);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2, zet = (b, h, d, m, yy, uit = 0) => { const o = box(b, h, d, m, Math.sin(a) * (r + uit), yy, Math.cos(a) * (r + uit) * f.sz * 1.02); o.rotation.set(-scheef, a, 0, "YXZ"); rig.hips.add(o); rig.rokken.push(o); };
    zet(breed, len, 0.015, k(kleuren[i % kleuren.length]), y - len / 2); if (dop) zet(breed * 1.05, 0.028, 0.02, k(dop), y - len + 0.01, 0.004 + Math.sin(scheef) * len * 0.45);
  }
}
// stroken aan de schouder, om de bovenarm
export const armstroken = (rig, M, kleuren, len = 0.42, dop) => both((s) => { const n = 8; for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, r = M.armR * 1.62; rig[s].up.add(doek(box(M.armR * 1.0, M.upper * len, 0.012, k(kleuren[i % kleuren.length]), Math.sin(a) * r, -M.upper * (0.12 + len / 2), Math.cos(a) * r)).rotateY(a)); if (dop) rig[s].up.add(doek(box(M.armR * 1.0, 0.024, 0.016, k(dop), Math.sin(a) * r * 1.03, -M.upper * (0.12 + len), Math.cos(a) * r * 1.03)).rotateY(a)); } });
// schouderplaten: n lagen; plat: hoe plat de bol
export const schouders = (rig, M, kleur, kleur2 = kleur, { n = 1, r = 1.95, plat = 0.72, zak = 0.045 } = {}) => { for (const s of [-1, 1]) for (let i = 0; i < n; i++) add(rig.torso, ball(M.armR * (r - i * 0.1), k(i % 2 ? kleur2 : kleur), s * (M.shoulderX - 0.005 + i * 0.012), M.torsoH * 1.08 - i * zak, 0, 10, 6), 1.05, plat, 1.05).rotation.z = s * -0.35; };
export const bontkraag = (rig, M, h = 0.13, wijd = 1.15, m = vacht()) => add(rig.torso, mesh(kraag(M.neckR * 1.7, M.shoulderX * wijd, h), m, 0, M.torsoH * 1.08, -0.005), 1, 1, 0.8);
// schouderkleppen die van achter naar voren over de schouder komen
export const kleppen = (rig, M, kleur, rand, { breed = 0.075, laag = 0.72 } = {}) => { for (const s of [-1, 1]) { const x = s * M.chestR * 0.6; strook(rig, M, [[1.0, s * 0.55], [laag, s * 0.42]], breed, kleur, 1.18, 0.02); rig.torso.add(box(breed, 0.024, M.chestR * M.depth * 2.1, k(kleur), x, M.torsoH * 1.08, 0)); if (rand) op(rig, M, box(breed * 1.1, 0.022, 0.026, k(rand), 0, 0, 0), laag, s * 0.42, 1.19); } };
// spieren in metaal: borst en buik
export const spieren = (rig, M, kleur, kleur2, uit = 1.1) => { for (const s of [-1, 1]) { const b = rek(ball(M.chestR * 0.44, k(kleur), 0, 0, 0, 12, 9), 1.05, 0.72, 0.42); op(rig, M, b, 0.82, s * 0.44, uit * 0.98); for (const t of [0.56, 0.42, 0.28]) { const o = rek(ball(0.04, k(kleur), 0, 0, 0, 8, 6), 1.1, 0.75, 0.55); op(rig, M, o, t, s * 0.27, uit); } } strook(rig, M, [[0.66, -0.75], [0.6, -0.3], [0.63, 0], [0.6, 0.3], [0.66, 0.75]], 0.014, kleur2, uit + 0.05, 0.01); };

// ---- armen en benen: r en r2 in keren de dikte van het lid, y en h in delen van zijn lengte
const lid = (deel, dikte, lengte) => (r, r2, h, y, m, seg = 9) => add(deel, cyl(dikte * r, dikte * r2, lengte * h, typeof m === "string" ? k(m) : m, 0, -lengte * y, 0, seg));
export const arm = (rig, M, s) => ({ up: lid(rig[s].up, M.armR, M.upper), fo: lid(rig[s].fo, M.armR, M.fore), UP: rig[s].up, FO: rig[s].fo, R: M.armR, u: M.upper, f: M.fore });
export const been = (rig, M, s) => { const L = rig[s + "l"]; const R = M.legR * 1.1; return { th: lid(L.th, M.legR, M.thigh), sh: lid(L.sh, R, M.shin), TH: L.th, SH: L.sh, FT: L.foot, R, t: M.thigh, s: M.shin, voet: (m) => shell(rig.parts.foot[s], typeof m === "string" ? k(m) : m, 1.13, 1.1) }; };
// een spiraal van banden om een lid
export const wikkel = (f, n, van, tot, r0, r1, m1, m2, scheef = 0.25, h = 0.6) => { for (let i = 0; i < n; i++) { const t = i / (n - 1), r = r0 + (r1 - r0) * t, o = f(r, r, ((tot - van) / n) * h, van + (tot - van) * t, i % 2 ? m2 : m1); o.rotation.x = i % 2 && scheef > 0 ? scheef : -Math.abs(scheef); } };
// een punt of plaatje aan een lid, op hoogte y (in meters, naar beneden) en hoek a
export const aan = (deel, o, y, a, r) => { o.position.set(Math.sin(a) * r, -y, Math.cos(a) * r); o.rotation.order = "YXZ"; o.rotation.y = a; deel.add(o); return o; };
// een rand vacht om een lid
export const bontrand = (deel, r, y, dik = 0.05, m = vacht()) => { deel.add(doek(cyl(r * 1.05, r * 1.18, dik, m, 0, -y, 0, 10))); rondom(8, (a) => { const c = doek(cone(0.02, 0.045, m, Math.sin(a) * r * 1.08, -y - dik * 0.6, Math.cos(a) * r * 1.08, 4)); c.rotation.x = Math.PI; deel.add(c); }); };
// blaadjes in rijen om een deel
export const loof = (deel, r, van, tot, rijen, n, kleuren, maat = 1) => { for (let j = 0; j < rijen; j++) rondom(n, (a, i) => { const h = a + j * 0.4, c = doek(cone(0.03 * maat, 0.085 * maat, k(kleuren[(i + j) % kleuren.length]), Math.sin(h) * r, -(van + ((tot - van) * j) / Math.max(1, rijen - 1)), Math.cos(h) * r, 4)); c.rotation.set(Math.PI - 0.35, 0, 0); const g = new THREE.Group(); c.position.set(0, c.position.y, r); g.rotation.y = h; g.add(c); deel.add(g); }); };
export { plooi };
