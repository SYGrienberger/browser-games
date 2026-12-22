// Magusanus: het model. Wat een model moet teruggeven, staat in ../raidbazen.js.
import { BOUW, buildFigure, applyPose, POSES } from "../figuur.js";
import { groep, draai } from "./delen.js";

const { mat, nummerDeel, box, cyl, ball, cone, joint, add } = BOUW;

export function reuzenknots() { const g = groep(), h = mat("#6a4424"), d = mat("#40281a"), i = mat("#e8b53c"); g.add(cyl(0.12, 0.04, 0.8, h, 0, 0.38, 0, 9)); add(g, ball(0.125, h, 0, 0.79, 0, 9, 7), 1, 0.8, 1); g.add(cyl(0.05, 0.05, 0.12, d, 0, -0.02, 0, 8)); for (const y of [0.42, 0.68]) g.add(cyl(0.112 + (y - 0.42) * 0.08, 0.105 + (y - 0.42) * 0.08, 0.05, i, 0, y, 0, 10)); for (let n = 0; n < 9; n++) { const a = n * 2.1; g.add(draai(cone(0.03, 0.1, i, Math.sin(a) * 0.13, 0.5 + (n % 3) * 0.11, Math.cos(a) * 0.13, 5), Math.cos(a) * 1.5, 0, -Math.sin(a) * 1.5)); } nummerDeel(g, 6); return g; }
export function magusanus() {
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
