// Baarden. Elke regel: { naam, build(rig, M, opties) }; opties.kleur is de haarkleur.
import { mat } from "../pixel.js";
import { shade, C, box, cyl, ball, cone, add } from "./bouw.js";
import { seg, beardBase, losBaard } from "./haarbouw.js";

export const baard = {
  label: "Baard",
  items: {
    geen: { naam: "Geen", build() {} },
    stoppel: { naam: "Stoppels", build(rig, M, o) { const m = mat(shade(rig.P.skin, 0.76)), jw = 0.11 + 0.05 * rig.P.jaw; add(rig.head, cyl(jw * 0.68, jw * rig.P.gezicht.kin + 0.004, 0.07, m, 0, -0.094, 0.042, 8), 1, 1, 0.87); } },
    snor: { naam: "Snor", build(rig, M, o) { rig.face.add(box(0.08, 0.02, 0.025, mat(o.kleur), 0, -0.058, 0.115)); } },
    kort: { naam: "Korte baard", build: beardBase },
    lang: { naam: "Lange baard", build(rig, M, o) { beardBase(rig, M, o); const b = add(losBaard(rig), cyl(0.062, 0.02, 0.17, mat(o.kleur), 0, -0.2, 0.075, 7), 1, 1, 0.7); b.rotation.x = 0.12; } },
    vlecht: { naam: "Gevlochten", build(rig, M, o) { beardBase(rig, M, o); const h = losBaard(rig); for (let i = 0; i < 4; i++) h.add(ball(0.025, mat(o.kleur), 0, -0.15 - i * 0.04, 0.135, 7, 5)); h.add(cyl(0.02, 0.02, 0.015, mat(C.gold), 0, -0.3, 0.135, 8)); } },
    sik: { naam: "Sik", build(rig, M, o) { const m = mat(o.kleur); rig.head.add(cone(0.034, 0.1, m, 0, -0.145, 0.088, 6).rotateX(Math.PI)); rig.face.add(box(0.05, 0.03, 0.03, m, 0, -0.1, 0.092)); } },
    hangsnor: { naam: "Hangsnor", build(rig, M, o) { const m = mat(o.kleur); rig.face.add(box(0.07, 0.022, 0.028, m, 0, -0.056, 0.116)); for (const s of [-1, 1]) seg(rig.head, m, [s * 0.034, -0.055, 0.112], [s * 0.05, -0.155, 0.095], 0.014, 0.007); } },
    bakkebaarden: { naam: "Bakkebaarden", build(rig, M, o) { const m = mat(o.kleur), jw = 0.11 + 0.05 * rig.P.jaw; for (const s of [-1, 1]) { rig.head.add(box(0.03, 0.115, 0.075, m, s * (jw / 2 + 0.028), -0.045, 0.03)); rig.head.add(ball(0.027, m, s * (jw / 2 + 0.014), -0.088, 0.07, 7, 5)); } rig.face.add(box(0.095, 0.02, 0.024, m, 0, -0.056, 0.114)); } },
    tweevlecht: { naam: "Twee baardvlechten", build(rig, M, o) { beardBase(rig, M, o); const h = losBaard(rig), g = mat(C.gold), t = [mat(o.kleur), mat(shade(o.kleur, 0.8))]; for (const s of [-1, 1]) { for (let i = 0; i < 4; i++) h.add(ball(0.022, t[i % 2], s * (0.03 + i * 0.004), -0.15 - i * 0.036, 0.118 + i * 0.004, 7, 5)); h.add(cyl(0.017, 0.017, 0.018, g, s * 0.045, -0.29, 0.133, 8)); } } },
    ruig: { naam: "Woeste baard", build(rig, M, o) { beardBase(rig, M, o); const t = [mat(o.kleur), mat(shade(o.kleur, 0.8)), mat(shade(o.kleur, 1.12))]; for (let i = 0; i < 15; i++) { const a = (i / 14 - 0.5) * 2.5, rij = i % 2; seg(rig.head, t[i % 3], [Math.sin(a) * 0.075, -0.07 - rij * 0.03, 0.035 + Math.cos(a) * 0.055], [Math.sin(a) * 0.112, -0.19 - Math.cos(a) * 0.07, 0.05 + Math.cos(a) * 0.085], 0.034, 0.007); } } },
  },
};
