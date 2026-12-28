// Meet hoe diep het ene deel van een figuur in het andere steekt, zonder scherm. Elke vorm is een doos of rond om zijn
// eigen y-as (een bol, een cilinder, een romp): dan is "zit dit punt erin, en hoe diep" gewoon rekenen.
import * as THREE from "three";

const STAP = 0.04, v = new THREE.Vector3(), naar = new THREE.Matrix4();
const VAST = new Map();

// de vorm als lichaam: een doos, of per hoogte hoe breed hij is
function lichaam(g) {
  if (VAST.has(g)) return VAST.get(g);
  const p = g.attributes.position; g.computeBoundingBox();
  let uit = null;
  const boog = (g.parameters?.thetaLength ?? 7) < 6 && g.type === "CylinderGeometry";        // een gebogen plaat (scutum)
  if (g.type === "BoxGeometry" || boog) uit = { doos: g.boundingBox };
  else if (/Lathe|Cylinder|Sphere|Cone/.test(g.type)) {
    const rij = new Map();
    for (let i = 0; i < p.count; i++) { const y = Math.round(p.getY(i) * 1e4) / 1e4; rij.set(y, Math.max(rij.get(y) ?? 0, Math.hypot(p.getX(i), p.getZ(i)))); }
    uit = { doos: g.boundingBox, rond: [...rij].sort((a, b) => a[0] - b[0]) };
  }
  VAST.set(g, uit); return uit;
}
// hoe diep (in de maten van de vorm; negatief = erbuiten) [x, y, z] zit
function diepte(L, q, s) {
  const { min, max } = L.doos, hoog = Math.min(q.y - min.y, max.y - q.y) * s.y;
  if (hoog <= 0) return 0;
  if (!L.rond) return Math.max(0, Math.min(hoog, Math.min(q.x - min.x, max.x - q.x) * s.x, Math.min(q.z - min.z, max.z - q.z) * s.z));
  let i = 1; while (i < L.rond.length - 1 && L.rond[i][0] < q.y) i++;
  const [ya, ra] = L.rond[i - 1], [yb, rb] = L.rond[i], r = ra + (rb - ra) * Math.min(1, Math.max(0, (q.y - ya) / (yb - ya || 1)));
  return Math.max(0, Math.min(hoog, (r - Math.hypot(q.x, q.z)) * Math.min(s.x, s.z)));
}
// punten op de huid van een vorm, nooit verder dan STAP uit elkaar
const PUNTEN = new Map();
function punten(m) {
  const g = m.geometry; if (PUNTEN.has(g)) return PUNTEN.get(g);
  const p = g.attributes.position, idx = g.index, n = idx ? idx.count : p.count, zie = new Set(), uit = [], h = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
  for (let i = 0; i < n; i += 3) {
    h.forEach((x, j) => x.fromBufferAttribute(p, idx ? idx.getX(i + j) : i + j));
    const k = Math.max(1, Math.ceil(Math.max(h[0].distanceTo(h[1]), h[1].distanceTo(h[2]), h[2].distanceTo(h[0])) / STAP));
    for (let a = 0; a <= k; a++) for (let b = 0; a + b <= k; b++) {
      const q = h[0].clone().multiplyScalar(a / k).addScaledVector(h[1], b / k).addScaledVector(h[2], 1 - (a + b) / k), s = `${Math.round(q.x * 60)},${Math.round(q.y * 60)},${Math.round(q.z * 60)}`;
      if (!zie.has(s)) { zie.add(s); uit.push(q); }
    }
  }
  PUNTEN.set(g, uit); return uit;
}
export const zichtbaar = (wortel, niet = new Set()) => { const l = []; (function loop(o) { if (!o.visible || niet.has(o) || o.userData.doek) return; if (o.isMesh) l.push(o); o.children.forEach(loop); })(wortel); return l; };
// per houding hoeft elke vorm maar één keer omgerekend: roep nieuw() na elke applyPose
let omkeer = new Map();
export const nieuw = () => { omkeer = new Map(); };
const terugVan = (m) => omkeer.get(m) ?? omkeer.set(m, { om: m.matrixWorld.clone().invert(), s: m.getWorldScale(new THREE.Vector3()) }).get(m);
// het diepste punt van de vormen `in_` in de vormen `om`: { diep (m), plek, a, b }
export function steektIn(in_, om, { mag = () => true } = {}) {
  let erg = { diep: 0 };
  for (const b of om) {
    const L = lichaam(b.geometry); if (!L) continue;
    const { s, om: om_ } = terugVan(b), { min, max } = L.doos;
    const bol = b.geometry.boundingSphere ?? (b.geometry.computeBoundingSphere(), b.geometry.boundingSphere), mb = bol.center.clone().applyMatrix4(b.matrixWorld), rb = bol.radius * Math.max(s.x, s.y, s.z);
    for (const a of in_) {
      if (!a.geometry.boundingSphere) a.geometry.computeBoundingSphere();
      const sa = terugVan(a).s, ba = a.geometry.boundingSphere;
      if (v.copy(ba.center).applyMatrix4(a.matrixWorld).distanceTo(mb) > rb + ba.radius * Math.max(sa.x, sa.y, sa.z)) continue;
      naar.multiplyMatrices(om_, a.matrixWorld);
      // raakt de bol van a de doos van b?
      v.copy(ba.center).applyMatrix4(naar); const r = (ba.radius * Math.max(sa.x, sa.y, sa.z)) / Math.min(s.x, s.y, s.z);
      if (v.x < min.x - r || v.x > max.x + r || v.y < min.y - r || v.y > max.y + r || v.z < min.z - r || v.z > max.z + r) continue;
      for (const q of punten(a)) { const d = diepte(L, v.copy(q).applyMatrix4(naar), s); if (d > erg.diep && mag(q, a, b)) erg = { diep: d, plek: q.clone().applyMatrix4(a.matrixWorld), a, b }; }
    }
  }
  return erg;
}
// Hoe ver een been (de punten van `been`) buiten een rok steekt. Een rok is een buis van ringen: op de hoogte van het
// punt moet het binnen de ring blijven. wortel: het deel waar de rok aan hangt (rig.hips). kuiten: Map van vorm ->
// of hij ook van voren onder de rok uit steekt; van achteren doet een kuit dat bij een korte rok altijd.
export function doorRok(rok, been, wortel, kuiten) {
  const p = rok.geometry.attributes.position, { radialSegments: n, heightSegments: h } = rok.geometry.parameters, y = (i) => p.getY(i * (n + 1)) + rok.position.y, boven = y(0), hoog = boven - y(h);
  const LAAG = 0.01, ringen = new Map(), terug = wortel.matrixWorld.clone().invert();
  const ring = (l) => {
    const t = Math.min(h - 1e-6, Math.max(0, ((l * LAAG) / hoog) * h)), i = Math.floor(t), f = t - i, uit = new Float64Array(n * 2 + 2);
    for (let j = 0; j <= n; j++) { const a = i * (n + 1) + (j % n), b = a + n + 1; uit[j * 2] = (p.getX(a) * (1 - f) + p.getX(b) * f) * rok.scale.x; uit[j * 2 + 1] = (p.getZ(a) * (1 - f) + p.getZ(b) * f) * rok.scale.z; }
    ringen.set(l, uit); return uit;
  };
  let erg = { diep: 0 };
  for (const m of been) {
    naar.multiplyMatrices(terug, m.matrixWorld);
    for (const q of punten(m)) {
      v.copy(q).applyMatrix4(naar); if (v.y >= boven || v.y <= boven - hoog || (kuiten.has(m) && (v.z < 0 ? !rok.userData.lang : kuiten.get(m)))) continue;
      const l = Math.round((boven - v.y) / LAAG), R = ringen.get(l) ?? ring(l); let binnen = false;
      for (let j = 0; j < n * 2; j += 2) if (R[j + 1] > v.z !== R[j + 3] > v.z && v.x < ((R[j + 2] - R[j]) * (v.z - R[j + 1])) / (R[j + 3] - R[j + 1]) + R[j]) binnen = !binnen;
      if (binnen) continue;
      let af = 9;
      for (let j = 0; j < n * 2; j += 2) { const dx = R[j + 2] - R[j], dz = R[j + 3] - R[j + 1], t = Math.max(0, Math.min(1, ((v.x - R[j]) * dx + (v.z - R[j + 1]) * dz) / (dx * dx + dz * dz || 1))); af = Math.min(af, Math.hypot(v.x - R[j] - dx * t, v.z - R[j + 1] - dz * t)); }
      if (af > erg.diep) erg = { diep: af, plek: v.clone(), a: m, b: rok };
    }
  }
  return erg;
}
