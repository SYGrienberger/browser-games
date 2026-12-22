// Nidhögg: het model. Wat een model moet teruggeven, staat in ../raidbazen.js.
import { BOUW } from "../figuur.js";
import { keten, groep, draai } from "./delen.js";

const { THREE, mat, nummerDeel, box, cyl, ball, cone, joint, add, D } = BOUW, V = THREE.Vector3;

export function nidhogg() {
  const K = "#7e2620", huid = mat(K), donker = mat("#521a1c"), licht = mat("#b5432c"), buik = mat("#e0a14c"), buikD = mat("#b8762f"), hoorn = mat("#eadfc4"), oog = mat("#ffe24a"), zwart = mat("#1b1012"), vlies = mat("#c2562e", null, THREE.DoubleSide), heet = mat("#fff0a0");
  const root = groep(), lijf = joint(root, 0, 1.28, 0);
  add(lijf, ball(0.5, huid, 0, 0.02, 0.42, 14, 10), 1.1, 1.08, 1.35); add(lijf, ball(0.44, huid, 0, -0.02, -0.4, 14, 10), 0.98, 0.95, 1.5);
  for (let i = 0; i < 6; i++) add(lijf, ball(0.36, i % 2 ? buik : buikD, 0, -0.2 + (i === 5 ? 0.12 : 0), -0.6 + i * 0.3, 10, 7), 0.95, 0.85, 0.55);
  for (let i = 0; i < 9; i++) { const z = 0.85 - i * 0.22; lijf.add(draai(cone(0.075, 0.34 - Math.abs(i - 3) * 0.02, licht, 0, 0.55 - Math.abs(z) * 0.09, z, 4), -0.35)); }
  const hart = add(lijf, ball(0.2, heet, 0, -0.08, 0.98, 9, 7), 1, 1.2, 0.6);
  const poot = (x, z, achter) => {
    const heup = joint(lijf, x, -0.12, z); add(heup, ball(achter ? 0.29 : 0.22, huid, 0, -0.08, 0, 10, 8), 0.75, 1.25, 1.1);
    heup.add(cyl(0.15, 0.1, 0.5, huid, 0, -0.32, 0, 9)); const knie = joint(heup, 0, -0.56, 0);
    knie.add(cyl(0.11, 0.085, 0.54, donker, 0, -0.26, 0, 9)); if (achter) knie.add(draai(cone(0.05, 0.2, hoorn, 0, 0, -0.12, 5), -1.9));
    const voet = joint(knie, 0, -0.56, 0); add(voet, ball(0.14, donker, 0, 0.02, 0.06, 8, 6), 1, 0.6, 1.4);
    for (const dx of [-0.09, 0, 0.09]) voet.add(draai(cone(0.038, 0.2, hoorn, dx, 0, 0.29, 5), 1.75)); return { heup, knie, voet };
  };
  const P = { vr: poot(0.4, 0.62), vl: poot(-0.4, 0.62), ar: poot(0.36, -0.68, true), al: poot(-0.36, -0.68, true) };
  const nek = keten(joint(lijf, 0, 0.2, 0.86), 7, 0.23, (g, i) => { const r = 0.27 - i * 0.021; g.add(cyl(r * 0.92, r, 0.27, huid, 0, 0.12, 0, 10)); add(g, ball(r * 0.8, i % 2 ? buik : buikD, 0, 0.11, r * 0.42, 8, 6), 0.95, 0.75, 0.8); g.add(draai(cone(0.055, 0.24, licht, 0, 0.14, -r * 1.05, 4), -1)); });
  const kop = nek.eind; add(kop, ball(0.21, huid, 0, 0.08, 0.04, 11, 8), 1, 0.95, 1.15); kop.add(draai(cyl(0.11, 0.18, 0.46, huid, 0, 0.07, 0.38, 6), 1.5)); add(kop, ball(0.105, huid, 0, 0.1, 0.6, 8, 6), 1, 0.7, 0.8);
  for (const s of [-1, 1]) {
    kop.add(draai(box(0.09, 0.05, 0.24, donker, s * 0.13, 0.2, 0.2), 0.25, 0, -s * 0.4)); kop.add(box(0.05, 0.055, 0.09, oog, s * 0.165, 0.125, 0.2)); kop.add(box(0.055, 0.055, 0.025, zwart, s * 0.167, 0.125, 0.215)); kop.add(box(0.03, 0.03, 0.03, zwart, s * 0.05, 0.16, 0.65));
    keten(draai(joint(kop, s * 0.13, 0.2, -0.08), -1.0, 0, -s * 0.35), 3, 0.17, (g, i) => { g.rotation.x = 0.28; g.add(cyl(0.045 - i * 0.015, 0.058 - i * 0.015, 0.19, hoorn, 0, 0.09, 0, 6)); }); kop.add(draai(cone(0.04, 0.24, hoorn, s * 0.2, 0.05, -0.1, 5), -1.8, 0, -s * 0.5));
    for (let i = 0; i < 4; i++) kop.add(draai(cone(0.022, 0.1, hoorn, s * (0.12 - i * 0.012), -0.02, 0.3 + i * 0.1, 4), Math.PI));
  }
  const kaak = joint(kop, 0, -0.04, 0.08); kaak.add(draai(box(0.22, 0.08, 0.54, donker, 0, -0.05, 0.26), 0)); kaak.add(box(0.12, 0.03, 0.44, mat("#d23c40"), 0, 0.0, 0.24)); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) kaak.add(cone(0.02, 0.09, hoorn, s * 0.095, 0.02, 0.18 + i * 0.1, 4));
  const staart = keten(draai(joint(lijf, 0, 0, -0.98), -Math.PI / 2), 10, 0.25, (g, i) => { const r = 0.27 - i * 0.024; g.add(cyl(r * 0.88, r, 0.29, i % 2 ? huid : donker, 0, 0.12, 0, 9)); g.add(draai(cone(0.05, 0.2, licht, 0, 0.12, r * 1.1, 4), 1)); });
  add(staart.eind, cone(0.2, 0.42, licht, 0, 0.12, 0, 4), 1, 1, 0.35);
  // vleugels: vouw 1 = tegen het lijf, 0 = wijd open; til = omhoog (graden)
  const vleugel = (s) => {
    const sch = joint(lijf, s * 0.32, 0.4, 0.42), til = groep(), zw = groep(), arm = groep(); sch.add(til); til.add(zw); zw.add(arm); arm.scale.x = s;
    const bot = (a, b, r) => { const v = new V(...b).sub(new V(...a)), c = cyl(r * 0.6, r, v.length(), donker, 0, 0, 0, 6); c.position.copy(new V(...a).add(v.clone().multiplyScalar(0.5))); c.quaternion.setFromUnitVectors(new V(0, 1, 0), v.normalize()); arm.add(c); };
    const E = [0.75, 0.22, 0.2], W = [1.35, 0.1, 0.5], T = [[2.35, -0.1, 0.15], [2.1, -0.12, -0.65], [1.55, -0.14, -1.15], [0.85, -0.12, -1.3]];
    bot([0, 0, 0], E, 0.085); bot(E, W, 0.065); for (const t of T) bot(W, t, 0.036); arm.add(draai(cone(0.045, 0.2, hoorn, 1.37, 0.14, 0.6, 5), 1.2));
    // het vlies hangt een beetje in tussen de vingers
    const pos = [], drie = (a, b, c) => pos.push(...a, ...b, ...c), mid = (a, b) => { const m = [0, 1, 2].map((i) => (a[i] + b[i]) / 2); return m.map((v, i) => v + (W[i] - v) * 0.14); };
    for (let i = 0; i < 3; i++) { const m = mid(T[i], T[i + 1]); drie(W, T[i], m); drie(W, m, T[i + 1]); } const m = mid(T[3], [0, -0.05, -0.75]); drie(W, T[3], m); drie(W, m, E); drie(E, m, [0, 0, 0]); drie(m, [0, -0.05, -0.75], [0, 0, 0]);
    const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute("uv", new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); geo.computeVertexNormals(); arm.add(new THREE.Mesh(geo, vlies)); return { sch, til, zw, arm, s };
  };
  const Vr = vleugel(1), Vl = vleugel(-1);
  nummerDeel(root, 1); [P.vr, P.vl, P.ar, P.al].forEach((p, i) => nummerDeel(p.heup, i + 2)); nek.forEach((g, i) => nummerDeel(g, 6)); nummerDeel(kop, 7); nummerDeel(staart[0], 8); nummerDeel(Vr.sch, 9); nummerDeel(Vl.sch, 5);
  return {
    root, naam: "Nidhögg", x: 1.75, voor: 0.55, hoog: 1.15, breed: 2.6, mond: joint(kop, 0, 0, 0.75), bek: kaak, klauw: P.vr.voet,
    rust: { x: 0, y: 0, lean: -4, n: [6, 26, -8], kop: 0, kaak: 6, vouw: 0.85, til: 34, vr: [-6, 8], vl: [12, 6], ar: [16, -30], al: [-2, -22], st: [-7, 5, 4], heet: 0 },
    raak: { n: [-14, 20, -14], kop: -18, kaak: 30, vouw: 0.45, til: 55, lean: -12 },
    adem: (p, t) => { const s = Math.sin(t * 1.5); p.n[0] += s * 1.4; p.n[1] -= s * 1.8; p.til += s * 3; p.st[2] += Math.sin(t * 1.1) * 4; p.kaak += 2 + s * 2; },
    zet(p, t = 0) {
      root.position.y = p.y; lijf.rotation.x = p.lean * D; let som = p.lean;
      nek.forEach((g, i) => { const a = i < 2 ? p.n[0] : i < 5 ? p.n[1] : p.n[2]; som += a; g.rotation.x = a * D; });
      kop.rotation.x = (p.kop - som + 6) * D; kaak.rotation.x = p.kaak * D; hart.visible = p.heet > 0.5;
      for (const v of [Vr, Vl]) { v.zw.rotation.y = v.s * p.vouw * 1.3; v.til.rotation.z = v.s * p.til * D; }
      for (const k of ["vr", "vl", "ar", "al"]) { P[k].heup.rotation.x = (p[k][0] - p.lean) * D; P[k].knie.rotation.x = -p[k][1] * D; P[k].voet.rotation.x = -(p[k][0] - p[k][1]) * D; }
      staart.forEach((g, i) => { g.rotation.x = (i < 3 ? p.st[0] : p.st[1]) * D; g.rotation.z = (p.st[2] + Math.sin(t * 1.4 - i * 0.5) * 2) * D; });
    },
  };
}
