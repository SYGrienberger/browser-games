// Karren, bundels, boten, wapens en andere spullen. Vorm: zie natuur.js. valt: het valt terwijl het gebeurt.
import { THREE, groep, mesh, doos, staaf, bol, kegel, schijf, licht, los } from "../bouw.js";
import { piek, zacht } from "./natuur.js";

const { sin, cos, PI, min, max } = Math;
const HOUT = ["#6a4426", "#8a5a32", "#5a3a22"];
const zwaard = (g, x, y, z, hoek, kleur = "#c3cbd4") => { const S = groep(g, x, y, z); doos(S, kleur, 0.06, 0.62, 0.02, 0, 0.35, 0, 1); doos(S, "#c9a040", 0.2, 0.04, 0.05, 0, 0.03, 0, 2); staaf(S, "#5a3a22", 0.025, 0.16, 0, -0.06, 0, 3); S.rotation.z = hoek; return S; };
const wiel = (g, x, y, z, r = 0.36) => { const W = groep(g, x, y, z); mesh(W, new THREE.TorusGeometry(r, 0.05, 5, 14), HOUT[0], 0, 0, 0, 5); for (let i = 0; i < 4; i++) { const s = staaf(W, HOUT[1], 0.025, r * 2, 0, 0, 0, 6); s.rotation.z = (i * PI) / 4; } return W; };

// een romp van planken: drie gangen per kant, spits aan de einden, open van boven
function scheepsromp(B, wrak) {
  const N = 10, punt = (i, j, k) => { const u = (i / N) * 2 - 1, b = Math.sqrt(Math.max(0, 1 - Math.abs(u) ** 2.6)), h = j / 3; return [u * (1.35 + h * 0.18), 0.02 + h * 0.5 + u * u * (0.1 + h * 0.2), k * b * (0.16 + 0.4 * sin((h * PI) / 2))]; };
  for (let j = 0; j < 3; j++) { const p = []; for (const k of [-1, 1]) for (let i = 0; i < N; i++) { if (wrak && (i * 3 + j * 5 + k) % 7 === 0) continue; const [a, b, c, d] = [punt(i, j, k), punt(i + 1, j, k), punt(i + 1, j + 1, k), punt(i, j + 1, k)]; p.push(...a, ...b, ...c, ...a, ...c, ...d, ...a, ...c, ...b, ...a, ...d, ...c); } const G = new THREE.BufferGeometry(); G.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); G.computeVertexNormals(); mesh(B, G, HOUT[(j + 1) % 3], 0, 0, 0, 1 + j); }
  schijf(B, "#3a2618", 1.2, 0.36, 0, 0.16, 0, 14, 6); for (const x of [-0.7, 0.55]) doos(B, HOUT[1], 0.2, 0.05, 0.84, x, 0.42, 0, 7);
}

export const DINGEN = {
  // lading: potten, zakken, hooi, bed of niets; om: hij ligt op zijn kant
  kar({ lading = "zakken", om = false, weg = false } = {}) {
    const g = groep(), K = groep(g); doos(K, HOUT[1], 1.7, 0.1, 0.9, 0, 0.55, 0, 1); for (const z of [-0.45, 0.45]) doos(K, HOUT[0], 1.7, 0.3, 0.06, 0, 0.74, z, 2); for (const x of [-0.85, 0.85]) doos(K, HOUT[0], 0.06, 0.3, 0.9, x, 0.74, 0, 2); for (const z of [-0.1, 0.1]) { const s = staaf(K, HOUT[2], 0.035, 1.1, -1.3, 0.45, z * 3, 3); s.rotation.z = PI / 2 - 0.2; }
    const W = [-0.55, 0.55].map((z) => wiel(K, 0.15, 0.36, z)); for (let i = 0; i < 7; i++) { const x = (los(i) - 0.5) * 1.3, z = (los(i, 2) - 0.5) * 0.6; if (lading === "zakken") bol(K, i % 2 ? "#b09a6a" : "#8f7a50", 0.22, x, 0.85, z, 3 + (i % 3)); else if (lading === "potten") { staaf(K, i % 2 ? "#b05a32" : "#8a4426", 0.13, 0.34, x, 0.85, z, 3 + (i % 3), 0.09); } else if (lading === "hooi") bol(K, i % 2 ? "#c9a84a" : "#b08f38", 0.3, x, 0.85, z, 3 + (i % 3), 0.8); }
    if (om) { K.rotation.x = -1.35; K.position.y = 0.45; }
    return { g, leef(t, a) { K.position.x = weg ? zacht(a) * 6 : 0; for (const w of W) w.rotation.z = -K.position.x * 2.5; if (om && a < 1) K.rotation.z = piek(a) * sin(t * 20) * 0.03; } };
  },
  // zwaarden in een deken; n: hoeveel er nog zijn
  bundel({ n = 4 } = {}) { const g = groep(), d = staaf(g, "#8a5a42", 0.14, 0.75, 0, 0.14, 0, 1); d.rotation.z = PI / 2; for (const x of [-0.2, 0.2]) { const r = staaf(g, "#c9b48e", 0.15, 0.05, x, 0.14, 0, 2); r.rotation.z = PI / 2; } for (let i = 0; i < n; i++) zwaard(g, 0.2, 0.09 + (i % 2) * 0.09, (i - 1.5) * 0.07, -PI / 2); return { g }; },
  wapenrek({ n = 6, weg = 2 } = {}) { const g = groep(); for (const x of [-0.9, 0.9]) staaf(g, HOUT[0], 0.06, 1.5, x, 0.75, 0, 1); for (const y of [0.5, 1.15]) doos(g, HOUT[1], 1.9, 0.08, 0.1, 0, y, 0, 2); const Z = []; for (let i = 0; i < n; i++) Z.push(zwaard(g, -0.7 + i * 0.28, 0.5, 0.1, 0)); return { g, leef(t, a) { Z.forEach((z, i) => { z.visible = !(i >= n - weg && a > 0.3); }); } }; },
  // iets valt uit een hand of van een schouder en blijft liggen
  valt({ wat = "bijl", kleur = "#8a1e24", van = 1.3, weg = 0.7 } = {}) {
    const g = groep(), R = groep(g);
    if (wat === "bijl") { staaf(R, HOUT[1], 0.035, 0.8, 0, 0, 0, 1); doos(R, "#8a92a0", 0.26, 0.2, 0.04, 0.12, 0.32, 0, 2); }
    else if (wat === "zwaard") zwaard(R, 0, -0.2, 0, 0); else if (wat === "speer") { staaf(R, HOUT[1], 0.03, 1.9, 0, 0, 0, 1); kegel(R, "#c3cbd4", 0.06, 0.28, 0, 1.05, 0, 2); }
    else if (wat === "schild") { const m = mesh(R, new THREE.CylinderGeometry(0.42, 0.42, 0.06, 16), kleur, 0, 0, 0, 1); m.rotation.x = PI / 2; bol(R, "#c9a040", 0.1, 0, 0, 0.05, 2); }
    else if (wat === "helm") { bol(R, "#c3cbd4", 0.2, 0, 0, 0, 1); doos(R, "#c8323c", 0.36, 0.14, 0.05, 0, 0.22, 0, 2); }
    else if (wat === "masker") { const m = bol(R, "#e8b830", 0.2, 0, 0, 0, 1); m.scale.z = 0.4; for (const x of [-0.07, 0.07]) bol(R, "#2a1a10", 0.03, x, 0.04, 0.08, 2); }
    else if (wat === "vaandel") { staaf(R, HOUT[1], 0.035, 2.2, 0, 0, 0, 1); doos(R, kleur, 0.7, 0.8, 0.03, 0.36, 0.6, 0, 2); }
    else { const m = mesh(R, new THREE.PlaneGeometry(0.75, 1, 4, 4), kleur, 0, 0, 0, 1); m.material = m.material.clone(); m.material.side = 2; const u = m.material.uniforms; m.onBeforeRender = (_r, _s, _c, _g, mm) => { u.id.value = 26 / 255; mm.uniformsNeedUpdate = true; }; for (let i = 0; i < 25; i++) m.geometry.attributes.position.setZ(i, sin(i * 1.7) * 0.09); m.geometry.computeVertexNormals(); }
    return { g, leef(t, a) { g.visible = a > 0; const v = a * a, doek = wat === "mantel"; R.position.set((doek ? a : zacht(a)) * weg, van * (1 - v) + 0.07 + (doek ? piek(a) * 0.5 : 0), 0.35 * a); R.rotation.set(doek ? a * 1.5 : a * 1.45 * (wat === "speer" || wat === "vaandel" ? 0.2 : 1), sin(a * 5) * 0.4, -a * (doek ? 0.6 : 1.5)); } };
  },
  // een hele stapel van iets kleins
  stapel({ wat = "schoenen", n = 11 } = {}) {
    const g = groep(), S = [];
    for (let i = 0; i < n; i++) { const R = groep(g, (los(i) - 0.5) * 1.3, 0, (los(i, 2) - 0.5) * 0.7); R.rotation.y = i * 2; S.push(R);
      if (wat === "schoenen") { doos(R, i % 2 ? "#6a4426" : "#4a3222", 0.3, 0.08, 0.12, 0, 0.05, 0, 1); doos(R, i % 2 ? "#8a5a32" : "#6a4426", 0.13, 0.16, 0.12, 0.08, 0.14, 0, 2); }
      else if (wat === "munten") { schijf(R, "#e8b830", 0.06, 0.06, 0, 0.03, 0, 8, 1 + (i % 3)); staaf(R, "#c9942a", 0.06, 0.03, 0, 0.014, 0, 2); }
      else if (wat === "brieven") { doos(R, "#e8dfc4", 0.26, 0.02, 0.18, 0, 0.02 + (i % 4) * 0.03, 0, 1 + (i % 3)); bol(R, "#c8323c", 0.03, 0, 0.04 + (i % 4) * 0.03, 0, 5); }
      else if (wat === "lompen") { bol(R, i % 2 ? "#7a6a52" : "#6a5a42", 0.18, 0, 0.07, 0, 1 + (i % 3), 0.5); }
      else if (wat === "schelpen") bol(R, i % 2 ? "#f3e6cc" : "#e8b8a0", 0.06, 0, 0.03, 0, 1 + (i % 3), 0.6);
      else if (wat === "speren") { const s = staaf(R, HOUT[1], 0.025, 1.7, 0, 0.05 + (i % 3) * 0.05, 0, 1 + (i % 3)); s.rotation.z = PI / 2; R.rotation.y = los(i) * 0.3; }
      else { mesh(R, new THREE.CylinderGeometry(0.32, 0.32, 0.05, 12), i % 2 ? "#c8323c" : "#3f7a4a", 0, 0.04 + (i % 4) * 0.06, 0, 1 + (i % 4)); bol(R, "#c9a040", 0.07, 0, 0.08 + (i % 4) * 0.06, 0, 6); } }
    return { g, leef(t, a) { if (a < 1) S.forEach((R, i) => { R.position.y = a > 0 ? max(0, 1.4 * (1 - min(1, a * 2 - los(i, 5)))) : 0; }); } };
  },
  paal({ met = "schoenen" } = {}) { const g = groep(); staaf(g, HOUT[0], 0.07, 2.2, 0, 1.1, 0, 1); if (met === "helm") { bol(g, "#c3cbd4", 0.2, 0, 2.2, 0, 2); doos(g, "#c8323c", 0.36, 0.14, 0.05, 0, 2.42, 0, 3); return { g }; } const S = []; for (let i = 0; i < 11; i++) { const R = groep(g, (i % 2 ? 0.13 : -0.13), 2 - i * 0.14, 0.06); doos(R, i % 3 ? "#6a4426" : "#8a5a32", 0.22, 0.07, 0.1, i % 2 ? 0.08 : -0.08, -0.08, 0, 2 + (i % 4)); S.push(R); } return { g, leef(t) { S.forEach((R, i) => { R.rotation.z = sin(t * 2 + i) * 0.15; }); } }; },
  strik() { const g = groep(); for (const x of [-0.35, 0.35]) staaf(g, HOUT[1], 0.03, 0.55, x, 0.27, 0, 1); const m = staaf(g, HOUT[1], 0.025, 0.75, 0, 0.55, 0, 1); m.rotation.z = PI / 2; mesh(g, new THREE.TorusGeometry(0.18, 0.015, 4, 12), "#e8dfc4", 0, 0.32, 0, 2); return { g }; },
  put() { const g = groep(); mesh(g, new THREE.CylinderGeometry(0.5, 0.55, 0.65, 10, 1, true), "#7a8290", 0, 0.32, 0, 1); schijf(g, "#101820", 0.48, 0.48, 0, 0.5, 0, 12, 2); mesh(g, new THREE.TorusGeometry(0.5, 0.07, 5, 12).rotateX(PI / 2), "#8a92a0", 0, 0.65, 0, 3); for (const x of [-0.5, 0.5]) staaf(g, HOUT[0], 0.05, 1.4, x, 1.2, 0, 4); const r = staaf(g, HOUT[1], 0.06, 1.2, 0, 1.75, 0, 5); r.rotation.z = PI / 2; const E = groep(g); staaf(E, "#c9b48e", 0.015, 1, 0, 0.5, 0, 6); staaf(E, HOUT[1], 0.13, 0.22, 0, 0, 0, 7, 0.16); return { g, leef(t, a) { E.position.y = 0.6 + zacht(a) * 0.35; E.rotation.z = sin(t * 2) * 0.05; } }; },
  // een sloep op het water; weg: hij vaart weg
  boot({ weg = false, wrak = false, n = 0 } = {}) {
    const g = groep(), B = groep(g); scheepsromp(B, wrak); staaf(B, HOUT[0], 0.05, wrak ? 1.3 : 2, 0.1, 1.2, 0, 4); if (!wrak) for (let i = 0; i < 4; i++) doos(B, i % 2 ? "#a8525a" : "#d8cfb4", 0.24, 0.85, 0.04, -0.26 + i * 0.24, 1.6, 0.06, 5);
    for (let i = 0; i < n; i++) { const s = staaf(B, HOUT[1], 0.02, 1.4, 0, 0.6 + i * 0.03, (i - 2) * 0.08, 6); s.rotation.z = PI / 2; } if (wrak) B.rotation.set(-0.7, 0.3, 0.15);
    return { g, leef(t, a) { if (wrak) return; B.position.set(weg ? zacht(a) * 6 : 0, sin(t * 1.4) * 0.04, weg ? -zacht(a) * 1.5 : 0); B.rotation.z = sin(t * 1.1) * 0.03; } };
  },
  // een poort die opengaat (of dicht)
  poort({ dicht = false } = {}) { const g = groep(); for (const x of [-1.35, 1.35]) for (let i = 0; i < 8; i++) doos(g, ["#6a5e56", "#5c524c", "#766a60"][(i + (x > 0)) % 3], 0.5 + (i % 2) * 0.08, 0.37, 0.5, x, 0.19 + i * 0.375, 0, 1 + (i % 2)); for (let i = 0; i < 9; i++) doos(g, ["#6a5e56", "#766a60", "#5c524c"][i % 3], 0.36, 0.46 + (i === 4) * 0.12, 0.56, (i - 4) * 0.37, 3.2, 0, 3 + (i % 2)); doos(g, "#0e0a10", 2.2, 2.8, 0.05, 0, 1.4, -0.2, 3); const D = [-1, 1].map((k) => { const P = groep(g, k * 1.1, 0, 0.05); for (let i = 0; i < 4; i++) doos(P, HOUT[i % 3], 0.265, 2.7, 0.1, -k * (0.14 + i * 0.27), 1.35, 0, 4 + (i % 2) * 2); for (const y of [0.5, 2.1]) doos(P, "#3a3a42", 1.08, 0.1, 0.12, -k * 0.55, y, 0.01, 5); return P; }); return { g, leef(t, a) { const o = dicht ? 1 - zacht(a) : zacht(a); D[0].rotation.y = -o * 1.9; D[1].rotation.y = o * 1.9; } }; },
  hek({ gat = true } = {}) { const g = groep(); for (let i = 0; i < 14; i++) { if (gat && i > 5 && i < 8) continue; const x = (i - 6.5) * 0.32, m = staaf(g, HOUT[i % 3], 0.08, 1.5, x, 0.75, 0, 1 + (i % 3)); m.rotation.z = (los(i) - 0.5) * 0.1; kegel(g, HOUT[1], 0.08, 0.2, x, 1.58, 0, 4); } return { g }; },
  // ketens die open vallen
  ketens({ los: gaatLos = false } = {}) { const g = groep(), K = []; for (const x of [-0.5, 0.5]) for (let i = 0; i < 8; i++) { const m = mesh(g, new THREE.TorusGeometry(0.07, 0.022, 4, 8), "#8a92a0", x, 1.7 - i * 0.12, 0, 1 + (i % 2)); m.rotation.y = i % 2 ? PI / 2 : 0; K.push({ m, x, i }); } return { g, leef(t, a) { for (const { m, x, i } of K) { const v = gaatLos ? min(1, a * 2) ** 2 : 0; m.position.set(x + sin(t * 1.5 + i * 0.2) * 0.02 * i + v * (los(i, x) - 0.5) * 0.7, (1.7 - i * 0.12) * (1 - v) + 0.04 * v, v * 0.3 * los(i)); } } }; },
  tafel({ met = "bekers" } = {}) { const g = groep(); doos(g, HOUT[1], 1.4, 0.08, 0.7, 0, 0.72, 0, 1); for (const [x, z] of [[-0.6, -0.25], [0.6, -0.25], [-0.6, 0.25], [0.6, 0.25]]) staaf(g, HOUT[0], 0.045, 0.7, x, 0.35, z, 2); if (met === "brief") { doos(g, "#e8dfc4", 0.36, 0.02, 0.26, 0, 0.78, 0, 3); bol(g, "#c8323c", 0.035, 0.1, 0.8, 0.06, 4); } else for (const x of [-0.3, 0.25]) { staaf(g, "#c9942a", 0.055, 0.17, x, 0.85, 0, 3, 0.075); schijf(g, "#7a1e24", 0.06, 0.06, x, 0.94, 0, 8, 4); } return { g }; },
  // de adelaar van het legioen, of een vaandel; glans: hij blinkt
  standaard({ wat = "adelaar", kleur = "#9a2a32", n = 1, zakt = false } = {}) {
    const g = groep(), S = [];
    for (let i = 0; i < n; i++) { const R = groep(g, (i - (n - 1) / 2) * 0.9, 0, los(i) * 0.4); staaf(R, HOUT[1], 0.035, 2.7, 0, 1.35, 0, 1); if (wat === "adelaar") { const V = groep(R, 0, 2.75, 0); bol(V, "#e8b830", 0.13, 0, 0.05, 0, 2); bol(V, "#e8b830", 0.07, -0.02, 0.22, 0, 3); for (const k of [-1, 1]) { const m = doos(V, "#e8b830", 0.42, 0.16, 0.05, k * 0.26, 0.17, 0, 4); m.rotation.z = k * 0.5; } doos(R, kleur, 0.5, 0.55, 0.03, 0, 2.2, 0.04, 5); } else if (wat === "paard") { doos(R, "#3f7a4a", 0.8, 0.7, 0.03, 0.42, 2.25, 0, 5); bol(R, "#f3ead8", 0.12, 0.42, 2.25, 0.02, 6).scale.set(1.5, 0.9, 0.4); bol(R, "#f3ead8", 0.07, 0.22, 2.4, 0.02, 7); } else doos(R, i % 2 ? "#3f7a4a" : kleur, 0.7, 0.55, 0.03, 0.37, 2.35, 0, 5); S.push(R); }
    const ster = [0, 1].map((k) => { const m = licht(g, new THREE.BoxGeometry(k ? 0.06 : 0.7, k ? 0.7 : 0.06, 0.04), "#fffbe0", 0, 2.95, 0.15); m.visible = false; return m; });
    return { g, leef(t, a) { S.forEach((R, i) => { R.rotation.z = sin(t * 1.4 + i) * 0.03 + (zakt && a < 1 ? piek(a) * (i % 2 ? 0.9 : -0.9) : 0); }); const p = wat === "adelaar" && a > 0 && a < 1 ? piek(a) : 0; for (const m of ster) { m.visible = p > 0.05; m.scale.setScalar(max(0.01, p)); m.rotation.z = a * 1.5; } } };
  },
  kooi() { const g = groep(); for (const y of [0.04, 1]) doos(g, HOUT[0], 1.5, 0.08, 0.9, 0, y, 0, 1); for (let i = 0; i < 8; i++) for (const z of [-0.42, 0.42]) staaf(g, HOUT[1], 0.025, 1, -0.7 + i * 0.2, 0.5, z, 2 + (i % 2)); return { g }; },
  mand({ wat = "wieg" } = {}) { const g = groep(), R = groep(g); doos(R, HOUT[1], 0.8, 0.3, 0.45, 0, 0.3, 0, 1); doos(R, "#e8dfc4", 0.7, 0.06, 0.38, 0, 0.46, 0, 2); doos(R, HOUT[0], 0.06, 0.5, 0.45, 0.4, 0.42, 0, 3); for (const x of [-0.3, 0.3]) { const m = mesh(R, new THREE.TorusGeometry(0.28, 0.035, 4, 10, PI), HOUT[2], x, 0.3, 0, 4); m.rotation.set(PI, PI / 2, 0, "YXZ"); } return { g, leef(t, a) { R.rotation.z = sin(t * 2) * (wat === "wieg" ? 0.05 + 0.1 * piek(min(1, a)) : 0); } }; },
};
