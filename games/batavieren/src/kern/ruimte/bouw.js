// De blokken waar losse 3D-dingen van gemaakt worden (terrein, struiken, vuur …), in de pixelstijl van de figuren.
// deel (1 t/m 9): dingen met een ander nummer krijgen er een lijn tussen (spel/pixel.js: nummerDeel).
import { BOUW } from "../../spel/figuur.js";
import { mat, nummerDeel, gloed } from "../../spel/pixel.js";

export const { THREE } = BOUW;
export const groep = (ouder = null, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); ouder?.add(g); return g; };
export const mesh = (g, vorm, kleur, x = 0, y = 0, z = 0, deel = 1) => { const m = new THREE.Mesh(vorm, mat(kleur)); m.position.set(x, y, z); g.add(m); nummerDeel(m, deel); return m; };
export const doos = (g, kleur, b, h, d, x, y, z, deel) => mesh(g, new THREE.BoxGeometry(b, h, d), kleur, x, y, z, deel);
export const staaf = (g, kleur, r, h, x, y, z, deel, top = r) => mesh(g, new THREE.CylinderGeometry(top, r, h, 7), kleur, x, y, z, deel);
export const bol = (g, kleur, r, x, y, z, deel, plat = 1) => { const m = mesh(g, new THREE.SphereGeometry(r, 8, 6), kleur, x, y, z, deel); m.scale.y = plat; return m; };
export const kegel = (g, kleur, r, h, x, y, z, deel, n = 6) => mesh(g, new THREE.ConeGeometry(r, h, n), kleur, x, y, z, deel);
export const schijf = (g, kleur, rx, rz, x, y, z, n = 14, deel = 1) => { const m = mesh(g, new THREE.CircleGeometry(1, n).rotateX(-Math.PI / 2), kleur, x, y, z, deel); m.scale.set(rx, 1, rz); return m; };
// iets dat zelf licht geeft: blijft helder als het donker wordt
const gloeden = new Map();
const gloeit = (kleur, binnen) => { const k = kleur + binnen; if (!gloeden.has(k)) { const m = gloed(kleur); if (binnen) m.side = THREE.BackSide; gloeden.set(k, m); } return gloeden.get(k); };
export const licht = (g, vorm, kleur, x = 0, y = 0, z = 0, binnen = false) => { const m = new THREE.Mesh(vorm, gloeit(kleur, binnen)); m.position.set(x, y, z); g.add(m); return m; };
export const lichtbol = (g, kleur, r, x, y, z) => licht(g, new THREE.SphereGeometry(r, 8, 6), kleur, x, y, z);
// een vast "toeval" (0..1) per nummer: een struik ziet er elke keer hetzelfde uit
export const los = (i, k = 1) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };

// Vlammen: tongen die flakkeren. Van de buitenste lagen zie je alleen de binnenkant, zo schijnt het hete hart er van elke
// kant doorheen. Geeft leef(t, sterk).
export function vlammen(g, { r = 0.27, hoog = 0.62, n = 12, kleuren = ["#d8343c", "#ff8a2a", "#ffd84a"], plat = 1 } = {}) {
  const vorm = new THREE.ConeGeometry(1, 1, 5).translate(0, 0.5, 0), tongen = [];
  for (let i = 0; i < n; i++) {
    const a = i * 2.4, q = r * Math.sqrt(i / n), dik = r * 0.45;
    tongen.push({ a, h: hoog * (1 - (q / r) * 0.45), m: [[1, dik], [0.72, dik * 0.7], [0.42, dik * 0.42]].map(([h, d], j) => { const o = licht(g, vorm, kleuren[j], Math.cos(a) * q, 0.04 + j * 0.004, Math.sin(a) * q * plat, j < kleuren.length - 1); o.userData = { h, d }; return o; }) });
  }
  return (t, sterk = 1) => { for (const { m, a, h } of tongen) { const nu = Math.max(0.001, sterk * h * (0.6 + 0.4 * Math.abs(Math.sin(a * 3 + t * 6)) + 0.2 * Math.sin(a * 5 - t * 11))); for (const o of m) { const d = o.userData.d * Math.min(1, sterk + 0.1); o.scale.set(d, nu * o.userData.h, d); o.rotation.z = Math.sin(t * 5 + a) * 0.12; o.visible = sterk > 0.02; } } };
}

// Een pol bladeren: veel kleine blaadjes om een donkere kern, per kleur één vorm (dus goedkoop om te tekenen).
export function loof(g, kleuren, x, y, z, r, { n = 54, blad = 0.11, plat = 0.85, deel = 1, zaad = 1 } = {}) {
  const P = groep(g, x, y, z), v = new THREE.Vector3(), M = new THREE.Matrix4(), E = new THREE.Euler(), Q = new THREE.Quaternion(), S = new THREE.Vector3();
  bol(P, kleuren[0], r * 0.8, 0, 0, 0, deel, plat);
  kleuren.forEach((kleur, k) => {
    const plek = [], vorm = new THREE.OctahedronGeometry(blad, 0);
    for (let i = k; i < n; i += kleuren.length) {
      const h = 1 - ((i + 0.5) / n) * 1.75, a = i * 2.4 + zaad, q = Math.sqrt(Math.max(0, 1 - h * h)), u = r * (0.8 + los(i, zaad) * 0.3);
      M.compose(v.set(Math.cos(a) * q * u, h * u * plat, Math.sin(a) * q * u), Q.setFromEuler(E.set(los(i, 2) * 3, a, los(i, 3) * 3)), S.set(1.25, 0.45, 0.8).multiplyScalar(0.8 + los(i, 4) * 0.5));
      const b = vorm.clone().applyMatrix4(M).attributes.position; for (let j = 0; j < b.count; j++) plek.push(b.getX(j), b.getY(j), b.getZ(j));
    }
    const G = new THREE.BufferGeometry(); G.setAttribute("position", new THREE.Float32BufferAttribute(plek, 3)); G.computeVertexNormals(); mesh(P, G, kleur, 0, 0, 0, 1 + ((deel + k) % 9));
  });
  return P;
}
