// De vakken van een terrein als 3D-dingen, in dezelfde pixelstijl als de figuren (spel/pixel.js: mat en nummerDeel).
// Elk stuk staat op (0, 0, 0) en is 0,74 m breed (één vak). Geeft { g, plat?, leef(t)? }: plat ligt onder de schaduwen,
// leef laat het bewegen (t in seconden). links en rechts: zoveel meter loopt het door voorbij de rand van het veld.
import { THREE, mesh, doos, schijf, vlammen } from "../../kern/ruimte/bouw.js";

const VAK = 0.74, DIEP = 1.5;

export const STUK = {
  modder() {
    const g = new THREE.Group();
    schijf(g, "#1e130c", 0.43, 0.95, 0, 0.004, 0); schijf(g, "#5a3d26", 0.39, 0.88, 0, 0.008, 0); schijf(g, "#7d5836", 0.24, 0.5, -0.05, 0.012, -0.15);
    for (const [x, z, r] of [[-0.18, 0.4, 0.07], [0.16, 0.12, 0.09], [0.05, -0.55, 0.06], [-0.2, -0.25, 0.05], [0.2, 0.6, 0.05]]) schijf(g, "#b48a5a", r, r * 0.8, x, 0.016, z, 8);
    return { g, plat: true };
  },
  vuur() {
    const g = new THREE.Group();
    for (const [a, z] of [[0.3, 0.1], [-0.5, -0.12], [1.3, 0]]) { const m = doos(g, "#6a4426", 0.66, 0.09, 0.1, 0, 0.05, z, 1); m.rotation.y = a; }
    return { g, leef: vlammen(g, { plat: 1.5 }) };
  },
  // het water loopt door tot voorbij de rand van het veld
  water({ links, rechts }) {
    const g = new THREE.Group(), b = VAK + links + rechts, mx = (rechts - links) / 2, rimpels = [], half = links || rechts ? 9 : DIEP;
    const vlak = mesh(g, new THREE.PlaneGeometry(b, half * 2).rotateX(-Math.PI / 2), "#2f6f9a", mx, 0.006, 0, 1); vlak.renderOrder = -1;
    for (const kant of [!links && -1, !rechts && 1].filter(Boolean)) mesh(g, new THREE.PlaneGeometry(0.05, half * 2).rotateX(-Math.PI / 2), "#bfe8ff", mx + kant * b / 2, 0.01, 0, 2);
    for (let i = 0; i < 16 + b * 6; i++) rimpels.push({ m: mesh(g, new THREE.PlaneGeometry(0.22, 0.03).rotateX(-Math.PI / 2), i % 3 ? "#7fd0e8" : "#bfe8ff", 0, 0.012, 0, 3), x: mx + (((i * 0.618) % 1) - 0.5) * (b - 0.2), z: (((i * 0.382 + 0.1) % 1) - 0.5) * half * 1.9, i });
    return { g, plat: true, leef(t) { for (const r of rimpels) { r.m.position.set(r.x + Math.sin(t * 1.4 + r.i) * 0.05, 0.012, r.z); r.m.scale.x = 0.5 + 0.5 * Math.sin(t * 2 + r.i * 1.7) ** 2; } } };
  },
  rots() {
    const g = new THREE.Group(), steen = (kleur, r, h, x, z, a) => { const m = mesh(g, new THREE.CylinderGeometry(r * 0.82, r, h, 7), kleur, x, h / 2, z, 1); m.rotation.y = a; return m; };
    steen("#8a92a0", 0.42, 0.14, 0, 0, 0.3); steen("#7a8290", 0.3, 0.11, -0.2, 0.42, 1); steen("#8a92a0", 0.28, 0.12, 0.17, -0.42, 2); steen("#c9cfd8", 0.14, 0.17, -0.27, -0.24, 0.7); steen("#5e6673", 0.12, 0.09, 0.36, 0.3, 0.2);
    return { g };
  },
  bliksem() {
    const g = new THREE.Group(), licht = schijf(g, "#ffd84a", 0.4, 0.7, 0, 0.006, 0, 20), kern = schijf(g, "#fff3b0", 0.2, 0.36, 0, 0.01, 0, 20);
    return { g, plat: true, leef(t) { const aan = Math.floor(t * 5) % 2; licht.scale.set(aan ? 0.42 : 0.34, 1, aan ? 0.75 : 0.6); kern.visible = !!aan; } };
  },
  gunst() {
    const g = new THREE.Group(), brood = new THREE.Group(); g.add(brood);
    const m = mesh(brood, new THREE.SphereGeometry(1, 10, 6), "#c98a45", 0, 0, 0, 1); m.scale.set(0.21, 0.12, 0.13); for (const x of [-0.09, 0, 0.09]) doos(brood, "#fff3d6", 0.025, 0.03, 0.14, x, 0.1, 0, 2);
    return { g, leef(t) { brood.position.y = 0.32 + Math.sin(t * 2) * 0.05; brood.rotation.y = t * 1.2; } };
  },
};

// Een rij puntige palen aan de rand van het veld; k: 1 = de linkerkant.
export function palissade(k) {
  const g = new THREE.Group();
  for (let i = -5; i <= 5; i++) for (const [r, h] of [[0, 0.95], [1, 0.6]]) {
    if (r && i % 2) continue;
    const m = new THREE.Group(); m.position.set(-k * 0.35 + k * r * 0.3, 0, i * 0.26); m.rotation.z = -k * 0.35; g.add(m);
    mesh(m, new THREE.CylinderGeometry(0.06, 0.07, h, 6), i % 2 ? "#6a4426" : "#9a6a3a", 0, h / 2, 0, 1); mesh(m, new THREE.ConeGeometry(0.06, 0.18, 6), "#f3e6cc", 0, h + 0.09, 0, 2);
  }
  return g;
}
