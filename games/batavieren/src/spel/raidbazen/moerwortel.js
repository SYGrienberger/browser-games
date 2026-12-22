// Moerwortel: het model. Wat een model moet teruggeven, staat in ../raidbazen.js.
import { BOUW } from "../figuur.js";
import { keten, groep, draai, HOUT, HOUTD, MODDER, MOS } from "./delen.js";

const { mat, nummerDeel, box, cyl, ball, cone, joint, add, D } = BOUW;

export function moerwortel() {
  const root = groep(), m = mat(MODDER), md = mat("#33281f"), h = mat(HOUT), hd = mat(HOUTD), mos = mat(MOS), mosL = mat("#86ad45"), licht = mat("#d2ff5a"), riet = mat("#a08a4a");
  const lijf = joint(root, 0, 1.12, 0);
  add(lijf, ball(0.5, m, 0, 0.12, 0, 14, 10), 1.05, 0.8, 0.85);
  const romp = joint(lijf, 0, 0.2, 0);
  add(romp, ball(0.62, m, 0, 0.5, 0, 16, 12), 1.15, 1.02, 0.86); add(romp, ball(0.45, md, 0, 0.88, -0.22, 12, 9), 1.45, 0.85, 1);
  // wortels die om de romp groeien, en een gloeiend hart
  for (const [x, y, z, r, a, b] of [[0.3, 0.4, 0.44, 0.07, 0.25, 0.5], [-0.34, 0.45, 0.42, 0.08, 0.2, -0.45], [0.08, 0.2, 0.5, 0.06, 0.1, 1.2], [-0.12, 0.78, 0.46, 0.06, -0.35, 1.0], [0.52, 0.55, 0.2, 0.09, 0.1, 0.1], [-0.55, 0.5, 0.2, 0.09, 0.1, -0.1]]) romp.add(draai(cyl(r * 0.7, r, 0.8, h, x, y, z, 7), a, 0, b));
  add(romp, ball(0.13, licht, 0.02, 0.5, 0.5, 8, 6), 1, 1.2, 0.5);
  for (const [x, y, z, r] of [[0.58, 1.0, -0.05, 0.27], [-0.6, 1.02, -0.05, 0.3], [0, 1.2, -0.35, 0.3], [0.3, 0.75, -0.5, 0.24], [-0.3, 0.05, 0.36, 0.14]]) { add(romp, ball(r, mos, x, y, z, 10, 7), 1.15, 0.5, 1); add(romp, ball(r * 0.6, mosL, x, y + r * 0.26, z + 0.02, 8, 6), 1.1, 0.5, 1); }
  for (let i = 0; i < 9; i++) { const x = -0.6 + i * 0.15; romp.add(draai(cyl(0.012, 0.016, 0.45 + (i % 3) * 0.14, riet, x, 1.35, -0.4, 5), -0.3, 0, -x * 0.5)); if (i % 2) romp.add(draai(cyl(0.03, 0.03, 0.12, hd, x + x * 0.15, 1.62, -0.49, 6), -0.3, 0, -x * 0.5)); }
  const kop = joint(romp, 0, 0.98, 0.42);
  add(kop, ball(0.25, h, 0, 0.06, 0, 12, 9), 1, 1.05, 0.95); kop.add(box(0.36, 0.1, 0.16, hd, 0, 0.14, 0.17));
  for (const s of [-1, 1]) {
    kop.add(box(0.085, 0.05, 0.05, licht, s * 0.1, 0.06, 0.225));
    const t = keten(draai(joint(kop, s * 0.13, 0.22, -0.02), -0.15, 0, -s * 0.75), 4, 0.17, (g, i) => { g.rotation.z = s * 0.2; g.rotation.x = 0.16; g.add(cyl(0.045 - i * 0.009, 0.06 - i * 0.009, 0.18, h, 0, 0.09, 0, 6)); if (i) g.add(draai(cone(0.034, 0.3, h, -s * 0.1, 0.13, 0.05, 5), 0.5, 0, s * 0.9)); });
    t[3].add(cone(0.02, 0.2, h, 0, 0.24, 0, 5)); add(t[2], ball(0.045, mos, 0, 0.02, 0, 6, 5), 1.3, 0.6, 1.3);
  }
  const kaak = joint(kop, 0, -0.06, 0.06); kaak.add(box(0.27, 0.12, 0.24, h, 0, -0.06, 0.06)); add(kaak, box(0.2, 0.02, 0.2, md, 0, 0.005, 0.07));
  for (let i = 0; i < 6; i++) kaak.add(draai(cone(0.03, 0.3 + (i % 2) * 0.12, i % 2 ? hd : h, -0.11 + i * 0.045, -0.24, 0.12, 5), Math.PI));
  const arm = (s) => {
    const sh = joint(romp, s * 0.68, 0.84, 0.05); add(sh, ball(0.27, m, 0, 0, 0, 10, 8), 1, 1, 1); add(sh, ball(0.24, mos, 0, 0.12, -0.02, 9, 6), 1.15, 0.6, 1.1);
    sh.add(cyl(0.17, 0.19, 0.7, h, 0, -0.38, 0, 9)); sh.add(draai(cyl(0.05, 0.06, 0.7, hd, 0.1, -0.38, 0.1, 6), 0, 0, 0.25));
    const el = joint(sh, 0, -0.74, 0); add(el, ball(0.2, hd, 0, 0, 0, 9, 7)); el.add(cyl(0.21, 0.27, 0.62, m, 0, -0.33, 0, 10));
    for (const [x, z, r] of [[0.16, 0.14, 0.2], [-0.17, 0.1, -0.2], [0, -0.2, 0.05]]) el.add(draai(cyl(0.05, 0.07, 0.66, h, x, -0.33, z, 6), 0, 0, r));
    const hand = joint(el, 0, -0.74, 0); add(hand, ball(0.3, m, 0, 0, 0, 11, 8), 1, 0.95, 1);
    for (let i = 0; i < 4; i++) hand.add(draai(cone(0.075, 0.34, i % 2 ? h : hd, -0.19 + i * 0.125, -0.2, 0.13, 6), 2.7, 0, 0));
    return { sh, el, hand };
  };
  const R = arm(1), L = arm(-1);
  const been = (s) => {
    const hip = joint(lijf, s * 0.32, -0.08, 0); hip.add(cyl(0.21, 0.23, 0.56, m, 0, -0.26, 0, 10)); hip.add(draai(cyl(0.05, 0.07, 0.55, h, s * 0.12, -0.26, 0.15, 6), 0, 0, -s * 0.2));
    const knie = joint(hip, 0, -0.52, 0); knie.add(cyl(0.22, 0.31, 0.5, h, 0, -0.24, 0, 10));
    for (let i = 0; i < 7; i++) { const a = (i / 7) * 6.28; knie.add(draai(cone(0.09, 0.4, i % 2 ? hd : h, Math.sin(a) * 0.32, -0.46, Math.cos(a) * 0.32, 5), Math.cos(a) * 1.35, 0, -Math.sin(a) * 1.35)); }
    return { hip, knie };
  };
  const Rl = been(1), Ll = been(-1);
  nummerDeel(root, 1); nummerDeel(romp, 2); nummerDeel(kop, 3); nummerDeel(R.sh, 4); nummerDeel(L.sh, 6); nummerDeel(Rl.hip, 7); nummerDeel(Ll.hip, 8);
  return {
    root, naam: "Moerwortel", x: 1.35, voor: 0.62, hoog: 1.45, breed: 1.5, vuist: R.hand, vuistL: L.hand, mond: kaak,
    rust: { x: 0, y: 0, lean: 10, draai: 0, kop: 0, kaak: 4, R: [-22, 14, -38], L: [-22, 14, -38], Rl: [-8, 12], Ll: [12, 10], g: 1 },
    raak: { lean: -12, kop: -14, kaak: 26, R: [10, 30, -30], L: [0, 34, -40] },
    adem: (p, t) => { p.lean += Math.sin(t * 1.7) * 1.8; p.R[0] += Math.sin(t * 1.7) * 3; p.L[0] -= Math.sin(t * 1.7) * 3; p.kop += Math.sin(t * 0.9) * 4; },
    zet(p) {
      root.position.y = p.y; root.scale.setScalar(p.g); romp.rotation.set(p.lean * D, p.draai * D, 0); kop.rotation.x = (p.kop - p.lean * 0.6) * D; kaak.rotation.x = p.kaak * D;
      for (const [A, a, s] of [[R, p.R, 1], [L, p.L, -1]]) { A.sh.rotation.set(a[0] * D, 0, s * a[1] * D); A.el.rotation.x = a[2] * D; }
      let laag = 0; for (const [B, b] of [[Rl, p.Rl], [Ll, p.Ll]]) { B.hip.rotation.x = b[0] * D; B.knie.rotation.x = b[1] * D; laag = Math.max(laag, 0.52 * Math.cos(b[0] * D) + 0.6 * Math.cos((b[0] + b[1]) * D)); }
      lijf.position.y = laag + 0.08;
    },
  };
}
