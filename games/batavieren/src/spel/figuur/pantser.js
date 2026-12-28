// Pantser, armen, benen en helmen.
// Een model: <id>: { naam, build(rig, M, o) }; M = de maten van het lichaam, o = kleuren. Kleuren uit C,
// dan werkt elke stof (data/stoffen.js) er vanzelf op.
import { mat } from "../pixel.js";
import { C, box, cyl, ball, cone, dome, add, doek } from "./bouw.js";
import { mail, bands, studs, quilt, scales, furT } from "./texturen.js";
import { shell, both, skirt, coverChest, helmgroep } from "./passen.js";

export const pantser = {
  label: "Pantser",
  items: {
    geen: { naam: "Geen", build() {} },
    lorica: { naam: "Lorica", build(rig, M) {
      rig.flags.armourK = 1.14;
      coverChest(rig); const band = mat("#ffffff", bands());
      shell(rig.parts.chest, band, 1.13, 1.0); shell(rig.parts.belly, band, 1.13); shell(rig.parts.traps, mat(C.metal), 1.15);
      // schouderplaten: drie overlappende banden die de schouderbreedte volgen
      for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const p = add(rig.torso, ball(M.armR * (1.95 - i * 0.1), mat(i % 2 ? C.metalD : C.metal), s * (M.shoulderX - 0.005 + i * 0.012), M.torsoH * 1.08 - i * 0.045, 0, 10, 6), 1.05, 0.72, 1.05); p.rotation.z = s * -0.35; }
      // borstsluiting en riemstroken die de buik volgen
      rig.torso.add(box(0.025, M.torsoH * 0.5, 0.012, mat(C.gold), 0, M.torsoH * 0.72, M.front(M.torsoH * 0.72) * 1.14));
      // pteruges: over de rok van de tuniek heen, in dezelfde ronding
      const f = rig.skirtFit ?? { top: M.waistR * 1.08, bot: M.waistR * 1.15, len: 0.2, sz: 0.78 };
      const r = (f.top + (f.bot - f.top) * (0.17 / f.len)) * 1.06 + 0.012, tilt = Math.atan((f.bot - f.top) / f.len);
      const n = Math.round(10 + 8 * M.waistR / 0.15);
      for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; const st = box(0.045, 0.17, 0.015, mat(i % 2 ? C.red : "#8a1f28"), Math.sin(a) * r, -0.045, Math.cos(a) * r * f.sz * 1.02); st.rotation.set(-tilt, a, 0, "YXZ"); rig.hips.add(st); rig.rokken.push(st); }
    } },
    malien: { naam: "Maliënkolder", build(rig, M) {
      rig.flags.armourK = 1.13;
      const m = mat("#ffffff", mail()); coverChest(rig); shell(rig.parts.torso, m, 1.12, 1.0); skirt(rig, m, 0.22, 1.3, null, 1.08);
      both((k) => add(rig[k].up, cyl(M.armR * 1.6, M.armR * 1.5, M.upper * 0.45, m, 0, -M.upper * 0.2, 0, 9)));
      both((k) => add(rig[k].up, ball(M.armR * 1.62, m, 0, -0.01, 0, 10, 8), 1, 0.92, 1));
    } },
    wambuis: { naam: "Gewatteerd wambuis", build(rig, M) {
      rig.flags.armourK = 1.12;
      const m = mat("#ffffff", quilt()); coverChest(rig); shell(rig.parts.torso, m, 1.11, 1.0); skirt(rig, m, 0.2, 1.25, null, 1.06);
      both((k) => add(rig[k].up, cyl(M.armR * 1.62, M.armR * 1.5, M.upper * 0.85, m, 0, -M.upper * 0.42, 0, 9)));
      both((k) => add(rig[k].up, ball(M.armR * 1.62, m, 0, -0.01, 0, 10, 8), 1, 0.92, 1));
      add(rig.torso, cyl(M.neckR * 1.7, M.neckR * 1.9, 0.05, mat("#a8986e"), 0, M.neckY - 0.07, 0, 10), 1, 1, 0.8);
    } },
    // toverkleding (data/items/tover.js): een lang kleed met wijde mouwen, een rand en een steen op de sluiting
    gewaad: { naam: "Gewaad", build(rig, M, o) {
      rig.flags.armourK = 1.1;
      const m = mat(o.kleur ?? "#3a2c5a"), rand = mat(o.trim ?? C.gold); coverChest(rig); shell(rig.parts.torso, m, 1.1, 1.0); skirt(rig, m, 0.42, 1.55, o.trim ?? C.gold, 1.2);
      both((k) => { add(rig[k].up, cyl(M.armR * 1.65, M.armR * 1.65, M.upper * 0.95, m, 0, -M.upper * 0.45, 0, 9)); doek(add(rig[k].fo, cyl(M.armR * 1.35, M.armR * 2.1, M.fore * 0.75, m, 0, -M.fore * 0.36, 0, 9))); doek(add(rig[k].fo, cyl(M.armR * 2.12, M.armR * 2.15, 0.025, rand, 0, -M.fore * 0.74, 0, 9))); });
      both((k) => add(rig[k].up, ball(M.armR * 1.72, m, 0, -0.01, 0, 10, 8), 1, 0.95, 1));
      rig.torso.add(box(0.045, M.torsoH * 0.85, 0.012, rand, 0, M.torsoH * 0.52, M.front(M.torsoH * 0.6) * 1.12)); rig.torso.add(ball(0.028, mat(o.steen ?? C.gold), 0, M.torsoH * 0.86, M.front(M.torsoH * 0.86) * 1.14, 8, 6));
    } },
    schubben: { naam: "Schubbenpantser", build(rig, M) {
      rig.flags.armourK = 1.13;
      const m = mat("#ffffff", scales()); coverChest(rig); shell(rig.parts.torso, m, 1.12, 1.0); skirt(rig, m, 0.18, 1.28, null, 1.08);
      both((k) => add(rig[k].up, cyl(M.armR * 1.6, M.armR * 1.5, M.upper * 0.35, m, 0, -M.upper * 0.15, 0, 9)));
      both((k) => add(rig[k].up, ball(M.armR * 1.62, m, 0, -0.01, 0, 10, 8), 1, 0.92, 1));
      rig.torso.add(box(0.03, M.torsoH * 0.45, 0.012, mat(C.metalD), 0, M.torsoH * 0.75, M.front(M.torsoH * 0.75) * 1.13));
    } },
    leer: { naam: "Leren borststuk", build(rig, M) {
      rig.flags.armourK = 1.13;
      coverChest(rig); const lm = mat("#ffffff", studs());
      const [c] = shell(rig.parts.chest, lm, 1.13, 0.94); c.position.y += M.torsoH * 0.03; shell(rig.parts.belly, lm, 1.12); shell(rig.parts.traps, mat(C.leather), 1.15);
      for (const s of [-1, 1]) { const st = box(0.05, 0.02, M.chestR * M.depth * 2.4, mat(C.leatherD), s * M.chestR * 0.55, M.torsoH * 1.08, 0); rig.torso.add(st); }
    } },
  },
};

export const armen = {
  label: "Armen",
  items: {
    geen: { naam: "Geen", build() {} },
    armstukken: { naam: "Leren armstukken", build(rig, M) {
      both((k) => { const fo = rig[k].fo; add(fo, cyl(M.armR * 1.2, M.armR * 1.0, M.fore * 0.7, mat(C.leather), 0, -M.fore * 0.5, 0, 9)); for (const y of [0.25, 0.75]) fo.add(cyl(M.armR * 1.25, M.armR * 1.25, 0.018, mat(C.leatherD), 0, -M.fore * y, 0, 9)); });
    } },
    manica: { naam: "Manica", build(rig, M) {
      // gelede ijzeren mouw, alleen om de zwaardarm
      const R = rig.R;
      for (let i = 0; i < 5; i++) R.up.add(cyl(M.armR * (1.55 - i * 0.05), M.armR * (1.45 - i * 0.05), M.upper * 0.2, mat(i % 2 ? C.metalD : C.metal), 0, -M.upper * (0.1 + i * 0.19), 0, 9));
      for (let i = 0; i < 5; i++) R.fo.add(cyl(M.armR * (1.25 - i * 0.06), M.armR * (1.15 - i * 0.06), M.fore * 0.2, mat(i % 2 ? C.metalD : C.metal), 0, -M.fore * (0.1 + i * 0.19), 0, 9));
    } },
  },
};

export const benen = {
  label: "Benen",
  items: {
    geen: { naam: "Geen", build() {} },
    beenkappen: { naam: "Leren beenkappen", build(rig, M) {
      both((k) => { const sh = rig[k + "l"].sh; add(sh, cyl(M.legR * 1.12, M.legR * 0.92, M.shin * 0.62, mat(C.leather), 0, -M.shin * 0.48, 0, 9)); for (const y of [0.25, 0.7]) sh.add(cyl(M.legR * 1.16, M.legR * 1.16, 0.02, mat(C.leatherD), 0, -M.shin * y, 0, 9)); });
    } },
    ocreae: { naam: "Ocreae", build(rig, M) {
      both((k) => { const sh = rig[k + "l"].sh; add(sh, cyl(M.legR * 1.14, M.legR * 0.95, M.shin * 0.72, mat(C.brons), 0, -M.shin * 0.45, 0.012, 9), 1, 1, 1.1); sh.add(box(0.03, M.shin * 0.6, 0.02, mat(C.bronsD), 0, -M.shin * 0.45, M.legR * 1.1)); sh.add(ball(M.legR * 0.9, mat(C.brons), 0, -0.02, M.legR * 0.5, 8, 6)); });
    } },
  },
};

export const helm = {
  label: "Helm",
  items: {
    geen: { naam: "Geen", build() {} },
    galea: { naam: "Romeinse galea", build(rig) {
      rig.flags.helm = true; const h = helmgroep(rig, 0.05), metal = mat(C.metal), metalD = mat(C.metalD);
      h.add(dome(0.142, metal)); h.add(cyl(0.15, 0.15, 0.02, metalD, 0, 0, -0.01, 14));
      for (const s of [-1, 1]) h.add(box(0.015, 0.1, 0.07, metal, s * 0.13, -0.06, 0.03));
      h.add(box(0.2, 0.06, 0.015, metalD, 0, -0.03, -0.13)); h.add(box(0.02, 0.05, 0.02, metalD, 0, 0.16, 0));
      for (let i = 0; i < 9; i++) { const a = 0.75 - i * 0.24, b = box(0.045, 0.1, 0.06, mat(i % 2 ? C.red : "#a82830"), 0, Math.cos(a) * 0.185, Math.sin(a) * 0.185); b.rotation.x = a; h.add(b); }
      h.add(box(0.15, 0.024, 0.02, mat(C.gold), 0, 0.03, 0.137));
    } },
    brons: { naam: "Bronzen kegel", build(rig) {
      rig.flags.helm = true; const h = helmgroep(rig, 0.05);
      h.add(cone(0.15, 0.18, mat(C.gold), 0, 0.09, 0, 12)); h.add(cyl(0.15, 0.15, 0.025, mat(C.goldD), 0, 0.005, 0, 12)); h.add(box(0.025, 0.08, 0.02, mat(C.goldD), 0, -0.04, 0.14));
    } },
    kap: { naam: "Leren kap", build(rig) {
      rig.flags.helm = true; const h = helmgroep(rig, 0.045);
      add(h, dome(0.136, mat("#4a2a1c")), 1, 1.05, 1.05); h.add(cyl(0.138, 0.138, 0.03, mat(C.metalD), 0, 0.005, 0, 12));
      h.add(box(0.02, 0.15, 0.02, mat(C.metalD), 0, 0.08, 0.12)); for (const s of [-1, 1]) h.add(box(0.02, 0.08, 0.06, mat("#4a2a1c"), s * 0.125, -0.05, 0.0));
    } },
    kaproen: { naam: "Kap", build(rig, M, o) {
      rig.flags.helm = true; const h = helmgroep(rig, 0.03), m = mat(o.kleur ?? "#3a2c5a"), rand = mat(o.trim ?? C.gold);
      add(h, dome(0.152, m), 1, 1.1, 1.08); const punt = cone(0.07, 0.15, m, 0, 0.13, -0.11, 7); punt.rotation.x = -1.0; h.add(punt);
      for (const s of [-1, 1]) { h.add(box(0.02, 0.17, 0.17, m, s * 0.138, -0.07, -0.02)); h.add(box(0.026, 0.17, 0.02, rand, s * 0.138, -0.07, 0.07)); }
      h.add(box(0.27, 0.18, 0.02, m, 0, -0.07, -0.13)); h.add(box(0.25, 0.022, 0.02, rand, 0, 0.012, 0.15)); h.add(ball(0.02, mat(o.steen ?? C.gold), 0, 0.03, 0.158, 8, 6));
    } },
    wolf: { naam: "Wolfskop", build(rig) {
      rig.flags.helm = true; const h = helmgroep(rig, 0.045), m = mat("#ffffff", furT()), d = mat(C.furD);
      add(h, dome(0.145, m), 1, 1.1, 1.1);
      h.add(box(0.1, 0.06, 0.12, m, 0, 0.09, 0.13)); h.add(box(0.06, 0.04, 0.04, d, 0, 0.08, 0.2)); h.add(box(0.03, 0.02, 0.02, mat(C.eye), 0, 0.09, 0.22));
      for (const s of [-1, 1]) { h.add(cone(0.035, 0.08, m, s * 0.07, 0.17, 0.03, 4)); h.add(box(0.02, 0.012, 0.01, mat(C.gold), s * 0.035, 0.105, 0.19)); for (let i = 0; i < 3; i++) h.add(cone(0.008, 0.025, mat(C.white), s * (0.03 - i * 0.012) + s * 0.004, 0.05, 0.19, 4).rotateX(Math.PI)); }
      const nek = doek(add(h, cyl(0.1, 0.15, 0.2, m, 0, -0.1, -0.05, 10), 1.05, 1, 0.75)); nek.rotation.x = 0.25;
    } },
  },
};
