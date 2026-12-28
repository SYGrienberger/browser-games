// Bouwstenen voor schilden. Het midden is de vuist, de voorkant kijkt naar +z. De plaat zelf is altijd een doos of een
// cilinder: daar rekent botsen.js mee. De kleuren van het schild (o.kleur, o.kleur2) komen van het item.
import * as THREE from "three";
import { mat } from "../../pixel.js";
import { box } from "../bouw.js";
import { shieldFace } from "../texturen.js";
import { hoep, k, kanten } from "./hulp.js";

export const HALF = Math.PI / 2, wit = (map, side) => mat("#ffffff", map, side);
// een ronde (of ovale: h; of hoekige: seg) plaat met een voorkant
export const plaat = (w, r, voor, { h = 1, b = 1, dik = 0.035, seg = 24, rand = "woodD", z = 0.05, rol = 0 } = {}) => {
  const g = new THREE.CylinderGeometry(r, r, dik, seg); if (rol) g.rotateY(rol);
  const p = new THREE.Mesh(g, [k(rand), voor, k("wood")]); p.rotation.x = HALF; p.scale.set(b, 1, h); p.position.z = z; w.add(p); return p;
};
export const face = (o, patroon) => wit(shieldFace(patroon ?? o.patroon ?? "half", o.kleur, o.kleur2));
export const ring = (w, r, dik, kleur, z = 0.07, sx = 1, sy = 1) => { const t = hoep(r, dik, kleur, 0, 0, z, 0, 0, Math.PI * 2, 24); t.scale.set(sx, sy, 1); w.add(t); };
export const bult = (w, r, kleur = "metal", z = 0.066, x = 0, y = 0) => { const b = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 6, 0, Math.PI * 2, 0, HALF), k(kleur)); b.rotation.x = HALF; b.position.set(x, y, z); w.add(b); };
// een gebogen plaat, zoals een scutum: b hoek (de helft), h hoog
export const boog = (w, h, hoek, m, r = 0.5) => { const p = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 16, 1, true, -hoek, hoek * 2), Array.isArray(m) ? m : m); p.position.z = 0.08 - r; w.add(p); return p; };
export const opBoog = (o, x, y, r = 0.5, uit = 0.008) => { const a = Math.asin(x / r); o.position.set(Math.sin(a) * (r + uit), y, 0.08 - r + Math.cos(a) * (r + uit)); o.rotation.y = a; return o; };
export const rand = (w, h, hoek, kleur, dik = 0.03, r = 0.5) => { for (const y of [h / 2 - dik / 2, -h / 2 + dik / 2]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(r + 0.012, r + 0.012, dik, 16, 1, true, -hoek, hoek * 2), k(kleur, null, THREE.DoubleSide)); p.position.set(0, y, 0.08 - r); w.add(p); } kanten((s) => w.add(opBoog(box(0.024, h, 0.03, k(kleur), 0, 0, 0), s * Math.sin(hoek) * r, 0, r))); };
export const kleurplaat = (kleur) => mat(kleur, null, THREE.DoubleSide);
