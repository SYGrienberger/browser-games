// Waar de gebouwen van het clandorp uit bestaan: rieten daken, vlechtwerk, palen, vlaggen, tonnen en steigers.
import { BOUW } from "../figuur.js";
import { tex } from "../figuur/bouw.js";

const { THREE, mat, nummerDeel, box, cyl, cone, joint } = BOUW;
const vlek = (g, k, x, y, w, h) => { g.fillStyle = k; g.fillRect(x, y, w, h); };

const riet = () => tex("dorp-riet", 32, 16, (g, w, h) => {
  vlek(g, "#ffffff", 0, 0, w, h);
  for (let i = 0; i < 70; i++) vlek(g, i % 3 ? "#d8d0c0" : "#b8ac98", (i * 13) % w, (i * 7) % h, 1, 3);
  vlek(g, "#a89a84", 0, h - 2, w, 1); vlek(g, "#a89a84", 0, h / 2 - 2, w, 1);
}, [2, 2]);
const leem = () => tex("dorp-leem", 24, 16, (g, w, h) => {
  vlek(g, "#ffffff", 0, 0, w, h);
  for (let i = 0; i < 22; i++) vlek(g, "#e2d6c2", (i * 11) % w, (i * 5) % h, 2, 1);
  for (const x of [0, 12]) vlek(g, "#7a5a3c", x, 0, 2, h);
  vlek(g, "#8a6a48", 0, 0, w, 2);
}, [2, 1]);
const planken = () => tex("dorp-plank", 16, 16, (g, w, h) => { vlek(g, "#ffffff", 0, 0, w, h); for (const y of [0, 5, 10]) vlek(g, "#9a8a78", 0, y, w, 1); for (const [x, y] of [[4, 2], [11, 7], [7, 12]]) vlek(g, "#c8b8a4", x, y, 3, 1); }, [2, 2]);

export const M = {
  riet: () => mat("#b8975a", riet()), leem: () => mat("#e4d2ac", leem()), plank: () => mat("#a8743e", planken()),
  hout: () => mat("#80532c"), donker: () => mat("#553519"), steen: () => mat("#9a968c"), touw: () => mat("#d8c08a"), zwart: () => mat("#2c1d14"), goud: () => mat("#e8b830"), ijzer: () => mat("#aab4c0"), zand: () => mat("#b89a64"),
};

export const groep = (ouder, x = 0, y = 0, z = 0, deel = null) => { const g = joint(ouder, x, y, z); g.deel = deel; return g; };
// Alles in g een nummer geven voor de binnenlijnen, elk onderdeel (groep met deel) zijn eigen.
export function nummer(g, basis = 1) { nummerDeel(g, basis); for (const k of g.children) if (k.deel) nummer(k, k.deel); }

// Een zadeldak: w breed (langs x), d diep, h hoog, met de nok over de lengte; onderkant op y.
export function dak(ouder, w, d, h, y, m = M.riet(), dik = 0.07) {
  const g = groep(ouder, 0, y, 0, 2), l = Math.hypot(d / 2, h) + 0.05, a = Math.atan2(h, d / 2);
  for (const s of [-1, 1]) { const b = box(w, dik, l, m, 0, h / 2, (s * d) / 4); b.rotation.x = s * a; g.add(b); }
  g.add(box(w * 1.02, dik * 1.1, dik * 1.6, M.donker(), 0, h + dik * 0.55, 0));
  // de gevels dicht, en gekruiste windveren aan de nok
  const v = new THREE.Shape(); v.moveTo(-d / 2, 0); v.lineTo(0, h); v.lineTo(d / 2, 0);
  const geo = new THREE.ShapeGeometry(v);
  for (const s of [-1, 1]) {
    const f = new THREE.Mesh(geo, mat("#8a5e34", null, THREE.DoubleSide)); f.rotation.y = Math.PI / 2; f.position.x = s * w * 0.46; g.add(f);
    for (const k of [-1, 1]) { const p = box(0.035, 0.24, 0.035, M.donker(), (s * w) / 2, h + 0.1, k * 0.03); p.rotation.x = k * 0.55; g.add(p); }
  }
  return g;
}
export const paal = (ouder, x, z, h, r = 0.03, m = M.hout(), y = 0) => { const p = cyl(r * 0.85, r, h, m, x, y + h / 2, z, 7); ouder.add(p); return p; };
// Een vaandel aan een paal, in twee kleuren. h: hoe hoog.
export function vaandel(ouder, x, z, h, [k1, k2], y = 0) {
  const g = groep(ouder, x, y, z, 7);
  paal(g, 0, 0, h, 0.022, M.donker()); g.add(cone(0.035, 0.09, M.goud(), 0, h + 0.04, 0, 6));
  g.add(box(0.26, 0.17, 0.02, mat(k1), 0.14, h - 0.12, 0)); g.add(box(0.2, 0.09, 0.02, mat(k2), 0.11, h - 0.25, 0));
  return g;
}
// Een schild aan een muur (kijkt naar voren).
export function schild(ouder, x, y, z, [k1, k2], r = 0.1) {
  const g = groep(ouder, x, y, z, 6);
  const plat = (m, s, dz) => { const c = cyl(s, s, 0.03, m, 0, 0, dz, 14); c.rotation.x = Math.PI / 2; g.add(c); };
  plat(mat(k1), r, 0); plat(mat(k2), r * 0.62, 0.012); plat(M.ijzer(), r * 0.26, 0.026);
}
export function ton(ouder, x, z, s = 1, y = 0) { const g = groep(ouder, x, y, z, 5); g.add(cyl(0.07 * s, 0.07 * s, 0.17 * s, M.plank(), 0, 0.085 * s, 0, 9)); g.add(cyl(0.075 * s, 0.075 * s, 0.025, M.ijzer(), 0, 0.05 * s, 0, 9)); g.add(cyl(0.075 * s, 0.075 * s, 0.025, M.ijzer(), 0, 0.13 * s, 0, 9)); return g; }
export function zak(ouder, x, z, kleur = "#d8c49a", y = 0) { const g = groep(ouder, x, y, z, 5); const b = BOUW.ball(0.075, mat(kleur), 0, 0.07, 0, 9, 7); b.scale.y = 1.15; g.add(b); g.add(cone(0.035, 0.06, mat(kleur), 0, 0.17, 0, 6)); return g; }
export function hek(ouder, x1, z1, x2, z2, h = 0.2) {
  const g = groep(ouder, 0, 0, 0, 4), l = Math.hypot(x2 - x1, z2 - z1), n = Math.max(2, Math.round(l / 0.2)), a = -Math.atan2(z2 - z1, x2 - x1);
  for (let i = 0; i <= n; i++) paal(g, x1 + ((x2 - x1) * i) / n, z1 + ((z2 - z1) * i) / n, h, 0.02);
  for (const y of [h * 0.4, h * 0.78]) { const b = box(l, 0.025, 0.02, M.hout(), (x1 + x2) / 2, y, (z1 + z2) / 2); b.rotation.y = a; g.add(b); }
}

// Een lege plek: vier paaltjes met touw, en een stapel hout.
export function legePlek(ouder) {
  const g = groep(ouder), H = [[-0.5, -0.3], [0.5, -0.3], [0.5, 0.35], [-0.5, 0.35]];
  H.forEach(([x, z], i) => { paal(g, x, z, 0.17, 0.022); const [u, w] = H[(i + 1) % 4], l = Math.hypot(u - x, w - z), t = box(l, 0.014, 0.014, M.touw(), (x + u) / 2, 0.13, (z + w) / 2); t.rotation.y = -Math.atan2(w - z, u - x); g.add(t); });
  const st = groep(g, 0, 0, 0, 3);
  for (const [x, y] of [[-0.05, 0.04], [0.04, 0.04], [0, 0.11]]) { const b = cyl(0.04, 0.04, 0.5, M.hout(), 0, y, x, 8); b.rotation.z = Math.PI / 2; st.add(b); }
  nummer(g, 1); return g;
}
// Er wordt gebouwd: palen en planken eromheen, een ladder en stapels hout. s: hoe groot het gebouw al is.
export function steiger(ouder, s) {
  const g = groep(ouder), h = 0.55 + s * 0.14, b = 0.62, z = 0.5;
  for (const x of [-b, 0, b]) paal(g, x, z, h + 0.12, 0.022);
  for (const y of [h * 0.5, h]) g.add(box(b * 2.1, 0.03, 0.12, M.plank(), 0, y, z + 0.02));
  for (const dx of [-0.05, 0.05]) { const p = cyl(0.014, 0.014, h * 1.12, M.donker(), 0.3 + dx, h * 0.5, z + 0.16, 5); p.rotation.x = -0.2; g.add(p); }
  for (let i = 1; i < 6; i++) g.add(box(0.12, 0.016, 0.016, M.touw(), 0.3, (h * i) / 6, z + 0.26 - i * 0.034));
  for (const [dz, y] of [[0, 0.04], [0.09, 0.04], [0.045, 0.11]]) { const p = cyl(0.04, 0.04, 0.42, M.hout(), -0.38, y, z + 0.16 + dz, 8); p.rotation.z = Math.PI / 2; g.add(p); }
  return g;
}
