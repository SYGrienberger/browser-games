// de Wadworm: het model. Wat een model moet teruggeven, staat in ../raidbazen.js.
import { BOUW } from "../figuur.js";
import { keten, groep, draai } from "./delen.js";

const { mat, nummerDeel, box, cyl, ball, cone, joint, add, D } = BOUW;

const WORM = "#3f6f86", WORMD = "#2a4a62", WORML = "#6aa3ae", BUIK = "#e2cfa8";
function ring(g, r, i, vin) {
  const a = mat(i % 2 ? WORM : WORMD);
  g.add(cyl(r * 0.94, r, 0.27, a, 0, 0.13, 0, 14)); g.add(cyl(r * 1.05, r * 1.05, 0.06, mat(WORML), 0, 0.02, 0, 14));
  add(g, ball(r * 0.8, mat(BUIK), 0, 0.13, r * 0.42, 10, 7), 0.95, 0.19 / r, 0.8);
  if (vin) g.add(draai(cone(r * 0.32, r * 1.1, mat("#d0603a"), 0, 0.2, -r * 1.15, 4), -0.75));
  for (const s of [-1, 1]) g.add(draai(cone(r * 0.12, r * 0.55, mat(BUIK), s * r * 1.08, 0.08, 0.02, 5), 0, 0, -s * 1.9));
}
export function wadworm() {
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
