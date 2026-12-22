// De modellen van de vier raidbazen (hun aanvallen: baasaanvallen.js, het toneel: kern/baastoneel.js).
// Nog niet in het spel: zie docs/raidbazen.md. Elke baas: { root, zet(p, t) (houding als losse getallen), rust (houding), raak (stukje
// houding als hij geraakt wordt), mond/vuist (punten voor effecten), los (delen die los in de wereld staan) }.
// Kijkt naar +z, voeten op y = 0. Zelfde bouwstenen als de vechters in het spel.
import { BOUW, buildFigure, applyPose, POSES, gloed } from "./figuur.js";
const { THREE, mat, nummerDeel, box, cyl, ball, cone, joint, add, D } = BOUW, V = THREE.Vector3;
const groep = () => new THREE.Group();
const punt = (o, x, y, z) => joint(o, x, y, z);
const draai = (o, x = 0, y = 0, z = 0) => { o.rotation.set(x, y, z); return o; };

// Een ketting van schakels langs +y; schakel(g, i) kleedt hem aan.
export function keten(ouder, n, lang, schakel) {
  const k = []; let g = ouder;
  for (let i = 0; i < n; i++) { g = joint(g, 0, i ? lang : 0, 0); schakel(g, i); k.push(g); }
  k.eind = joint(g, 0, lang, 0); return k;
}
const HOUT = "#5d4027", HOUTD = "#3d2a1c", MODDER = "#4a3a2a", MOS = "#5f8a34";

// Een wortel die uit de grond komt: groei 0..1, krul in graden per schakel.
export function wortel(dik = 0.085, n = 8) {
  const g = groep(), h = mat(HOUT), d = mat(HOUTD), k = keten(g, n, 0.19, (s, i) => {
    const r = dik * (1 - i / (n + 0.6)); s.add(cyl(r * 0.86, r, 0.21, i % 3 === 2 ? d : h, 0, 0.1, 0, 7));
    if (i % 2) s.add(draai(cone(r * 0.4, 0.13, d, r * 0.9, 0.1, 0, 5), 0, 0, -1));
  });
  nummerDeel(g, 5); g.visible = false;
  g.zet = (groei, krul) => { g.visible = groei > 0.02; g.position.y = -(1 - groei) * n * 0.19; k.forEach((s, i) => { s.rotation.x = krul * D * (0.4 + i / n); }); };
  return g;
}

// ---------------------------------------------------------------- Moerwortel
function moerwortel() {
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

// ---------------------------------------------------------------- de Wadworm
const WORM = "#3f6f86", WORMD = "#2a4a62", WORML = "#6aa3ae", BUIK = "#e2cfa8";
function ring(g, r, i, vin) {
  const a = mat(i % 2 ? WORM : WORMD);
  g.add(cyl(r * 0.94, r, 0.27, a, 0, 0.13, 0, 14)); g.add(cyl(r * 1.05, r * 1.05, 0.06, mat(WORML), 0, 0.02, 0, 14));
  add(g, ball(r * 0.8, mat(BUIK), 0, 0.13, r * 0.42, 10, 7), 0.95, 0.19 / r, 0.8);
  if (vin) g.add(draai(cone(r * 0.32, r * 1.1, mat("#d0603a"), 0, 0.2, -r * 1.15, 4), -0.75));
  for (const s of [-1, 1]) g.add(draai(cone(r * 0.12, r * 0.55, mat(BUIK), s * r * 1.08, 0.08, 0.02, 5), 0, 0, -s * 1.9));
}
function wadworm() {
  const root = groep(), lijf = joint(root, 0, 0, 0);
  const k = keten(lijf, 13, 0.25, (g, i) => ring(g, 0.4 - i * 0.012, i, i > 1));
  const kop = k.eind; add(kop, ball(0.33, mat(WORMD), 0, 0.02, 0, 14, 9), 1.05, 0.75, 1.05);
  kop.add(cyl(0.25, 0.28, 0.06, mat("#8a2438"), 0, 0.2, 0, 14)); kop.add(cyl(0.15, 0.17, 0.05, mat("#3a0d1c"), 0, 0.23, 0, 12));
  for (let i = 0; i < 10; i++) { const a = (i / 10) * 6.28; kop.add(draai(cone(0.03, 0.13, mat("#f4ecd4"), Math.sin(a) * 0.2, 0.26, Math.cos(a) * 0.2, 4), -Math.cos(a) * 0.5, 0, Math.sin(a) * 0.5)); }
  // vijf kaken als een bloem
  const kaken = [0, 1, 2, 3, 4].map((i) => {
    const o = groep(); o.rotation.y = (i / 5) * 6.283 + 0.63; kop.add(o); const j = joint(o, 0, 0.14, 0.27);
    add(j, cone(0.2, 0.5, mat(i % 2 ? WORM : WORMD), 0, 0.22, 0.02, 7), 1, 1, 0.4); add(j, cone(0.14, 0.42, mat("#c2495a"), 0, 0.2, -0.045, 6), 1, 1, 0.4);
    for (const s of [-1, 1]) for (const y of [0.1, 0.23]) j.add(draai(cone(0.024, 0.12, mat("#f4ecd4"), s * (0.13 - y * 0.25), y, -0.09, 4), -1.2));
    j.add(draai(cone(0.035, 0.16, mat("#f4ecd4"), 0, 0.46, -0.04, 5), -0.35)); return j;
  });
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) kop.add(box(0.05, 0.05, 0.05, mat(i ? "#ffd23c" : "#fff2a0"), s * 0.33, -0.03 - i * 0.1, 0.12 - i * 0.07));
  for (const s of [-1, 1]) keten(draai(joint(kop, s * 0.26, 0.02, -0.2), -0.6, 0, -s * 0.7), 4, 0.17, (g, i) => { g.rotation.x = -0.2; g.add(cyl(0.02 - i * 0.004, 0.026 - i * 0.004, 0.18, mat("#d0603a"), 0, 0.09, 0, 5)); });
  nummerDeel(lijf, 1); k.forEach((g, i) => nummerDeel(g, 1 + (i % 4))); nummerDeel(kop, 6); kaken.forEach((j, i) => nummerDeel(j, 7 + (i % 3)));
  // de staart komt ergens anders uit het slik
  const staart = groep(), st = keten(staart, 11, 0.24, (g, i) => ring(g, 0.25 - i * 0.019, i, true)); st.eind.add(add(groep(), cone(0.2, 0.5, mat("#d0603a"), 0, 0.2, 0, 4), 1, 1, 0.3)); st.forEach((g, i) => nummerDeel(g, 2 + (i % 4)));
  return {
    root, los: [staart], naam: "De Wadworm", x: 1.45, voor: 0.85, hoog: 1.0, breed: 1.1, mond: joint(kop, 0, 0.4, 0), staartpunt: st.eind,
    rust: { x: 0, y: -0.1, b: [-7, 2, 20], zij: 0, kop: 14, kaak: 0.12, s: [0.75, -2.9, 6, 0] },      // s: x, y, krul, kant
    raak: { b: [-13, -4, 24], kop: -20, kaak: 0.9 },
    adem: (p, t) => { p.b[0] += Math.sin(t * 1.3) * 1.2; p.b[1] += Math.sin(t * 1.3 - 1) * 1.4; p.b[2] += Math.sin(t * 1.3 - 2) * 1.8; p.zij += Math.sin(t * 0.8) * 1.5; p.kaak += 0.07 + Math.sin(t * 2.2) * 0.07; },
    zet(p, t = 0) {
      root.position.y = p.y; k.forEach((g, i) => { g.rotation.x = (i < 4 ? p.b[0] : i < 9 ? p.b[1] : p.b[2]) * D; g.rotation.z = p.zij * D; }); kop.rotation.x = p.kop * D;
      for (const j of kaken) j.rotation.x = (p.kaak * 1.15 - 0.42);
      staart.visible = p.s[1] > -2.8; staart.position.set(p.s[0], p.s[1], -0.2); staart.rotation.y = -1.57; st.forEach((g, i) => { g.rotation.x = (p.s[2] + Math.sin(t * 3 - i * 0.6) * 2) * D; g.rotation.z = p.s[3] * D; });
    },
  };
}

// ---------------------------------------------------------------- Nidhögg
function nidhogg() {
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

// ---------------------------------------------------------------- Magusanus
export function reuzenknots() { const g = groep(), h = mat("#6a4424"), d = mat("#40281a"), i = mat("#e8b53c"); g.add(cyl(0.12, 0.04, 0.8, h, 0, 0.38, 0, 9)); add(g, ball(0.125, h, 0, 0.79, 0, 9, 7), 1, 0.8, 1); g.add(cyl(0.05, 0.05, 0.12, d, 0, -0.02, 0, 8)); for (const y of [0.42, 0.68]) g.add(cyl(0.112 + (y - 0.42) * 0.08, 0.105 + (y - 0.42) * 0.08, 0.05, i, 0, y, 0, 10)); for (let n = 0; n < 9; n++) { const a = n * 2.1; g.add(draai(cone(0.03, 0.1, i, Math.sin(a) * 0.13, 0.5 + (n % 3) * 0.11, Math.cos(a) * 0.13, 5), Math.cos(a) * 1.5, 0, -Math.sin(a) * 1.5)); } nummerDeel(g, 6); return g; }
function magusanus() {
  const root = groep(), rig = buildFigure({ ch: { huid: 3, lengte: 2, buik: 0, schouders: 2 }, haar: { id: "lang", kleur: "#d8d0bc" }, baard: { id: "lang" }, boven: { id: "bloot" }, onder: { id: "rok", kleur: "#7a2f2a" }, schoenen: { id: "sandalen" }, sieraad: { id: "beide" }, armen: { id: "manica" }, benen: { id: "ocreae" }, wapen: { id: "geen" }, schild: { id: "geen" } });
  const G = 1.5; root.add(rig.root); root.scale.setScalar(G);
  const knots = reuzenknots(); rig.weapon.add(knots); const goud = mat("#f0c040"), oog = mat("#d8f4ff");
  const krans = groep(); for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.28; krans.add(draai(cone(0.022, 0.09, goud, Math.sin(a) * 0.135, 0.1, Math.cos(a) * 0.135, 4), 0.5, a, 0)); } rig.head.add(krans);
  const ogen = groep(); for (const s of [-1, 1]) ogen.add(box(0.034, 0.022, 0.03, oog, s * 0.042, 0.02, 0.125)); rig.head.add(ogen);
  // Hercules: de huid van de Nemeïsche leeuw
  const lh = mat("#d99a3c"), lm = mat("#9a5a22"), lw = mat("#f6ead0"), leeuw = groep(), cape = groep(), nek = joint(rig.head, 0, 0, 0); nek.add(leeuw); rig.torso.add(cape);
  add(leeuw, ball(0.17, lh, 0, 0.09, -0.02, 11, 8), 1, 0.95, 1.1); leeuw.add(box(0.15, 0.08, 0.16, lh, 0, 0.16, 0.16)); leeuw.add(box(0.06, 0.035, 0.03, mat("#2a1a14"), 0, 0.185, 0.245));
  for (const s of [-1, 1]) { leeuw.add(box(0.035, 0.025, 0.02, mat("#ffe24a"), s * 0.05, 0.21, 0.2)); add(leeuw, ball(0.045, lm, s * 0.12, 0.25, 0, 7, 5)); leeuw.add(draai(cone(0.016, 0.07, lw, s * 0.05, 0.1, 0.225, 4), Math.PI)); }
  for (let i = 0; i < 13; i++) { const a = -2.3 + (i / 12) * 4.6; leeuw.add(draai(cone(0.06, 0.22, i % 2 ? lm : lh, Math.sin(a) * 0.2, 0.1 + Math.cos(a) * 0.17, -0.06, 5), -0.3, 0, -a)); }
  const c = cyl(0.17, 0.33, 0.95, lh, 0, 0.12, -0.12, 9); add(cape, c, 1.05, 1, 0.5); add(cape, ball(0.2, lm, 0, 0.55, -0.08, 9, 6), 1.5, 0.6, 0.9); for (const s of [-1, 1]) cape.add(draai(cyl(0.05, 0.035, 0.36, lh, s * 0.1, 0.4, 0.17, 7), 0, 0, s * 0.45));
  for (const g of [krans, ogen, nek, cape]) nummerDeel(g, 9); nummerDeel(cape, 5);
  const top = joint(knots, 0, 0.8, 0), P = POSES;
  return {
    root, naam: "Magusanus", x: 1.3, voor: 0.95, hoog: 1.5, breed: 1.1, vuist: rig.R.hand, top, knots, rig, kleed: (l) => { leeuw.visible = cape.visible = l; krans.visible = !l; },
    rust: { x: 0, y: 0, ...P.staan, w: 18, R: [-20, 14, -52, 0], L: [-14, 16, -40, 0], Rl: [-16, 10], Ll: [14, 6], draai: 0, wy: 0, hop: 0, twee: 0, greep: 0 },
    raak: { lean: -10, draai: 16, L: [-60, 30, -80, 0] },
    adem: (p, t) => { p.lean += Math.sin(t * 1.6) * 1.4; p.R[2] += Math.sin(t * 1.6) * 3; p.L[2] -= Math.sin(t * 1.6) * 3; },
    zet(p) { applyPose(rig, p); root.position.y = p.y; },
  };
}

export const BAZEN = { moerwortel, wadworm, nidhogg, magusanus };
