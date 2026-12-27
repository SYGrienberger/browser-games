// Kleding: broek of rok, schoenen, bovenkleding, mantel en sieraden.
// Een model: <id>: { naam, build(rig, M, o) }; M = de maten van het lichaam, o = kleuren. Kleuren uit C,
// dan werkt elke stof (data/stoffen.js) er vanzelf op.
import * as THREE from "three";
import { mat } from "../pixel.js";
import { shade, C, mesh, box, cyl, ball, cone, add } from "./bouw.js";
import { plaid, stripes, furT } from "./texturen.js";
import { cape, kraag } from "./vormen.js";
import { shell, both, skirt, coverChest } from "./passen.js";

export const onder = {
  label: "Broek / rok", kleur: "#d9b44a",
  items: {
    lendendoek: { naam: "Lendendoek", build(rig, M, o) { rig.pelvis.material = mat(o.kleur); skirt(rig, mat(o.kleur), 0.2, 1.15); rig.flags.belt = true; } },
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
    sandalen: { naam: "Sandalen", build(rig, M) { both((k) => { const sh = rig[k + "l"].sh; for (let i = 0; i < 4; i++) sh.add(cyl(M.legR * 0.8, M.legR * 0.8, 0.015, mat(C.leatherD), 0, -M.shin + 0.06 + i * 0.05, 0, 9)); const f = rig[k + "l"].foot; f.add(box(0.1, 0.02, 0.215, mat(C.leatherD), 0, -0.045, 0.045)); f.add(box(0.096, 0.05, 0.026, mat(C.leather), 0, -0.012, 0.085)); f.add(box(0.096, 0.07, 0.026, mat(C.leather), 0, -0.008, 0.025)); }); } },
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
      const T = M.torsoH, cm = mat(o.kleur, null, THREE.DoubleSide);
      const len = T * 1.05 + (M.thigh + M.shin) * 0.55; rig.doeken.push({ len, o: add(rig.torso, mesh(cape(M, len, 0.07, false), cm, 0, T * 1.1, -0.01)) });
      add(rig.torso, cyl(M.neckR * 1.7, M.shoulderX * 1.12, 0.1, cm, 0, T * 1.09, -0.012, 12), 1, 1, 0.74);
      rig.torso.add(ball(0.034, mat(C.gold), M.chestR * 0.62, T * 1.03, M.chestR * M.depth + 0.03, 8, 6));
    } },
    vel: { naam: "Berenvel", build(rig, M) {
      const T = M.torsoH, m = mat("#ffffff", furT(), THREE.DoubleSide);
      const len = T * 1.15 + (M.thigh + M.shin) * 0.25; rig.doeken.push({ len, o: add(rig.torso, mesh(cape(M, len, 0.03, true), m, 0, T * 1.1, -0.02)) });
      add(rig.torso, mesh(kraag(M.neckR * 1.7, M.shoulderX * 1.22, 0.15), m, 0, T * 1.07, -0.012), 1, 1, 0.78);
      for (const sx of [-1, 1]) rig.torso.add(cone(0.03, 0.08, mat("#e8e0cc"), sx * 0.05, T * 1.02, M.chestR * M.depth + 0.04));
    } },
  },
};

export const sieraad = {
  label: "Sieraden",
  items: {
    geen: { naam: "Geen", build() {} },
    torques: { naam: "Halsring", build(rig, M) { const t = new THREE.Mesh(new THREE.TorusGeometry(M.neckR * 1.5, 0.014, 6, 14), mat(C.gold)); t.rotation.x = Math.PI / 2 - 0.2; t.position.set(0, M.neckY - 0.04, 0.01); rig.torso.add(t); } },
    // een steen aan een koord, midden op de borst (data/items/tover.js)
    amulet: { naam: "Amulet", build(rig, M, o) {
      const y = M.torsoH * 0.66, z = M.front(y) * 1.2 + 0.02, t = new THREE.Mesh(new THREE.TorusGeometry(M.neckR * 1.6, 0.009, 6, 14), mat(C.leatherD)); t.rotation.x = Math.PI / 2 - 0.35; t.position.set(0, M.neckY - 0.05, 0.02); rig.torso.add(t);
      for (const s of [-1, 1]) { const k = cyl(0.007, 0.007, M.neckY - 0.06 - y, mat(C.leatherD), s * 0.03, (M.neckY - 0.06 + y) / 2, z, 5); k.rotation.z = s * -0.25; rig.torso.add(k); }
      rig.torso.add(ball(0.045, mat(o.trim ?? C.gold), 0, y, z, 10, 8)); rig.torso.add(ball(0.032, mat(o.steen ?? "#b86ae8"), 0, y, z + 0.024, 8, 6));
    } },
    armbanden: { naam: "Armbanden", build(rig, M) { both((k) => { add(rig[k].up, cyl(M.armR * 1.1, M.armR * 1.1, 0.03, mat(C.gold), 0, -M.upper * 0.75, 0, 9)); add(rig[k].fo, cyl(M.armR * 0.95, M.armR * 0.9, 0.08, mat(C.leather), 0, -M.fore * 0.78, 0, 9)); }); } },
    beide: { naam: "Halsring + armbanden", build(rig, M, o) { sieraad.items.torques.build(rig, M, o); sieraad.items.armbanden.build(rig, M, o); } },
  },
};
