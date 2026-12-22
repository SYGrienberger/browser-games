// Het lichaam: maten, huid en de losse delen waar de lagen op passen.
import * as THREE from "three";
import { C, add, ball, box, cyl, joint, mat, shade } from "./bouw.js";
// ------------------------------------------------------------------ lichaam

export const BODY = {
  skin: "#f1c09a", eyes: "#3a6ea5",
  height: 1, muscle: 0.5, belly: 0.15, shoulders: 0.5,
  head: 1, nose: 0.4, jaw: 0.5, ears: 0.4, brows: 0.5,
};
export const SLIDERS = [
  ["height", "Lengte", 0.85, 1.15], ["muscle", "Spieren", 0, 1], ["belly", "Buik", 0, 1], ["shoulders", "Schouders", 0, 1],
  ["head", "Hoofd", 0.85, 1.2], ["nose", "Neus", 0, 1], ["jaw", "Kaak", 0, 1], ["ears", "Oren", 0, 1], ["brows", "Wenkbrauwen", 0, 1],
];
export const cm = (h) => Math.round(178 + (h - 1) * 150);

// De speler kiest uit vaste opties; elk kledingstuk is op alle 27 combinaties getest.
export const SKINS = ["#ffe3cc", "#f6cfae", "#eebf98", "#dca37a", "#c98d64", "#b0764e", "#93603d", "#7a4c30", "#5e3a26", "#47291b"];
export const LENGTE = [{ naam: "Kort", height: 0.9 }, { naam: "Gemiddeld", height: 1 }, { naam: "Lang", height: 1.1 }];
export const BUIK = [{ naam: "Plat", belly: 0 }, { naam: "Normaal", belly: 0.35 }, { naam: "Dik", belly: 0.85 }];
export const SCHOUDERS = [{ naam: "Smal", shoulders: 0.1, muscle: 0.2 }, { naam: "Normaal", shoulders: 0.5, muscle: 0.5 }, { naam: "Breed", shoulders: 0.95, muscle: 0.85 }];
import { HAIRCOLORS } from "../kleuren.js";
export { HAIRCOLORS };
export function bodyOf(ch) {
  return { ...BODY, skin: SKINS[ch.huid ?? 2], ...LENGTE[ch.lengte ?? 1], ...BUIK[ch.buik ?? 1], ...SCHOUDERS[ch.schouders ?? 1], naam: undefined };
}

// Alle maten die de lagen nodig hebben, afgeleid van de schuifjes.
export function measure(P) {
  const m = P.muscle, s = P.shoulders, b = P.belly, H = P.height;
  const M = {
    chestR: 0.16 + 0.045 * m + 0.045 * s, waistR: 0.135 + 0.025 * m + 0.075 * b,
    depth: 0.6 + 0.06 * b,
    torsoH: 0.46 * H, armR: 0.04 + 0.025 * m, legR: 0.06 + 0.024 * m + 0.012 * b,
    upper: 0.28 * H, fore: 0.26 * H, thigh: 0.42 * H, shin: 0.42 * H,
    headS: 1.25 * P.head, neckR: 0.048 + 0.018 * m,
  };
  M.shoulderX = M.chestR * 1.18 + 0.01;
  M.hipX = M.waistR * 0.62;
  M.hipY = M.thigh + M.shin + 0.1;
  M.neckY = M.torsoH * 1.15;
  M.bellyR = b > 0.05 ? 0.05 + 0.14 * b : 0;
  M.bellyY = M.torsoH * 0.3; M.bellyZ = M.waistR * M.depth - M.bellyR * 0.25;
  // Hoe ver de romp op hoogte y naar voren steekt (buik meegerekend).
  M.front = (y) => {
    const t = Math.min(1, Math.max(0, (y - 0.07) / M.torsoH));
    let z = (M.waistR + (M.chestR - M.waistR) * t) * M.depth;
    if (M.bellyR) { const dy = (y - M.bellyY) / (0.95 * M.bellyR); if (Math.abs(dy) < 1) z = Math.max(z, M.bellyZ + 0.9 * M.bellyR * Math.sqrt(1 - dy * dy)); }
    return z;
  };
  return M;
}

export function buildBody(P) {
  const M = measure(P);
  const skinC = P.skin, skin = mat(skinC), skinD = mat(shade(skinC, 0.8)), skinDD = mat(shade(skinC, 0.62));
  const root = new THREE.Group();
  const hips = joint(root, 0, M.hipY, 0);
  const rig = { root, hips, M, P, parts: { torso: [], chest: [], belly: [], traps: [], up: { R: [], L: [] }, fo: { R: [], L: [] }, th: { R: [], L: [] }, sh: { R: [], L: [] }, foot: { R: [], L: [] } }, details: [], flags: {} };

  // romp: borstkas, eventueel buik, en een linnen onderbroek op het bekken
  const torso = joint(hips, 0, 0, 0); rig.torso = torso;
  const T = M.torsoH;
  rig.parts.chest.push(add(torso, cyl(M.chestR, M.waistR, T, skin, 0, T * 0.5 + 0.07, 0, 14), 1, 1, M.depth));
  if (M.bellyR) rig.parts.belly.push(add(torso, ball(M.bellyR, skin, 0, M.bellyY, M.bellyZ), 1.2, 0.95, 0.9));
  // spierdetails: borst, schouderkoppen, buik
  const pr = 0.055 + 0.04 * P.muscle;
  for (const sx of [-1, 1]) rig.details.push(add(torso, ball(pr, skin, sx * M.chestR * 0.42, T * 0.86, M.chestR * M.depth * 0.66), 1.15, 0.72, 0.55));
  if (P.muscle > 0.6 && P.belly < 0.4) for (let r = 0; r < 2; r++) for (const sx of [-1, 1]) rig.details.push(add(torso, box(0.05, 0.012, 0.01, mat(shade(skinC, 0.88)), sx * 0.03, T * (0.58 - r * 0.12), (M.chestR + M.waistR) * 0.5 * M.depth * 0.98)));
  rig.pelvis = add(torso, cyl(M.waistR * 1.02, M.hipX + M.legR * 1.05, 0.16, mat(C.linen), 0, -0.0, 0, 14), 1, 1, 0.74);

  // hoofd
  const neck = joint(torso, 0, M.neckY - 0.06, 0);
  neck.add(cyl(M.neckR, M.neckR * 1.12, 0.14, skin, 0, 0.03, 0, 8));
  if (P.muscle > 0.3) for (const sx of [-1, 1]) { const t = add(torso, box(0.12, 0.06, 0.12, skin, sx * (M.neckR + 0.05), M.neckY - 0.08, -0.02), 1, 0.4 + P.muscle, 1); t.rotation.z = sx * -0.35; rig.parts.traps.push(t); }
  rig.parts.torso.push(...rig.parts.chest, ...rig.parts.belly, ...rig.parts.traps);
  const head = joint(neck, 0, 0.19 * M.headS / 1.25, 0); rig.head = head; head.scale.setScalar(M.headS);
  const face = new THREE.Group(); head.add(face); rig.face = face;
  add(head, ball(0.12, skin, 0, 0, 0), 0.92, 1.05, 1);
  const jw = 0.11 + 0.05 * P.jaw;
  head.add(box(jw, 0.1 + 0.015 * P.jaw, 0.06 + 0.02 * P.jaw, skin, 0, -0.06 - 0.008 * P.jaw, 0.07));
  if (P.jaw > 0.6) head.add(box(0.05, 0.03, 0.03, skin, 0, -0.11, 0.1));
  const nw = 0.022 + 0.026 * P.nose, nh = 0.04 + 0.035 * P.nose, nd = 0.03 + 0.055 * P.nose;
  face.add(box(nw, nh, nd, skin, 0, -0.012 - nh * 0.1, 0.1 + nd * 0.5));
  face.add(box(nw * 1.3, 0.016, nd * 0.6, skinD, 0, -0.012 - nh * 0.55, 0.1 + nd * 0.45)); // neusvleugels
  const browC = mat(shade(P.hair ?? "#5a3a24", 0.75)), es = 0.85 + 0.3 * P.ears;
  for (const s of [-1, 1]) {
    face.add(box(0.028, 0.03, 0.01, mat(C.white), s * 0.045, 0.02, 0.112));
    face.add(box(0.016, 0.03, 0.01, mat(P.eyes), s * 0.05, 0.02, 0.117));
    face.add(box(0.008, 0.012, 0.01, mat(C.eye), s * 0.05, 0.02, 0.119));
    const bt = 0.01 + 0.014 * P.brows;
    const br = box(0.05 + 0.008 * P.brows, bt, 0.014, browC, s * 0.045, 0.048 + bt / 2, 0.113); br.rotation.z = s * (P.brows - 0.5) * 0.25; face.add(br);
    add(head, box(0.022, 0.05, 0.035, skinD, s * (0.108 + 0.012 * P.ears), 0, -0.005), es, es, es).rotation.y = s * (0.2 + 0.5 * P.ears);
  }
  face.add(box(0.05, 0.01, 0.01, skinDD, 0, -0.072, 0.1));

  // armen: R = wapenarm, L = schildarm
  const arm = (side, key) => {
    const sh = joint(torso, side * M.shoulderX, T * 1.04, 0);
    const up = new THREE.Group(); sh.add(up);
    rig.parts.up[key].push(add(up, cyl(M.armR * 1.05, M.armR * 0.92, M.upper, skin, 0, -M.upper / 2, 0, 9)));
    rig.parts.up[key].push(add(up, ball(M.armR * 1.35, skin, 0, -0.01, 0, 9, 7), 1, 0.9, 1));                  // schouderkop
    rig.parts.up[key].push(add(up, ball(M.armR * (0.7 + 0.35 * P.muscle), skin, 0, -M.upper * 0.5, M.armR * 0.3, 8, 6), 0.95, 1.7, 1)); // biceps
    const el = joint(up, 0, -M.upper, 0); const fo = new THREE.Group(); el.add(fo);
    rig.parts.fo[key].push(add(fo, cyl(M.armR * 0.95, M.armR * 0.75, M.fore, skin, 0, -M.fore / 2, 0, 9)));
    rig.parts.fo[key].push(add(fo, ball(M.armR * 0.95, skin, 0, -M.fore * 0.28, 0, 8, 6), 1, 1.8, 1));
    const hand = joint(fo, 0, -M.fore - 0.03, 0);
    hand.add(box(0.072 + 0.01 * P.muscle, 0.08, 0.075, skin));
    hand.add(box(0.025, 0.05, 0.03, skin, side * -0.03, 0.0, 0.045));                                       // duim
    return { sh: up, el: fo, hand, up, fo };
  };
  rig.R = arm(1, "R"); rig.L = arm(-1, "L");

  // benen
  const leg = (side, key) => {
    const hp = joint(hips, side * M.hipX, -0.02, 0);
    const th = new THREE.Group(); hp.add(th);
    rig.parts.th[key].push(add(th, cyl(M.legR * 1.25, M.legR, M.thigh, skin, 0, -M.thigh / 2, 0, 9)));
    rig.parts.th[key].push(add(th, ball(M.legR * 1.05, skin, 0, -M.thigh * 0.4, M.legR * 0.25, 8, 6), 1, 2.2, 1));
    const kn = joint(th, 0, -M.thigh, 0); const sh = new THREE.Group(); kn.add(sh);
    rig.parts.sh[key].push(add(sh, cyl(M.legR * 0.95, M.legR * 0.72, M.shin, skin, 0, -M.shin / 2, 0, 9)));
    rig.parts.sh[key].push(add(sh, ball(M.legR * 0.95, skin, 0, -M.shin * 0.28, -M.legR * 0.3, 8, 6), 1, 2.1, 1)); // kuit
    const foot = joint(sh, 0, -M.shin, 0);
    rig.parts.foot[key].push(foot.add(box(0.09, 0.06, 0.2, skin, 0, -0.015, 0.05)) && foot.children.at(-1));
    return { hip: th, knee: sh, foot, th, sh };
  };
  rig.Rl = leg(1, "R"); rig.Ll = leg(-1, "L");

  rig.weapon = new THREE.Group(); rig.R.hand.add(rig.weapon);
  rig.shield = new THREE.Group(); rig.L.hand.add(rig.shield);
  return rig;
}
