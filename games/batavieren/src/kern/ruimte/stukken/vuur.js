// Vuur en licht: ze blijven helder als het donker wordt. Vorm: zie natuur.js. uit: het gaat uit terwijl het gebeurt; anders aan.
import { THREE, groep, mesh, doos, staaf, bol, kegel, licht, lichtbol, vlammen, los } from "../bouw.js";
import { piek, zacht } from "./natuur.js";

const { sin, cos, PI, max } = Math;
// hoe sterk iets brandt: het gaat aan, uit, of brandt gewoon
const kracht = (a, { aan, uit }) => (aan ? zacht(a) * (1 + piek(a) * 0.6) : uit ? 1 - zacht(a) : 1 + (a < 1 ? piek(a) * 0.7 : 0));

export const VUUR = {
  kampvuur(o = {}) {
    const g = groep(), pan = o.pan; for (let i = 0; i < 8; i++) bol(g, i % 2 ? "#7a8290" : "#5e6673", 0.11, cos(i * 0.785) * 0.42, 0.06, sin(i * 0.785) * 0.36, 1 + (i % 2), 0.8);
    for (const r of [0.4, 1.5, 2.6]) { const m = staaf(g, "#5a3a22", 0.055, 0.7, 0, 0.1, 0, 3); m.rotation.set(0, r, 1.35); }
    if (pan) { for (const x of [-0.5, 0.5]) staaf(g, "#4a3222", 0.03, 1.1, x, 0.55, 0, 4); const m = staaf(g, "#4a3222", 0.03, 1.1, 0, 1.08, 0, 4); m.rotation.z = PI / 2; bol(g, "#3a3a42", 0.2, 0, 0.7, 0, 5, 0.8); }
    const V = vlammen(groep(g, 0, 0.05, 0), { r: 0.24, hoog: pan ? 0.5 : 0.75 });
    return { g, leef: (t, a) => V(t, kracht(a, o)) };
  },
  // een brede brand, voor een schuur of een huis
  brand(o = {}) {
    const g = groep(); for (let i = 0; i < 5; i++) { const m = doos(g, i % 2 ? "#2a1c16" : "#4a2c1c", 0.14, 1.2 + los(i) * 0.7, 0.14, (i - 2) * 0.55, 0.5, 0, 1 + (i % 2)); m.rotation.z = (los(i, 2) - 0.5) * 0.7; }
    const V = [-0.8, 0, 0.8].map((x, i) => vlammen(groep(g, x, 0, 0.1), { r: 0.42, hoog: 1.9 + los(i) * 0.7, n: 14 }));
    return { g, leef: (t, a) => V.forEach((v, i) => v(t + i * 3, kracht(a, o))) };
  },
  // vuurschalen naast elkaar; gaan samen aan
  schalen({ n = 5, ...o } = {}) {
    const g = groep(), V = []; for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * 1.5; staaf(g, "#4a4a52", 0.05, 1, x, 0.5, 0, 1); mesh(g, new THREE.CylinderGeometry(0.3, 0.14, 0.2, 8), "#6a5a3a", x, 1.05, 0, 2); V.push(vlammen(groep(g, x, 1.1, 0), { r: 0.22, hoog: 0.7, n: 9 })); }
    return { g, leef: (t, a) => V.forEach((v, i) => v(t + i * 2, kracht(a, o))) };
  },
  // lampjes aan touwtjes tussen palen; uit: ze gaan (samen, of met om een voor een) uit
  lampjes({ n = 11, om = false, kleur = "#ffd84a", beurzen = false, breed = 6.4, ...o } = {}) {
    const g = groep(), L = []; for (const x of [-breed / 2, 0, breed / 2]) staaf(g, "#4a3222", 0.05, 2.5, x, 1.25, 0, 1);
    for (let i = 0; i < n; i++) {
      const x = ((i + 0.5) / n - 0.5) * breed, w = (((i + 0.5) / n) * 2) % 1, y = 2.35 - sin(w * PI) * 0.45, T = groep(g, x, y, 0);
      staaf(T, "#8a7a5a", 0.012, 0.3, 0, -0.12, 0, 2); if (beurzen && i % 3 === 1) { bol(T, "#8a5a32", 0.12, 0, -0.36, 0, 5); staaf(T, "#c9a040", 0.05, 0.05, 0, -0.25, 0, 6); continue; }
      L.push({ T, uitlamp: bol(T, "#5a4a3a", 0.085, 0, -0.34, 0, 3), aan: lichtbol(T, kleur, 0.1, 0, -0.34, 0), kern: lichtbol(T, "#fffbe0", 0.05, 0, -0.34, 0.07), i });
    }
    for (let i = 0; i < 24; i++) { const u = (i + 0.5) / 24, w = (u * 2) % 1, m = staaf(g, "#8a7a5a", 0.012, breed / 23, (u - 0.5) * breed, 2.4 - sin(w * PI) * 0.45, 0, 2); m.rotation.z = PI / 2 - cos(w * PI) * 0.42; }
    return { g, leef(t, a) { for (const { T, aan, kern, i } of L) { T.rotation.z = sin(t * 1.6 + i) * 0.12; const s = om ? a * n > i : a > 0, brandt = o.uit ? !s || (a < 0.5 && sin(t * 50 + i * 3) > 0.4) : !o.aan || s; aan.visible = kern.visible = brandt; aan.scale.setScalar(1 + sin(t * 7 + i * 2) * 0.12); } } };
  },
  // een zwevend lichtje: zwaait, en dooft of komt dichterbij (naar: meters naar voren)
  dwaallicht({ kleur = "#8af07a", naar = 0, y = 1.2, ...o } = {}) {
    const g = groep(), M = groep(g, 0, y, 0), buiten = lichtbol(M, kleur, 0.13, 0, 0, 0), kern = lichtbol(M, "#f4ffe0", 0.07, 0, 0, 0.09), S = [0, 1, 2, 3].map((i) => lichtbol(g, kleur, 0.03 + i * 0.004, 0, 0, 0));
    return { g, leef(t, a) { const k = max(0.001, kracht(a, o)) * (1 + sin(t * 9) * 0.12); M.position.set(sin(t * 1.3) * 0.28, y + sin(t * 2.1) * 0.14, zacht(a) * naar); buiten.scale.setScalar(k); kern.scale.setScalar(k); S.forEach((m, i) => { const u = (t * 0.7 + i / 4) % 1; m.position.set(M.position.x + sin(t * 3 + i * 2) * 0.2, M.position.y - u * 0.7, M.position.z); m.scale.setScalar(max(0.001, k * (1 - u))); }); g.visible = k > 0.02; } };
  },
  fakkel(o = {}) {
    const g = groep(); staaf(g, "#5a3a22", 0.045, 1.5, 0, 0.75, 0, 1); staaf(g, "#3a2a1a", 0.08, 0.18, 0, 1.5, 0, 2);
    const V = vlammen(groep(g, 0, 1.55, 0), { r: 0.13, hoog: 0.45, n: 8 }); return { g, leef: (t, a) => V(t, kracht(a, o)) };
  },
  // rook die opstijgt (altijd, of alleen als er iets gebeurt)
  rook({ kleur = "#4a4450", licht: hel = "#6e6878", hoog = 3.4, breed = 0.5, wolk = false } = {}) {
    const g = groep(), P = []; const N = wolk ? 34 : 22; for (let i = 0; i < N; i++) P.push(mesh(g, new THREE.SphereGeometry(0.15 + los(i, 6) * 0.13, 9, 7), i % 3 ? kleur : hel, 0, 0, 0, 1));
    return { g, leef(t, a) { P.forEach((m, i) => { const u = wolk ? a : (t * 0.16 + i / N) % 1, k = max(0.01, piek(u)) * (0.6 + u * 1.3); m.visible = k > 0.03; if (wolk) m.position.set(cos(i * 2.4) * breed * (0.6 + u * 2), 0.15 + los(i) * 1.7 + u * 0.7, sin(i * 2.4) * breed * (0.6 + u)); else m.position.set(sin(i * 3 + t * 0.4) * breed * (0.4 + u), u * hoog, sin(i * 5) * breed * 0.6); m.scale.setScalar(k * (wolk ? 1.15 : 0.8)); m.rotation.set(i + t * 0.3, i, 0); }); } };
  },
  // zonlicht valt schuin naar binnen
  lichtbaan({ kleur = "#fff0b0" } = {}) {
    const g = groep(); const V = []; for (let i = 0; i < 26; i++) V.push(licht(g, new THREE.BoxGeometry(0.04, 0.04, 0.04), kleur));
    const S = licht(g, new THREE.CircleGeometry(1, 20).rotateX(-PI / 2), kleur, 0, 0.01, 0);
    return { g, leef(t, a) { S.scale.set(0.9 * a + 0.001, 1, 0.5 * a + 0.001); V.forEach((m, i) => { const u = (t * 0.12 + los(i)) % 1; m.position.set((los(i, 2) - 0.5) * 1.6 + u, 2.6 * (1 - u), (los(i, 3) - 0.5) * 0.8); m.visible = a > los(i, 4); }); } };
  },
  // een mes of kegel die gloeit
  gloeimes({ kleur = "#8af07a" } = {}) { const g = groep(), m = licht(g, new THREE.ConeGeometry(0.05, 0.5, 5), kleur, 0, 1.1, 0); kegel(g, "#4a3222", 0.04, 0.16, 0, 0.8, 0, 1); return { g, leef(t) { m.scale.setScalar(1 + sin(t * 6) * 0.15); } }; },
};
