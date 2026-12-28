// Bouwstenen voor de stijlen per gebied (data/stijlen.js). Een stijl is alleen een vorm: { naam, als, build }. als: het model
// (WAPENS, PANTSER) waar hij de plaats van inneemt; dat geeft de vechtwaarden, de slag en het spoor.
import * as THREE from "three";
import { mat } from "../../pixel.js";
import { C, mesh, cyl, ball, box, cone, doek } from "../bouw.js";
import { tex, shade } from "../bouw.js";

// een kleur: een naam uit C (dan werkt elke stof), of een vaste
export const k = (kleur, map, side) => mat(C[kleur] ?? kleur, map, side);
export const rondom = (n, f) => { for (let i = 0; i < n; i++) f((i / n) * Math.PI * 2, i); };
export const kanten = (f) => { f(1); f(-1); };
export const draai = (o, x = 0, y = 0, z = 0) => { o.rotation.set(x, y, z); return o; };
export const rek = (o, x, y, z) => { o.scale.set(x, y, z); return o; };
// een plat stuk met een omtrek [[x, y], …], d dik. voor: de x wijst naar voren (een bijl), anders opzij.
export function vlak(pts, d, kleur, { x = 0, y = 0, z = 0, voor = false } = {}) {
  const s = new THREE.Shape(pts.map(([a, b]) => new THREE.Vector2(a, b))), g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false });
  g.translate(0, 0, -d / 2); if (voor) g.rotateY(-Math.PI / 2);
  return mesh(g, typeof kleur === "string" ? k(kleur) : kleur, x, y, z);
}
export const hoep = (r, dik, kleur, x = 0, y = 0, z = 0, rx = 0, ry = 0, boog = Math.PI * 2, seg = 16) => draai(mesh(new THREE.TorusGeometry(r, dik, 5, seg, boog), k(kleur), x, y, z), rx, ry);
// een kromme hoorn, slagtand of tak: bollen en kegels langs een lijn van punten
export function hoorn(pts, r, kleur, eind = 0.25) {
  const g = new THREE.Group(), op = new THREE.Vector3(0, 1, 0), P = pts.map((p) => new THREE.Vector3(...p)), n = P.length - 1, dik = (i) => r * (1 - (1 - eind) * (i / n));
  for (let i = 0; i < n; i++) {
    const d = P[i + 1].clone().sub(P[i]), m = cyl(dik(i + 1), dik(i), d.length(), k(kleur), 0, 0, 0, 6);
    m.position.copy(P[i]).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(op, d.clone().normalize()); g.add(m);
    if (i) g.add(ball(dik(i), k(kleur), ...P[i].toArray(), 6, 5)); if (i === n - 1 && eind > 0.35) g.add(ball(dik(n), k(kleur), ...P[n].toArray(), 7, 5));
  }
  return g;
}
// een veer, langs +y
export const veer = (lang, kleur, breed = 0.022, d = 0.01) => vlak([[0, 0], [breed, lang * 0.3], [breed * 0.9, lang * 0.75], [0, lang], [-breed * 0.9, lang * 0.75], [-breed, lang * 0.3]], d, kleur);
// een vleugel van n veren die naar achteren uitwaaiert (langs −z, omhoog)
export function vleugel(n, lang, kleur, kleur2 = kleur) {
  const g = new THREE.Group();
  for (let i = 0; i < n; i++) { const v = veer(lang * (1 - i * 0.16), i % 2 ? kleur2 : kleur, 0.028, 0.014); v.rotation.order = "YXZ"; v.rotation.set(-0.35 - i * 0.38, 0, 0); const h = new THREE.Group(); h.rotation.y = 0; v.geometry.rotateY(Math.PI / 2); h.add(v); g.add(h); }
  return g;
}
// runen: een paar korte schuine streepjes boven elkaar
export const runen = (n, y, stap, z, kleur = "gold", s = 0.012) => { const g = new THREE.Group(); for (let i = 0; i < n; i++) g.add(draai(box(s, stap * 0.75, 0.006, k(kleur), 0, y + i * stap, z), 0, 0, i % 2 ? 0.6 : -0.6), draai(box(s, stap * 0.75, 0.006, k(kleur), 0, y + i * stap, -z), 0, 0, i % 2 ? 0.6 : -0.6)); return g; };

// ---- aan een wapen
export const steel = (w, r, lang, y, kleur = "wood", onder = r) => w.add(cyl(r, onder, lang, k(kleur), 0, y, 0, 7));
export const banden = (w, r, kleur, ...hoogtes) => { for (const y of hoogtes) w.add(cyl(r, r, 0.024, k(kleur), 0, y, 0, 7)); };
// een vaantje aan een schacht: wappert, telt niet mee als iets hards
export const vaan = (b, h, kleur, y, punt = 0.4) => doek(vlak([[0.015, h / 2], [b, h / 2], [b * (1 - punt), 0], [b, -h / 2], [0.015, -h / 2]], 0.01, kleur, { y, voor: true }));
export const kwast = (kleur, y, r = 0.04, h = 0.12) => doek(cone(r, h, k(kleur), 0, y, 0, 7));
// een steel of knop steekt hooguit ONDER onder de vuist uit, anders raakt hij de onderarm; een speer (lang) mag wel
const ONDER = 0.135, doos = new THREE.Box3();
function kort(w) {
  w.updateWorldMatrix(true, true); const terug = w.matrixWorld.clone().invert(); let y = 0;
  w.traverse((m) => { if (m.isMesh) { m.geometry.computeBoundingBox(); y = Math.min(y, doos.copy(m.geometry.boundingBox).applyMatrix4(terug.clone().multiply(m.matrixWorld)).min.y); } });
  if (y < -ONDER && y > -0.3) for (const c of w.children) c.position.y += -ONDER - y;
}
// maakt van { id: [naam, als, bouw(w, rig, M, o)] } de modellen van een laag; deel: waarin je bouwt (rig.weapon, rig.shield)
export const reeks = (lijst, deel) => Object.fromEntries(Object.entries(lijst).map(([id, [naam, als, bouw]]) => [id, { naam, als, build: (rig, M, o) => { bouw(deel ? rig[deel] : rig, rig, M, o); if (deel === "weapon") kort(rig.weapon); } }]));

// ---- getekende stofjes
const doekje = (naam, b, h, herhaal, ...lagen) => tex(naam + JSON.stringify(lagen), b, h, (x) => { for (const [kl, ...vakken] of lagen) { x.fillStyle = kl; for (const v of vakken) x.fillRect(...v); } }, herhaal);
export const zigzag = (a, b) => doekje("zig", 8, 12, [6, 1], [a, [0, 0, 8, 12]], [b, ...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => [i, 5 + (i < 4 ? i : 7 - i) - 2, 1, 2]), [0, 1, 8, 1]]);
export const strepen = (a, b, n = 6) => doekje("dwars", 2, 4, [1, n], [a, [0, 0, 2, 4]], [b, [0, 0, 2, 2]]);
export const kabel = (a) => doekje("kabel", 8, 6, [6, 5], [a, [0, 0, 8, 6]], [shade(a, 0.68), [0, 0, 1, 6], [4, 0, 1, 6], [1, 1, 1, 1], [2, 2, 1, 1], [3, 3, 1, 1]], [shade(a, 1.2), [2, 0, 1, 1], [3, 1, 1, 1], [6, 0, 1, 6]]);
export const bladeren = (a) => doekje("blad", 8, 8, [7, 6], [shade(a, 0.62), [0, 0, 8, 8]], [a, [1, 0, 2, 5], [0, 1, 4, 2], [5, 4, 2, 4], [4, 5, 4, 2], [5, 0, 2, 1]], [shade(a, 1.3), [1, 1, 1, 2], [5, 5, 1, 2]]);
export const schub = (a, b) => doekje("vis", 8, 8, [7, 6], [b, [0, 0, 8, 8]], [a, [0, 0, 3, 3], [0, 3, 2, 1], [4, 4, 3, 3], [4, 7, 2, 1], [7, 0, 1, 2]], [shade(a, 1.2), [0, 0, 2, 1], [4, 4, 2, 1]]);
export const planken = (a, n = 5) => doekje("plank", 6, 8, [n, 1], [a, [0, 0, 6, 8]], [shade(a, 0.55), [0, 0, 1, 8]], [shade(a, 0.82), [3, 1, 1, 3], [2, 5, 1, 2]]);
export const vlecht = (a) => doekje("riet", 6, 6, [5, 6], [a, [0, 0, 6, 6]], [shade(a, 0.6), [0, 0, 3, 1], [3, 3, 3, 1], [0, 0, 1, 3], [3, 3, 1, 3]], [shade(a, 1.18), [1, 1, 2, 1], [4, 4, 2, 1]]);
export const netwerk = (a, b) => doekje("net", 6, 6, [8, 5], [a, [0, 0, 6, 6]], [b, ...[0, 1, 2, 3, 4, 5].flatMap((i) => [[i, i, 1, 1], [5 - i, i, 1, 1]])]);
export const vlekken = (a, b) => doekje("vlek", 8, 8, [4, 4], [a, [0, 0, 8, 8]], [b, [1, 1, 2, 2], [5, 3, 2, 1], [6, 4, 1, 1], [2, 6, 2, 1]]);
// een mantel met een zoom onderaan (de uv van een mantel loopt van schouder naar zoom)
export const zoom = (a, b, breed = 3) => doekje("zoom", 1, 32, [1, 1], [a, [0, 0, 1, 32]], [b, [0, 0, 1, breed], [0, breed + 1, 1, 1]]);
export const verenT = (a, b) => doekje("veren", 6, 8, [7, 5], [a, [0, 0, 6, 8]], [b, [0, 0, 1, 7], [3, 0, 1, 3], [3, 4, 1, 4], [1, 0, 1, 1], [4, 4, 1, 1]], [shade(a, 1.35), [2, 2, 1, 4], [5, 5, 1, 2]]);
