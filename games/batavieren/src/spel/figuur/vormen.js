// Losse vormen die meer doen dan een kubus of cilinder: plooien, mantels, klingen.
import * as THREE from "three";
import { mat } from "../pixel.js";
import { C, mesh } from "./bouw.js";

// ---- vormen met een contour: [[hoogte 0..1, straal], ...], net als een cilinder rond zijn midden
export function vorm(h, r, pts, seg) {
  const g = new THREE.LatheGeometry(pts.map(([t, k]) => new THREE.Vector2(Math.max(0.0005, k * r), (t - 0.5) * h)), seg);
  g.rotateY(Math.PI); return g;
}
// rok: loopt uit en krijgt naar onderen toe plooien (vanaf: 1 = overal evenveel, voor de zoom)
export function plooi(top, bot, len, vanaf = 0) {
  const g = new THREE.CylinderGeometry(top, bot, len, 40, vanaf ? 1 : Math.max(4, Math.round(len / 0.05)), true), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), t = vanaf || 0.5 - p.getY(i) / len, k = 1 + 0.06 * t * Math.sin(Math.atan2(x, z) * 8); p.setX(i, x * k); p.setZ(i, z * k); }
  g.computeVertexNormals(); return g;
}
// mantel: een baan om de rug, van de schouders naar beneden steeds wijder; rafel = vacht
export function cape(M, len, golf, rafel) {
  const A = 28, E = 8, pos = [], uv = [], idx = [], buik = Math.max(0, M.waistR - 0.18) * 1.5;   // ruimer bij een dikke taille
  for (let i = 0; i <= A; i++) for (let j = 0; j <= E; j++) {
    const a = -1.7 + (3.4 * i) / A, t = j / E, k = 1 + golf * t * Math.sin(a * 7) * 1.4;
    const ruim = buik * Math.min(1, t * 1.8), rx = (M.shoulderX * (1.08 + 0.22 * t) + ruim) * k, rz = (M.chestR * M.depth + 0.05 + 0.07 * t + ruim) * k;
    pos.push(Math.sin(a) * rx, -t * len - (rafel && j === E ? (i % 3) * 0.028 : 0), -Math.cos(a) * rz); uv.push(i / A, t);
  }
  for (let i = 0; i < A; i++) for (let j = 0; j < E; j++) { const a = i * (E + 1) + j, b = a + E + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
// bontkraag met een gerafelde onderrand
export function kraag(rt, rb, h) {
  const g = new THREE.CylinderGeometry(rt, rb, h, 24, 2, false), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) if (p.getY(i) < -h * 0.4) { const n = Math.round((Math.atan2(p.getX(i), p.getZ(i)) / Math.PI) * 12); p.setY(i, p.getY(i) - (Math.abs(n) % 2) * 0.03); }
  g.computeVertexNormals(); return g;
}
// kling: ruitvormige doorsnede, zodat één helft licht vangt en de andere niet
export function kling(b, h, pts, y) {
  const g = vorm(h, b, pts, 4).toNonIndexed(); g.scale(1, 1, 0.42); g.computeVertexNormals();
  const m = mesh(g, mat(C.metal), 0, y + h / 2, 0); return m;
}
export function bijlblad() {
  const s = new THREE.Shape(); s.moveTo(0, 0.06); s.lineTo(0.1, 0.09); s.quadraticCurveTo(0.17, 0.13, 0.19, 0.15); s.quadraticCurveTo(0.24, 0, 0.17, -0.16); s.quadraticCurveTo(0.12, -0.08, 0, -0.04);
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.024, bevelEnabled: false, curveSegments: 5 }); g.translate(0, 0.55, -0.012); g.rotateY(-Math.PI / 2);
  return mesh(g, mat(C.metal));
}
