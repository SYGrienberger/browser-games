// Het lichaam: huid, hoofd en ledematen, met de losse delen (rig.parts) waar de lagen op passen.
import * as THREE from "three";
import { mat } from "../pixel.js";
import { shade, C, mesh, box, cyl, ball, joint, add } from "./bouw.js";
import { vorm } from "./vormen.js";
import { STIJL, measure } from "./maten.js";
import { bouwGezicht, tekenGezicht, tekenLijf } from "./gezicht.js";

export function buildBody(P) {
  const M = measure(P), seg = STIJL.hoek;
  const skinC = P.skin, skin = mat(skinC), skinD = mat(shade(skinC, 0.82));
  const root = new THREE.Group(); root.scale.setScalar(STIJL.schaal);
  const hips = joint(root, 0, M.hipY, 0);
  const rig = { root, hips, M, P, parts: { torso: [], chest: [], belly: [], traps: [], up: { R: [], L: [] }, fo: { R: [], L: [] }, th: { R: [], L: [] }, sh: { R: [], L: [] }, foot: { R: [], L: [] } }, details: [], brows: [], rokken: [], doeken: [], flags: {} };

  // romp: smalle taille, brede borstkas, afgeronde schouders
  const torso = joint(hips, 0, 0, 0); rig.torso = torso;
  const T = M.torsoH, w = M.waistR / M.chestR;
  rig.parts.chest.push(add(torso, mesh(vorm(T, M.chestR, [[0, 0], [0.001, w * 1.02], [0.15, w], [0.3, w * 0.7 + 0.3], [0.48, w * 0.35 + 0.63], [0.66, 1], [0.8, 1.02], [0.9, 0.96], [0.97, 0.78], [1.04, 0.4], [1.05, 0]], seg + 4), skin, 0, T * 0.5 + 0.07, 0), 1, 1, M.depth));
  if (M.bellyR) rig.parts.belly.push(add(torso, ball(M.bellyR, skin, 0, M.bellyY, M.bellyZ, 14, 10), 1.25, 1.0, 0.85));
  const pr = (0.055 + 0.04 * P.muscle) * STIJL.borst;
  for (const sx of [-1, 1]) rig.details.push(add(torso, ball(pr, skin, sx * M.chestR * 0.42, T * 0.82, M.chestR * M.depth * 0.72), 1.15, 0.72, 0.55));
  if (P.belly < 0.4) for (let r = 0; r < 2; r++) for (const sx of [-1, 1]) rig.details.push(add(torso, ball(0.036 * STIJL.borst, skin, sx * 0.042, T * (0.52 - r * 0.15), M.front(T * (0.5 - r * 0.15)) * 0.92), 1, 0.8, 0.5));
  rig.pelvis = add(torso, cyl(M.waistR * 1.02, M.hipX + M.legR * 1.05, 0.16, mat(C.linen), 0, -0.0, 0, 14), 1, 1, 0.74);

  // hoofd
  const neck = joint(torso, 0, M.neckY - 0.06, 0);
  neck.add(cyl(M.neckR, M.neckR * 1.2, 0.16, skinD, 0, 0.02, 0, 8));
  for (const sx of [-1, 1]) { const t = add(torso, ball(1, skin, sx * (M.neckR + 0.04), M.neckY - 0.09, -0.015, 9, 6), 0.1 * STIJL.borst, 0.045 + 0.03 * P.muscle, 0.075); t.rotation.z = sx * -0.35; rig.parts.traps.push(t); }
  rig.parts.torso.push(...rig.parts.chest, ...rig.parts.belly, ...rig.parts.traps);
  const head = joint(neck, 0, 0.17 * M.headS / 1.25 + 0.015, 0.012); rig.head = head;
  const face = new THREE.Group(); head.add(face); rig.face = face;
  head.scale.set(M.headS * P.gezicht.hx, M.headS * P.gezicht.hy, M.headS);
  const e = STIJL.pixel / (M.headS * STIJL.schaal);      // één beeldpixel in de maten van het hoofd
  bouwGezicht(rig, P, e); tekenGezicht(rig, P, e);

  // armen: R = wapenarm, L = schildarm
  const arm = (side, key) => {
    const sh = joint(torso, side * M.shoulderX, T * 1.0, 0);
    const up = new THREE.Group(); sh.add(up); const b = 0.05 * P.muscle;
    rig.parts.up[key].push(add(up, mesh(vorm(M.upper + M.armR * 1.6, M.armR, [[0, 0], [0.02, 0.85], [0.2, 0.92], [0.4, 1.1 + b], [0.55, 1.02], [0.72, 1.18 + b], [0.86, 1.08 + b], [0.95, 0.66], [1, 0]], seg), skin, 0, -M.upper / 2 + M.armR * 0.4, 0)));
    const el = joint(up, 0, -M.upper, 0); const fo = new THREE.Group(); el.add(fo);
    rig.parts.fo[key].push(add(fo, mesh(vorm(M.fore + M.armR * 0.6, M.armR, [[0, 0], [0.01, 0.72], [0.25, 0.76], [0.55, 1.0], [0.75, 1.12], [0.92, 0.95], [1, 0]], seg), skin, 0, -M.fore / 2 + M.armR * 0.3, 0)));
    const hand = joint(fo, 0, -M.fore - 0.03, 0), vuist = new THREE.Group(); vuist.scale.setScalar(STIJL.hand); hand.add(vuist);
    vuist.add(box(0.07, 0.075, 0.072, skin)); vuist.add(box(0.074, 0.02, 0.03, skinD, 0, -0.02, 0.026));
    vuist.add(box(0.028, 0.05, 0.03, skin, side * -0.03, 0.0, 0.045));
    return { sh: up, el: fo, hand, up, fo };
  };
  rig.R = arm(1, "R"); rig.L = arm(-1, "L");

  // benen
  const leg = (side, key) => {
    const hp = joint(hips, side * M.hipX, -0.02, 0);
    const th = new THREE.Group(); hp.add(th);
    rig.parts.th[key].push(add(th, mesh(vorm(M.thigh + M.legR * 0.8, M.legR, [[0, 0], [0.04, 0.82], [0.14, 0.95], [0.35, 1.05], [0.6, 1.2], [0.85, 1.14], [1, 0.8]], seg), skin, 0, -M.thigh / 2 - M.legR * 0.2, 0)));
    const kn = joint(th, 0, -M.thigh, 0); const sh = new THREE.Group(); kn.add(sh);
    rig.parts.sh[key].push(add(sh, mesh(vorm(M.shin + M.legR * 0.5, M.legR, [[0, 0], [0.01, 0.66], [0.2, 0.68], [0.42, 0.86], [0.64, 1.06], [0.8, 1.02], [0.93, 0.88], [1, 0]], seg), skin, 0, -M.shin / 2 + M.legR * 0.25, -M.legR * 0.06)));
    const foot = joint(sh, 0, -M.shin - 0.01, 0); foot.scale.set(STIJL.voet, 1 + (STIJL.voet - 1) * 0.5, STIJL.voet);
    // voet: hak recht, wreef schuin, neus rond
    const fg = new THREE.BoxGeometry(0.09, 0.075, 0.2, 2, 1, 3), p = fg.attributes.position;
    for (let i = 0; i < p.count; i++) { const z = p.getZ(i); if (z > 0.09) { p.setX(i, p.getX(i) * 0.75); } if (p.getY(i) > 0 && z > 0) p.setY(i, 0.0375 - (z > 0.09 ? 0.035 : 0.008)); }
    fg.computeVertexNormals();
    const v = mesh(fg, skin, 0, -0.012, 0.045); foot.add(v); rig.parts.foot[key].push(v);
    return { hip: th, knee: sh, foot, th, sh };
  };
  rig.Rl = leg(1, "R"); rig.Ll = leg(-1, "L");

  tekenLijf(rig, P);

  rig.weapon = new THREE.Group(); rig.weapon.scale.set(STIJL.wapenD, STIJL.wapen, STIJL.wapenD); rig.R.hand.add(rig.weapon);
  rig.shield = new THREE.Group(); rig.L.hand.add(rig.shield);
  rig.ver = new THREE.Group(); torso.add(rig.ver); rig.koker = new THREE.Group(); torso.add(rig.koker);   // afstandswapen (afstand.js)
  return rig;
}
