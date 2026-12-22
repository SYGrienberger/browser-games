// Wapens en schilden.
// Een model: <id>: { naam, build(rig, M, o) }; M = de maten van het lichaam, o = kleuren. Kleuren uit C,
// dan werkt elke stof (data/stoffen.js) er vanzelf op.
import * as THREE from "three";
import { C, ball, box, cone, cyl, mat, scutumFace, shieldFace } from "./bouw.js";

export const wapen = {
  label: "Wapen",
  items: {
    geen: { naam: "Vuisten", build() {} },
    framea: { naam: "Framea (speer)", build(rig) { const w = rig.weapon; w.add(cyl(0.016, 0.016, 1.5, mat(C.wood), 0, 0.35, 0, 6)); w.add(cone(0.04, 0.2, mat(C.metal), 0, 1.2, 0, 6)); w.add(cyl(0.022, 0.022, 0.05, mat(C.metalD), 0, 1.08, 0, 6)); } },
    gladius: { naam: "Gladius", build(rig) { const w = rig.weapon, metal = mat(C.metal); w.add(box(0.06, 0.5, 0.015, metal, 0, 0.33, 0)); const pt = cone(0.043, 0.09, metal, 0, 0.62, 0, 4); pt.rotation.y = Math.PI / 4; pt.scale.z = 0.3; w.add(pt); w.add(box(0.14, 0.03, 0.05, mat(C.gold), 0, 0.07, 0)); w.add(ball(0.035, mat(C.gold), 0, -0.07, 0, 8, 6)); } },
    bijl: { naam: "Bijl", build(rig) { const w = rig.weapon; w.add(cyl(0.018, 0.018, 0.75, mat(C.wood), 0, 0.25, 0, 6)); w.add(box(0.02, 0.2, 0.16, mat(C.metal), 0, 0.53, 0.09)); w.add(box(0.03, 0.07, 0.06, mat(C.metalD), 0, 0.56, 0)); } },
    ever: { naam: "Everspeer", build(rig) { const w = rig.weapon; w.add(cyl(0.018, 0.018, 1.45, mat(C.wood), 0, 0.33, 0, 6)); const k = cone(0.05, 0.22, mat(C.metal), 0, 1.16, 0, 4); k.scale.z = 0.35; w.add(k); w.add(box(0.2, 0.025, 0.025, mat(C.woodD), 0, 1.0, 0)); for (const y of [0.95, 1.05]) w.add(cyl(0.022, 0.022, 0.02, mat(C.leatherD), 0, y, 0, 6)); } },
    hasta: { naam: "Hasta", build(rig) { const w = rig.weapon; w.add(cyl(0.017, 0.017, 1.55, mat(C.woodD), 0, 0.37, 0, 6)); const k = cone(0.055, 0.26, mat(C.metal), 0, 1.27, 0, 4); k.scale.z = 0.35; w.add(k); w.add(cyl(0.024, 0.02, 0.07, mat(C.metalD), 0, 1.12, 0, 6)); w.add(cone(0.02, 0.06, mat(C.metalD), 0, -0.42, 0, 6).rotateX(Math.PI)); } },
    pilum: { naam: "Pilum", build(rig) { const w = rig.weapon; w.add(cyl(0.018, 0.018, 1.0, mat(C.wood), 0, 0.12, 0, 6)); w.add(cyl(0.03, 0.026, 0.09, mat(C.metalD), 0, 0.66, 0, 6)); w.add(cyl(0.009, 0.009, 0.62, mat(C.metal), 0, 1.0, 0, 5)); w.add(cone(0.022, 0.08, mat(C.metal), 0, 1.35, 0, 4)); } },
    seax: { naam: "Seax", build(rig) { const w = rig.weapon, metal = mat(C.metal); w.add(box(0.055, 0.36, 0.014, metal, 0.004, 0.26, 0)); const pt = box(0.04, 0.08, 0.014, metal, -0.006, 0.46, 0); pt.rotation.z = 0.45; w.add(pt); w.add(box(0.034, 0.15, 0.04, mat(C.woodD), 0, 0.0, 0)); w.add(box(0.07, 0.018, 0.045, mat(C.metalD), 0, 0.08, 0)); } },
    pugio: { naam: "Pugio", build(rig) { const w = rig.weapon, metal = mat(C.metal); const b = cone(0.042, 0.3, metal, 0, 0.25, 0, 4); b.scale.z = 0.25; b.rotation.y = Math.PI / 4; w.add(b); w.add(box(0.1, 0.025, 0.045, mat(C.gold), 0, 0.09, 0)); w.add(box(0.03, 0.11, 0.035, mat(C.metalD), 0, 0.02, 0)); w.add(ball(0.03, mat(C.gold), 0, -0.05, 0, 8, 6)); } },
    spatha: { naam: "Spatha", build(rig) { const w = rig.weapon, metal = mat(C.metal); w.add(box(0.055, 0.78, 0.014, metal, 0, 0.48, 0)); const pt = cone(0.04, 0.07, metal, 0, 0.9, 0, 4); pt.rotation.y = Math.PI / 4; pt.scale.z = 0.3; w.add(pt); w.add(box(0.16, 0.03, 0.05, mat(C.metalD), 0, 0.08, 0)); w.add(box(0.035, 0.14, 0.04, mat(C.leatherD), 0, -0.01, 0)); w.add(ball(0.035, mat(C.metalD), 0, -0.09, 0, 8, 6)); } },
    hamer: { naam: "Smidshamer", build(rig) { const w = rig.weapon; w.add(cyl(0.02, 0.02, 0.6, mat(C.wood), 0, 0.2, 0, 6)); w.add(box(0.08, 0.09, 0.2, mat(C.metalD), 0, 0.5, 0.02)); w.add(box(0.085, 0.095, 0.04, mat(C.metal), 0, 0.5, 0.13)); } },
    vleugel: { naam: "Vleugelknots", build(rig) { const w = rig.weapon; w.add(cyl(0.02, 0.022, 0.62, mat(C.metalD), 0, 0.2, 0, 6)); for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI, f = box(0.012, 0.16, 0.12, mat(C.metal), 0, 0.5, 0); f.rotation.y = a; w.add(f); } w.add(cone(0.03, 0.05, mat(C.metal), 0, 0.6, 0, 6)); w.add(box(0.04, 0.12, 0.04, mat(C.leatherD), 0, -0.04, 0)); } },
    knots: { naam: "Knots", build(rig) { const w = rig.weapon; w.add(cyl(0.06, 0.025, 0.6, mat(C.woodD), 0, 0.27, 0, 8)); for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; w.add(cone(0.015, 0.04, mat(C.metal), Math.sin(a) * 0.06, 0.48 + (i % 2) * 0.06, Math.cos(a) * 0.06, 4).rotateZ(-Math.sin(a) * 1.5).rotateX(Math.cos(a) * 1.5)); } } },
  },
};

export const schild = {
  label: "Schild", kleur: "#3f8f46", kleur2: "#d9b44a", patroon: true,
  items: {
    geen: { naam: "Geen", build() {} },
    rond: { naam: "Rond schild", build(rig, M, o) {
      const face = mat("#ffffff", shieldFace(o.patroon ?? "half", o.kleur, o.kleur2));
      const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.035, 24), [mat(C.woodD), face, mat(C.wood)]);
      sh.rotation.x = Math.PI / 2; sh.position.z = 0.05; rig.shield.add(sh);
      const boss = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), mat(C.metal)); boss.rotation.x = Math.PI / 2; boss.position.z = 0.07; rig.shield.add(boss);
    } },
    parma: { naam: "Parma", build(rig, M, o) {
      const face = mat("#ffffff", shieldFace(o.patroon ?? "half", o.kleur, o.kleur2));
      const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.03, 22), [mat(C.metalD), face, mat(C.wood)]);
      sh.rotation.x = Math.PI / 2; sh.position.z = 0.05; rig.shield.add(sh);
      const rand = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.016, 5, 22), mat(C.metal)); rand.position.z = 0.068; rig.shield.add(rand);
      const boss = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), mat(C.gold)); boss.rotation.x = Math.PI / 2; boss.position.z = 0.068; rig.shield.add(boss);
    } },
    scutum: { naam: "Scutum", build(rig, M, o) {
      const g = new THREE.CylinderGeometry(0.5, 0.5, 0.78, 16, 1, true, -0.55, 1.1);
      const sc = new THREE.Mesh(g, mat("#ffffff", scutumFace(o.kleur, o.kleur2), THREE.DoubleSide)); sc.position.z = -0.42; rig.shield.add(sc);
      rig.shield.add(ball(0.06, mat(C.metal), 0, 0, 0.09, 8, 6));
    } },
  },
};
