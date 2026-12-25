// Dieren die iets doen. Vorm: zie natuur.js. weg: hij gaat ervandoor terwijl het gebeurt; op: hij komt dan juist op.
import { THREE, groep, mesh, doos, staaf, bol, kegel, licht, lichtbol, los } from "../bouw.js";
import { piek } from "./natuur.js";

const { sin, cos, PI, abs, max } = Math;
const oogjes = (g, x, y, z, r = 0.025) => [-1, 1].map((k) => bol(g, "#1a1014", r, x, y, k * z, 9));
// een viervoeter die naar links (-x) kijkt: { g, poten, kop }
function viervoeter({ lijf, poot = lijf, kop = lijf, l = 1, h = 0.8, dik = 0.3, hals = 0.3, snuit = 0.2, nek = 0.55, staart = null }) {
  const g = groep(), R = groep(g); const m = bol(R, lijf, dik, 0, h, 0, 1); m.scale.set(l / dik / 2, 1, 0.9);
  const poten = [[-1, -1], [-1, 1], [1, -1], [1, 1]].map(([x, z]) => { const P = groep(R, x * l * 0.36, h - dik * 0.4, z * dik * 0.55); staaf(P, poot, dik * 0.17, h - dik * 0.4, 0, -(h - dik * 0.4) / 2, 0, 2, dik * 0.34); bol(P, "#2a1c16", dik * 0.22, 0, -(h - dik * 0.4) + dik * 0.1, 0, 3, 0.6); return P; });
  if (staart) { const s = staaf(R, staart, dik * 0.1, h * 0.55, l * 0.55, h * 0.85, 0, 3, dik * 0.2); s.rotation.z = 0.22; }
  const K = groep(R, -l * 0.48, h + dik * 0.35, 0), n = staaf(K, lijf, dik * nek * 1.25, hals + 0.16, -hals * 0.2, hals * 0.3, 0, 1, dik * nek * 0.8); n.rotation.z = 0.6; const k = groep(K, -hals * 0.6, hals * 0.75, 0); bol(k, kop, dik * 0.5, 0, 0, 0, 4); const s = bol(k, kop, dik * 0.32, -snuit, -0.03, 0, 5); s.scale.x = 1.3; oogjes(k, -dik * 0.32, dik * 0.18, dik * 0.34);
  return { g, R, poten, K, k };
}
const stap = (P, t, sterk = 0.5) => P.forEach((p, i) => { p.rotation.z = sin(t + (i === 1 || i === 2 ? PI : 0)) * sterk; });
// waar hij loopt: van zijn plek weg (naar ver), of van ver naar zijn plek
const tocht = (o, a, ver = 6) => (o.weg ? a * ver * (o.kant ?? 1) : o.op ? (1 - a) * ver * (o.kant ?? 1) : 0);

export const DIEREN = {
  koe(o = {}) {
    const V = viervoeter({ lijf: "#e8e0d0", poot: "#c9bfae", kop: "#8a5a3a", l: 1.5, h: 0.95, dik: 0.44, hals: 0.26, snuit: 0.24, staart: "#8a5a3a" }); for (const [x, y, z, r] of [[0.2, 1.15, 0.3, 0.2], [-0.35, 1.02, 0.36, 0.16], [0.5, 0.95, 0.3, 0.15]]) bol(V.R, "#8a5a3a", r, x, y, z, 6, 0.8).scale.z = 0.4;
    for (const z of [-1, 1]) { const m = kegel(V.k, "#f3e6cc", 0.045, 0.24, 0.02, 0.24, z * 0.17, 7); m.rotation.x = z * 0.7; } if (o.helm) { bol(V.k, "#c9a040", 0.24, 0.04, 0.12, 0, 8); doos(V.k, "#c8323c", 0.4, 0.16, 0.06, 0.04, 0.38, 0, 8); }
    return { g: V.g, leef(t, a) { V.R.position.x = tocht(o, a); const l = a > 0 && a < 1; stap(V.poten, t * 5, l && (o.weg || o.op) ? 0.4 : 0); V.K.rotation.z = sin(t * 0.8) * 0.12 + (l ? piek(a) * 0.4 : 0); } };
  },
  paard(o = {}) {
    const V = viervoeter({ lijf: o.wit ? "#efe9dd" : "#6a4028", poot: o.wit ? "#d8d0c0" : "#4a2a1a", l: 1.45, h: 1.12, dik: 0.4, hals: 0.46, snuit: 0.28, nek: 0.6, staart: o.wit ? "#c9bfae" : "#2a1a14" }); for (const z of [-1, 1]) kegel(V.k, o.wit ? "#d8d0c0" : "#4a2a1a", 0.05, 0.16, 0.06, 0.22, z * 0.08, 8); for (let i = 0; i < 6; i++) doos(V.K, o.wit ? "#c9bfae" : "#2a1a14", 0.12, 0.17, 0.09, 0.2 - i * 0.075, 0.08 + i * 0.1, 0, 7);
    return { g: V.g, leef(t, a) { V.R.position.x = tocht(o, a, 8); const l = a > 0 && a < 1; stap(V.poten, t * 9, l && (o.weg || o.op) ? 0.6 : 0); V.R.rotation.z = l && !o.weg && !o.op ? -piek(a) * 0.45 : 0; V.K.rotation.z = sin(t * 1.1) * 0.08; } };
  },
  geit(o = {}) {
    const V = viervoeter({ lijf: "#d8d0c0", poot: "#a89a86", l: 0.8, h: 0.58, dik: 0.25, hals: 0.2, snuit: 0.14, staart: "#a89a86" }); for (const z of [-1, 1]) { const m = kegel(V.k, "#6a5a4a", 0.03, 0.26, 0.06, 0.16, z * 0.06, 7); m.rotation.z = -0.6; } kegel(V.k, "#a89a86", 0.04, 0.16, -0.12, -0.14, 0, 8).rotation.x = PI;
    return { g: V.g, leef(t, a) { V.R.position.x = tocht(o, a); const l = a > 0 && a < 1; stap(V.poten, t * 10, l ? 0.5 : 0); V.R.position.y = l ? abs(sin(t * 9)) * 0.12 : 0; V.K.rotation.z = sin(t * 1.4) * 0.12; } };
  },
  hond(o = {}) {
    const V = viervoeter({ lijf: o.kleur ?? "#6a4a32", l: 0.75, h: 0.48, dik: 0.18, hals: 0.18, snuit: 0.15 }), st = groep(V.R, 0.36, 0.55, 0); const m = staaf(st, o.kleur ?? "#6a4a32", 0.035, 0.32, 0.08, 0.12, 0, 7); m.rotation.z = -0.7; for (const z of [-1, 1]) kegel(V.k, "#3a2618", 0.05, 0.14, 0.04, 0.12, z * 0.07, 8);
    return { g: V.g, leef(t, a) { V.R.position.x = tocht(o, a, 7); const l = a > 0 && a < 1; stap(V.poten, t * 14, l && (o.weg || o.op) ? 0.8 : 0); st.rotation.x = sin(t * 11) * 0.5; V.K.rotation.z = l ? abs(sin(t * 12)) * -0.4 : 0; } };
  },
  haas(o = {}) {
    const g = groep(), R = groep(g); const m = bol(R, "#a8845a", 0.16, 0, 0.17, 0, 1); m.scale.set(1.35, 1, 0.9); const k = groep(R, -0.2, 0.32, 0); bol(k, "#a8845a", 0.1, 0, 0, 0, 2); oogjes(k, -0.06, 0.03, 0.07, 0.018); const O = [-1, 1].map((z) => { const e = staaf(k, "#8a6a42", 0.028, 0.26, 0.03, 0.18, z * 0.045, 3); return e; }); bol(R, "#f3ead8", 0.06, 0.22, 0.2, 0, 4);
    return { g, leef(t, a) { const l = a > 0 && a < 1, w = o.weg ? a : 0; R.position.x = w * 7 * (o.kant ?? 1); R.scale.x = o.weg && a > 0 ? -(o.kant ?? 1) : 1; R.position.y = l ? abs(sin(t * 11)) * 0.32 : 0; R.rotation.z = l ? cos(t * 11) * 0.25 : 0; O.forEach((e, i) => { e.rotation.z = -0.2 + sin(t * 3 + i) * 0.1; }); g.visible = !(o.weg && a >= 1); } };
  },
  kikker(o = {}) {
    const g = groep(), R = groep(g); bol(R, "#5f9a3a", 0.14, 0, 0.11, 0, 1, 0.75); bol(R, "#c8d88a", 0.1, -0.05, 0.08, 0.02, 2, 0.7); for (const z of [-1, 1]) { bol(R, "#5f9a3a", 0.05, -0.08, 0.21, z * 0.07, 3); bol(R, "#1a1014", 0.025, -0.115, 0.22, z * 0.07, 9); bol(R, "#4a7a2c", 0.07, 0.09, 0.05, z * 0.13, 4, 0.7); }
    return { g, leef(t, a) { const h = a > 0 && a < 1 ? (a * 3) % 1 : 0; R.position.x = -(Math.floor(a * 3) + (a < 1 ? h : 0)) * 0.55 * (o.stil ? 0 : 1); R.position.y = sin(h * PI) * (o.stil ? 0.1 : 0.45); R.scale.y = 1 + sin(t * 5) * 0.05; } };
  },
  zeehond(o = {}) {
    const g = groep(), R = groep(g); const m = bol(R, "#8a92a0", 0.3, 0.1, 0.24, 0, 1, 0.8); m.scale.x = 2.1; const K = groep(R, -0.55, 0.36, 0); bol(K, "#8a92a0", 0.2, 0, 0.05, 0, 2); bol(K, "#c9cfd8", 0.1, -0.16, 0, 0, 3); bol(K, "#1a1014", 0.03, -0.26, 0.03, 0, 4); const oog = oogjes(K, -0.12, 0.12, 0.11, 0.035);
    const F = [-1, 1].map((z) => { const p = groep(R, -0.25, 0.18, z * 0.24), f = bol(p, "#6a7280", 0.16, 0, 0, z * 0.12, 5, 0.3); f.scale.z = 1.5; return p; }); kegel(R, "#6a7280", 0.18, 0.36, 0.82, 0.16, 0, 6).rotation.z = PI / 2;
    return { g, leef(t, a) { const l = a > 0 && (a < 1 || o.klapt); oog[1].scale.y = a > 0 ? 1 : 0.15; oog[0].scale.y = a > 0.6 ? 1 : 0.15; K.rotation.z = a > 0 ? -0.25 * a : 0; const s = l ? max(0, sin(t * 7)) : 0; F[0].rotation.x = -s * 0.9; F[1].rotation.x = s * 0.9; R.position.y = sin(t * 1.5) * 0.01; } };
  },
  // een vogel vliegt over: uil, meeuw, kraai of duif; valt: hij valt voor je voeten
  vogel({ soort = "kraai", n = 1, valt = false, zit = false } = {}) {
    const K = { kraai: ["#1e1a24", "#3a3444"], uil: ["#8a6a42", "#c9a878"], meeuw: ["#f0f0ea", "#a8b0ba"], duif: ["#a8a0b0", "#d8d4dc"] }[soort], g = groep(), V = [];
    for (let i = 0; i < n; i++) { const R = groep(g), m = bol(R, K[0], 0.13, 0, 0, 0, 1); m.scale.x = 1.7; bol(R, K[0], 0.09, -0.22, 0.09, 0, 2); kegel(R, "#e8a030", 0.03, 0.1, -0.33, 0.08, 0, 3).rotation.z = PI / 2; const W = [-1, 1].map((z) => { const p = groep(R, 0, 0.05, z * 0.08); doos(p, K[1], 0.18, 0.025, 0.34, 0.02, 0, z * 0.17, 4); doos(p, K[0], 0.11, 0.02, 0.2, 0.06, 0, z * 0.42, 5); return p; }); V.push({ R, W, i }); }
    return { g, leef(t, a) { for (const { R, W, i } of V) { const s = i * 0.6; if (zit && a === 0) R.position.set((i - (n - 1) / 2) * 0.7, 0.14, los(i) * 0.6); else if (valt) R.position.set(1.5 * (1 - a), 0.14 + 3.2 * (1 - a) ** 2, 0); else { const u = zit ? a : a * 1.2 - s * 0.1; R.position.set((zit ? (i - (n - 1) / 2) * 0.7 : 6) - u * (zit ? 6 : 12), (zit ? 0.14 : 2.6 + los(i)) + u * 1.6 + sin(t * 2 + i) * 0.1, -s * 0.4); } const vlieg = a > 0 && a < 1, f = vlieg ? sin(t * 16 + i) * 0.75 - 0.1 : zit || valt ? 1.35 : 0; W[0].rotation.x = -f; W[1].rotation.x = f; R.visible = zit || valt || vlieg; if (!vlieg && zit) R.rotation.z = sin(t * 2 + i * 2) > 0.8 ? 0.4 : 0; else R.rotation.z = 0; } } };
  },
  // bijen of vliegjes om een plek heen
  zwerm({ n = 14, kleur = "#e8b830", y = 1.4 } = {}) { const g = groep(), B = Array.from({ length: n }, () => licht(g, new THREE.BoxGeometry(0.045, 0.035, 0.035), kleur)); return { g, leef(t, a) { B.forEach((m, i) => { const q = t * (2 + los(i)) + i; m.position.set(sin(q * 1.3) * (0.4 + los(i, 2) * 0.4), y + sin(q * 1.7) * 0.35, cos(q) * 0.5); }); } }; },
  // schapen vullen het pad
  schapen({ n = 9 } = {}) {
    const g = groep(), S = []; for (let i = 0; i < n; i++) { const R = groep(g, (los(i) - 0.5) * 5, 0, (los(i, 2) - 0.5) * 1.6); const m = mesh(R, new THREE.IcosahedronGeometry(0.28, 1), "#efe9dd", 0, 0.42, 0, 1 + (i % 3)); m.scale.x = 1.35; bol(R, "#4a3a32", 0.11, -0.4, 0.5, 0, 5); for (const [x, z] of [[-0.18, -0.1], [-0.18, 0.1], [0.18, -0.1], [0.18, 0.1]]) staaf(R, "#4a3a32", 0.03, 0.26, x, 0.12, z, 6); S.push(R); }
    return { g, leef(t) { S.forEach((R, i) => { R.position.y = max(0, sin(t * 4 + i * 1.9) - 0.7) * 0.3; }); } };
  },
  ogen({ kleur = "#ffd84a", n = 3 } = {}) { const g = groep(), O = []; for (let i = 0; i < n; i++) for (const k of [-1, 1]) O.push({ m: lichtbol(g, kleur, 0.045, (i - (n - 1) / 2) * 1.6 + k * 0.09, 0.8 + los(i) * 0.7, -los(i, 2)), i }); return { g, leef(t, a) { for (const { m, i } of O) m.visible = a * n > i && sin(t * 1.3 + i * 2) > -0.93; } }; },
};
