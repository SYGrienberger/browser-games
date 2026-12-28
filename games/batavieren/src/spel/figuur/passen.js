// Wat kleding en pantser delen: om het lichaam passen, rokken en riemen, en meebewegen met de benen.
import * as THREE from "three";
import { mat } from "../pixel.js";
import { C, mesh, box, cyl, add } from "./bouw.js";
import { rokWind } from "./zwaai.js";
import { plooi } from "./vormen.js";

// Een omhulsel: dezelfde vormen als het lichaam, iets groter, in een ander
// materiaal. Zo zit kleding altijd strak om het lijf, wat het postuur ook is.
export function shell(parts, m, k = 1.08, ky = 1) {
  return parts.map((p) => {
    const c = new THREE.Mesh(p.geometry, m);
    c.position.set(p.position.x * k, p.position.y, p.position.z * k);
    c.rotation.copy(p.rotation);
    c.scale.set(p.scale.x * k, p.scale.y * ky, p.scale.z * k);
    p.parent.add(c); return c;
  });
}

// Elke laag: { naam, build(rig, M, opties) }. `kleur` staat in de opties.
export const both = (f) => { f("R", 1); f("L", -1); };
// grow: hoeveel ruimer dan wat eronder zit (tuniek 1, maliën eroverheen 1.08)
export const skirt = (rig, m, len, flare = 1.3, trimC, grow = 1) => {
  const M = rig.M, voor = rig.rokken.length;
  const top = Math.max(M.waistR * 1.08, M.hipX + M.legR * 1.2) * grow, bot = Math.max(M.waistR * flare, M.hipX + M.legR * 2.05) * grow;
  const sz = 0.86 + 0.08 * rig.P.belly;   // een buik hangt over de rok heen
  const f = rig.skirtFit; if (!f || bot > f.bot) rig.skirtFit = { top, bot, len, sz };
  const s = add(rig.hips, mesh(plooi(top, bot, len), m, 0, 0.04 - len / 2, 0), 1, 1, sz); rig.rokken.push(s);
  if (trimC) rig.rokken.push(add(rig.hips, mesh(plooi(bot * 1.0, bot * 1.02, 0.035, 1), mat(trimC), 0, 0.04 - len + 0.012, 0), 1.015, 1, sz * 1.015));
  for (const o of rig.rokken.slice(voor)) { o.userData.lang = len > 0.5; o.userData.dekt = len > 0.4; }
  return s;
};
export const belt = (rig, withPouch = true, grow = 1) => {
  const M = rig.M;
  // De riem zit onder de buik als die er is, anders op de taille.
  const y = M.bellyR ? Math.min(0.07, M.bellyY - M.bellyR * 0.8) : 0.07;
  const r = M.waistR * 1.12 * grow, sz = Math.max(M.depth * 1.08, (M.front(y) * 1.1 * grow + 0.012) / r);
  add(rig.torso, cyl(r, r, 0.06, mat(C.leather), 0, y, 0, 14), 1, 1, sz);
  rig.torso.add(box(0.06, 0.05, 0.02, mat(C.gold), 0, y, r * sz + 0.005));
  if (withPouch) {
    rig.torso.add(box(0.07, 0.08, 0.04, mat(C.leatherD), -M.waistR * 0.85, 0.0, M.waistR * 0.4));
    rig.torso.add(box(0.025, 0.11, 0.025, mat(C.leather), M.waistR * 0.95, -0.01, M.waistR * 0.3));
    rig.torso.add(box(0.035, 0.035, 0.03, mat(C.metalD), M.waistR * 0.95, 0.06, M.waistR * 0.3));
  }
};
export const coverChest = (rig) => { for (const d of rig.details) d.visible = false; };

// Een onderbeen dat vooruit wijst (een schop) steekt onder de rok uit; hangt het naar beneden, dan valt de rok ervoor. 0..1
export const hangt = (a, b) => Math.max(0, Math.min(1, ((a.y - b.y) / a.distanceTo(b) - 0.35) / 0.3));
// Een rok (of losse strook) duwt mee met de dijen, en valt dan over het been heen: nergens zit hij achter de voorkant van
// een been (of voor de achterkant). laag: hoeveelste laag van binnen naar buiten, dan liggen ze niet in elkaar.
export function meebewegen(rig, o, benen, laag = 0) {
  // achter telt een kuit alleen mee voor een lange jurk: een korte rok sleept er niet overheen
  const M = rig.M, S = benen.map(([a, eind, r], i) => { const b = i % 2 ? a.clone().lerp(eind, hangt(a, eind)) : eind; return { a, b, r, kuit: i % 2, laag: Math.min(a.y, b.y) - r, hoog: Math.max(a.y, b.y) + r, voor: Math.max(a.z, b.z) + r, achter: r - Math.min(a.z, b.z) }; });
  const rand = 0.008 + laag * 0.006, over = (x, y, z, nu) => {
    const v = z >= 0 ? 1 : -1; let uit = nu * v;
    for (const { a, b, r, kuit, laag: l, hoog, voor, achter } of S) {
      if (y < l || y > hoog || (v > 0 ? voor : achter) + rand <= uit || (kuit && v < 0 && !o.userData.lang)) continue;
      for (let i = 0; i <= 8; i++) {
        const t = i / 8, dx = (x - a.x - (b.x - a.x) * t) / 1.25, dy = y - a.y - (b.y - a.y) * t, w = r * r - dx * dx - dy * dy;
        if (w > 0) uit = Math.max(uit, v * (a.z + (b.z - a.z) * t) + Math.sqrt(w) + rand);
      }
    }
    return uit * v;
  }, duw = (x, y, z, vz) => {
    const d = Math.max(0, 0.02 - y); let uit = 0;
    for (const [k, s] of [["Rl", 1], ["Ll", -1]]) {
      const w = Math.max(0, Math.min(1, 0.5 + (s * x) / (M.hipX * 1.6))), dz = -Math.sin(rig[k].hip.rotation.x) * d;
      uit += w * (z >= 0 ? Math.max(0, dz) : Math.min(0, dz)) * Math.min(1, Math.abs(z) / (vz * 0.5));
    }
    return rig.zwaai ? uit + rokWind(rig.zwaai, d, z) : uit;
  };
  if (o.geometry.type === "BoxGeometry") {
    const b = (o.userData.basis ??= { p: o.position.clone(), r: o.rotation.x, h: o.geometry.parameters.height / 2 }), { x, y, z } = b.p, q = duw(x, y - 0.06, z, M.waistR);
    if (Math.abs(z) < M.waistR * 0.25) { o.position.z = z + q; o.rotation.x = b.r; return; }      // opzij: hangt recht
    const helling = Math.tan(b.r - Math.sign(z) * q * 3) * b.h, boven = over(x, y + b.h, z, z + q + helling), onder = over(x, y - b.h, z, z + q - helling);
    o.position.z = (boven + onder) / 2; o.rotation.x = Math.atan((boven - onder) / (2 * b.h)); return;
  }
  const a = o.geometry.attributes.position, b = (o.userData.basis ??= a.array.slice());
  for (let i = 0; i < a.count; i++) { const x = b[i * 3], y = b[i * 3 + 1] + o.position.y, z = b[i * 3 + 2]; a.setZ(i, over(x, y, z, z * o.scale.z + duw(x, y, z, M.waistR)) / o.scale.z); }
  a.needsUpdate = true; o.geometry.computeVertexNormals();
}
// zwaarden en messen: de snede naar voren, in het vlak van de slag
export const snede = (rig) => { const m = new THREE.Matrix4().makeRotationY(Math.PI / 2); for (const c of rig.weapon.children) c.applyMatrix4(m); };
export function helmgroep(rig, y) { for (const b of rig.brows) b.visible = false; const g = new THREE.Group(); g.position.y = y; rig.head.add(g); return g; }
