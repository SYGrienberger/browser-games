// Kleding: broek of rok, schoenen, bovenkleding, mantel en sieraden.
// Een model: <id>: { naam, build(rig, M, o) }; M = de maten van het lichaam, o = kleuren. Kleuren uit C,
// dan werkt elke stof (data/stoffen.js) er vanzelf op.
import * as THREE from "three";
import { C, add, ball, both, box, cone, coverChest, cyl, furT, mat, plaid, shade, shell, skirt, stripes } from "./bouw.js";

export const onder = {
  label: "Broek / rok", kleur: "#d9b44a",
  items: {
    lendendoek: { naam: "Lendendoek", build(rig, M, o) { skirt(rig, mat(o.kleur), 0.2, 1.15); rig.flags.belt = true; } },
    ruit: { naam: "Ruitbroek", build(rig, M, o) { const m = mat("#ffffff", plaid(o.kleur)); both((k) => { shell(rig.parts.th[k], m, 1.12); shell(rig.parts.sh[k], m, 1.12); }); shell([rig.pelvis], m, 1.04); rig.flags.belt = true; } },
    broek: { naam: "Effen broek", build(rig, M, o) { const m = mat(o.kleur); both((k) => { shell(rig.parts.th[k], m, 1.12); shell(rig.parts.sh[k], m, 1.12); }); shell([rig.pelvis], m, 1.04); rig.flags.belt = true; } },
    korte: { naam: "Korte broek", build(rig, M, o) { const m = mat(o.kleur); both((k) => shell(rig.parts.th[k], m, 1.14, 0.98)); shell([rig.pelvis], m, 1.04); rig.flags.belt = true; } },
    jurk: { naam: "Lange jurk", build(rig, M, o) { const s = skirt(rig, mat(o.kleur), 0.78, 1.6, shade(o.kleur, 0.7)); rig.flags.belt = true; return s; } },
    rok: { naam: "Leren rok", build(rig, M, o) { const s = skirt(rig, mat("#ffffff", stripes(o.kleur)), 0.26, 1.35); rig.flags.belt = true; return s; } },
  },
};

export const schoenen = {
  label: "Schoenen",
  items: {
    blootsvoets: { naam: "Blootsvoets", build() {} },
    sandalen: { naam: "Sandalen", build(rig, M) { both((k) => { const sh = rig[k + "l"].sh; for (let i = 0; i < 4; i++) sh.add(cyl(M.legR * 0.8, M.legR * 0.8, 0.015, mat(C.leatherD), 0, -M.shin + 0.06 + i * 0.05, 0, 9)); rig[k + "l"].foot.add(box(0.1, 0.02, 0.215, mat(C.leatherD), 0, -0.045, 0.05)); }); } },
    laarzen: { naam: "Laarzen", build(rig, M) { both((k) => { const sh = rig[k + "l"].sh; sh.add(cyl(M.legR * 0.9, M.legR * 0.82, 0.24, mat(C.leather), 0, -M.shin + 0.1, 0, 9)); sh.add(cyl(M.legR * 0.95, M.legR * 0.95, 0.03, mat(C.leatherD), 0, -M.shin + 0.22, 0, 9)); shell(rig.parts.foot[k], mat(C.leather), 1.12, 1.1); rig[k + "l"].foot.add(box(0.105, 0.02, 0.225, mat(C.leatherD), 0, -0.05, 0.05)); }); } },
    windsels: { naam: "Beenwindsels", build(rig, M) { both((k) => { const sh = rig[k + "l"].sh; for (let i = 0; i < 7; i++) { const w = add(sh, cyl(M.legR * 0.86, M.legR * 0.86, 0.025, mat(i % 2 ? C.linen : "#b8ae96"), 0, -M.shin + 0.05 + i * 0.045, 0, 9)); w.rotation.x = (i % 2 ? 0.25 : -0.25); } shell(rig.parts.foot[k], mat(C.leather), 1.1, 1.05); }); } },
  },
};

export const boven = {
  label: "Bovenkleding", kleur: "#3f8f46", trim: true,
  items: {
    bloot: { naam: "Ontbloot", build() {} },
    tuniek: { naam: "Tuniek", build(rig, M, o) {
      const m = mat(o.kleur), t = mat(o.trim);
      coverChest(rig); shell(rig.parts.torso, m, 1.07, 1.01); skirt(rig, m, 0.3, 1.3, o.trim);
      both((k) => { const up = rig[k].up; add(up, cyl(M.armR * 1.5, M.armR * 1.42, M.upper * 0.5, m, 0, -M.upper * 0.22, 0, 9)); add(up, ball(M.armR * 1.5, m, 0, -0.01, 0, 9, 7), 1, 0.9, 1); add(up, cyl(M.armR * 1.5, M.armR * 1.5, 0.025, t, 0, -M.upper * 0.46, 0, 9)); });
      add(rig.torso, cyl(M.neckR * 1.6, M.neckR * 1.8, 0.03, t, 0, M.neckY - 0.07, 0, 10), 1, 1, 0.8);
    } },
    mouwloos: { naam: "Mouwloos", build(rig, M, o) { const m = mat(o.kleur); coverChest(rig); shell(rig.parts.torso, m, 1.07, 1.01); skirt(rig, m, 0.24, 1.25, o.trim); } },
    lang: { naam: "Lange mouwen", build(rig, M, o) {
      const m = mat(o.kleur); coverChest(rig); shell(rig.parts.torso, m, 1.07, 1.01); skirt(rig, m, 0.3, 1.3, o.trim);
      both((k) => { shell(rig.parts.up[k], m, 1.15); shell(rig.parts.fo[k], m, 1.15); add(rig[k].fo, cyl(M.armR * 1.15, M.armR * 1.15, 0.03, mat(o.trim), 0, -M.fore + 0.03, 0, 9)); });
    } },
  },
};

export const mantel = {
  label: "Mantel", kleur: "#7a4a26",
  items: {
    geen: { naam: "Geen", build() {} },
    mantel: { naam: "Mantel", build(rig, M, o) {
      const cm = mat(o.kleur), w = M.shoulderX * 2.1, T = M.torsoH;
      const back = box(w, T * 1.35, 0.025, cm, 0, T * 0.45, -M.chestR * M.depth - 0.06); back.rotation.x = 0.12; rig.torso.add(back);
      rig.torso.add(box(w * 1.05, 0.04, M.chestR * M.depth * 2.4, cm, 0, T * 1.12, -0.02));
      for (const sx of [-1, 1]) { const f = box(0.06, T * 0.6, M.chestR * 1.2, cm, sx * M.shoulderX * 1.05, T * 0.85, -0.04); f.rotation.z = sx * 0.12; rig.torso.add(f); }
      rig.torso.add(ball(0.03, mat(C.gold), M.chestR * 0.85, T * 1.08, M.chestR * M.depth + 0.04, 8, 6));
      for (let i = 0; i < 9; i++) rig.torso.add(box(w / 9.5, 0.03, 0.03, mat(shade(o.kleur, 0.7)), -w / 2 + (i + 0.5) * (w / 9), T * 0.45 - T * 0.67 - 0.01, -M.chestR * M.depth - 0.1));
    } },
    vel: { naam: "Berenvel", build(rig, M) {
      const m = mat("#ffffff", furT()), w = M.shoulderX * 2.2, T = M.torsoH;
      const back = box(w, T * 1.2, 0.04, m, 0, T * 0.55, -M.chestR * M.depth - 0.06); back.rotation.x = 0.1; rig.torso.add(back);
      add(rig.torso, cyl(M.chestR * 1.25, M.chestR * 1.45, 0.1, m, 0, T * 1.08, -0.01, 12), 1, 1, 0.85);
      for (const sx of [-1, 1]) rig.torso.add(cone(0.03, 0.08, mat("#e8e0cc"), sx * 0.05, T * 1.02, M.chestR * M.depth + 0.04));
    } },
  },
};

export const sieraad = {
  label: "Sieraden",
  items: {
    geen: { naam: "Geen", build() {} },
    torques: { naam: "Halsring", build(rig, M) { const t = new THREE.Mesh(new THREE.TorusGeometry(M.neckR * 1.5, 0.014, 6, 14), mat(C.gold)); t.rotation.x = Math.PI / 2 - 0.2; t.position.set(0, M.neckY - 0.04, 0.01); rig.torso.add(t); } },
    armbanden: { naam: "Armbanden", build(rig, M) { both((k) => { add(rig[k].up, cyl(M.armR * 1.1, M.armR * 1.1, 0.03, mat(C.gold), 0, -M.upper * 0.75, 0, 9)); add(rig[k].fo, cyl(M.armR * 0.95, M.armR * 0.9, 0.08, mat(C.leather), 0, -M.fore * 0.78, 0, 9)); }); } },
    beide: { naam: "Halsring + armbanden", build(rig, M, o) { sieraad.items.torques.build(rig, M, o); sieraad.items.armbanden.build(rig, M, o); } },
  },
};
