// Wat de modellen van de raidbazen delen: groepen, kettingen van schakels en wortels.
import { BOUW } from "../figuur.js";
const { THREE, mat, nummerDeel, cyl, cone, joint, D } = BOUW;
export const groep = () => new THREE.Group();
export const punt = (o, x, y, z) => joint(o, x, y, z);
export const draai = (o, x = 0, y = 0, z = 0) => { o.rotation.set(x, y, z); return o; };

// Een ketting van schakels langs +y; schakel(g, i) kleedt hem aan.
export function keten(ouder, n, lang, schakel) {
  const k = []; let g = ouder;
  for (let i = 0; i < n; i++) { g = joint(g, 0, i ? lang : 0, 0); schakel(g, i); k.push(g); }
  k.eind = joint(g, 0, lang, 0); return k;
}
export const HOUT = "#5d4027", HOUTD = "#3d2a1c", MODDER = "#4a3a2a", MOS = "#5f8a34";

// Een wortel die uit de grond komt: groei 0..1, krul in graden per schakel.
export function wortel(dik = 0.085, n = 8) {
  const g = groep(), h = mat(HOUT), d = mat(HOUTD), k = keten(g, n, 0.19, (s, i) => {
    const r = dik * (1 - i / (n + 0.6)); s.add(cyl(r * 0.86, r, 0.21, i % 3 === 2 ? d : h, 0, 0.1, 0, 7));
    if (i % 2) s.add(draai(cone(r * 0.4, 0.13, d, r * 0.9, 0.1, 0, 5), 0, 0, -1));
  });
  nummerDeel(g, 5); g.visible = false;
  g.zet = (groei, krul) => { g.visible = groei > 0.02; g.position.y = -(1 - groei) * n * 0.19; k.forEach((s, i) => { s.rotation.x = krul * D * (0.4 + i / n); }); };
  return g;
}
