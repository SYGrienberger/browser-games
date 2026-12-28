// Hoe breed en diep iemand is, met alles wat hij draagt, en of een punt daarin zit. Hoort bij ../botsen.js.
// Alles in de maten van de romp (rig.torso). Het lijf is per hoogte een ellips; een been en een arm zijn een staaf met
// een dikte.
import * as THREE from "three";

const LAAG = 0.03, as = new THREE.Vector3(), P = new THREE.Vector3(), tmp = new THREE.Vector3();
export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const duw = V();                      // de weg eruit, van de laatste diepst()

// Per laagje van LAAG hoog: hoe breed (x) en hoe diep (voor, achter). De top en onderkant lopen dicht.
function profiel(meshes, frame) {
  const naar = frame.matrixWorld.clone().invert(), m4 = new THREE.Matrix4(), rij = new Map();
  for (const m of meshes) {
    const p = m.geometry.attributes.position, ruw = m.userData.basis?.length ? m.userData.basis : p.array; m4.multiplyMatrices(naar, m.matrixWorld);
    // van hoek naar hoek (een lang vlak heeft in het midden geen hoekpunten)
    const n = m.geometry.index?.count ?? p.count, at = (i, v) => v.fromArray(ruw, 3 * (m.geometry.index ? m.geometry.index.getX(i) : i)).applyMatrix4(m4), a = V(), b = V();
    for (let i = 0; i < n; i++) {
      at(i, a); at(i % 3 === 2 ? i - 2 : i + 1, b);
      const k = Math.max(1, Math.ceil(Math.abs(a.y - b.y) / LAAG));
      for (let j = 0; j <= k; j++) {
        tmp.lerpVectors(a, b, j / k); const y = Math.round(tmp.y / LAAG), r = rij.get(y) ?? rij.set(y, [0, 0, 0]).get(y);
        r[0] = Math.max(r[0], Math.abs(tmp.x)); r[1] = Math.max(r[1], tmp.z); r[2] = Math.max(r[2], -tmp.z);
      }
    }
  }
  return rij;
}
const onder = (wortel, niet) => { const l = []; (function loop(o) { if (!o.visible || niet.has(o) || o.userData.doek) return; if (o.isMesh) l.push(o); o.children.forEach(loop); })(wortel); return l; };
const straal = (meshes, frame) => { let r = 0; for (const [a, b, c] of profiel(meshes, frame).values()) r = Math.max(r, Math.min(a, Math.max(b, c))); return r; };

export function meetLijf(rig) {
  rig.root.updateMatrixWorld(true);
  const los = new Set([rig.weapon, rig.shield, rig.ver, rig.koker, rig.losHaar, ...rig.doeken.map((d) => d.o)]);
  const romp = [...onder(rig.torso, new Set([...los, rig.R.sh, rig.L.sh, rig.head])), ...rig.rokken];
  const w = new THREE.Box3(), naar = rig.weapon.matrixWorld.clone().invert(), s = rig.weapon.scale.y;
  for (const m of onder(rig.weapon, new Set())) { m.geometry.computeBoundingBox(); w.union(m.geometry.boundingBox.clone().applyMatrix4(naar.clone().multiply(m.matrixWorld))); }
  return {
    romp: profiel(romp, rig.torso), hoofd: profiel(onder(rig.head, los), rig.head.parent),
    arm: { R: straal(onder(rig.R.fo, new Set([...los, rig.R.hand])), rig.R.fo), L: straal(onder(rig.L.fo, new Set([...los, rig.L.hand])), rig.L.fo) },
    boven: straal(onder(rig.R.up, new Set([...los, rig.R.fo])), rig.R.up),
    been: [dikte(onder(rig.Rl.hip, new Set([rig.Rl.knee])), rig.Rl.hip, rig.M), dikte(onder(rig.Rl.knee, new Set([rig.Rl.foot])), rig.Rl.knee, rig.M)],
    wapen: w.isEmpty() ? null : { van: w.min.y * s, tot: w.max.y * s, breed: Math.min(0.25, Math.max(w.max.x, w.max.z, -w.min.x, -w.min.z)), dik: Math.max(0.02, Math.min(0.055, w.max.x, w.max.z)) }, schild: Math.max(0, ...onder(rig.shield, new Set()).map((m) => { const b = new THREE.Box3().setFromBufferAttribute(m.geometry.attributes.position).getSize(V()); return Math.max(b.x, b.y, b.z) / 2; })),
  };
}

// hoe ver een been naar voren of opzij uitsteekt (een knieplaat, een wijde broekspijp): dan valt een rok daar ook overheen
const dikte = (meshes, frame, M) => { let r = 0; for (const [a, b] of profiel(meshes, frame).values()) r = Math.max(r, a, b); return Math.min(r > M.legR * 1.4 ? r * 1.1 : r, M.legR * 2.1); };

// Hoe diep punt p (met dikte r) in een ellipsenlijf zit; zet de weg eruit in uit.
function inLijf(rij, p, r, uit, kant) {
  const h = p.y / LAAG, a = Math.floor(h), A = rij.get(a), B = rij.get(a + 1); if (!A && !B) return 0;
  const f = h - a, mix = (i) => (A?.[i] ?? 0) * (1 - f) + (B?.[i] ?? 0) * f, rx = mix(0) + r, rz = mix(p.z >= 0 ? 1 : 2) + r;
  const k = Math.hypot(p.x / rx, p.z / rz); if (k >= 1) return 0;
  uit.set(p.x / (rx * rx) + (kant * 0.35) / rx, 0, p.z / (rz * rz)).normalize();             // liever naar de eigen kant
  // zo ver langs uit tot de rand van de ellips
  const ax = uit.x / rx, az = uit.z / rz, bx = p.x / rx, bz = p.z / rz, a2 = ax * ax + az * az, b2 = ax * bx + az * bz;
  return (-b2 + Math.sqrt(Math.max(0, b2 * b2 - a2 * (k * k - 1)))) / a2;
}
// Hetzelfde voor een staaf van a naar b met dikte dik.
export function inStaaf([a, b, dik], p, r, uit, kant) {
  as.subVectors(b, a); const t = Math.max(0, Math.min(1, tmp.subVectors(p, a).dot(as) / as.lengthSq()));
  uit.copy(p).sub(as.multiplyScalar(t).add(a)); const ver = uit.length(); if (ver >= dik + r) return 0;
  if (ver < 0.02) uit.x += kant * 0.02;
  uit.normalize(); return dik + r - ver;
}

// Waar een punt van de arm het diepst in zit: { d, uit }.
export function diepst(om, p, r, kant) {
  let d = 0;
  const kijk = (x) => { if (x > d) { d = x; duw.copy(P); } };
  kijk(inLijf(om.romp, p, r, P, kant));
  if (om.nek) { const lok = as.copy(p).sub(om.nek).clone(); kijk(inLijf(om.hoofd, lok, r, P, kant)); }
  for (const s of om.staven) kijk(inStaaf(s, p, r, P, kant));
  return d;
}

// De benen als staven, in de maten van de heupen.
export function benen(rig) {
  const M = rig.M, uit = [], dik = M.legR * 1.35, [boven, laag] = rig.lijf?.been ?? [0, 0];
  for (const k of ["Rl", "Ll"]) {
    const { hip, knee } = rig[k], a = hip.parent.position.clone(), b = V(0, -M.thigh, 0).applyQuaternion(hip.quaternion).add(a), c = V(0, -M.shin, 0).applyQuaternion(knee.quaternion).applyQuaternion(hip.quaternion).add(b);
    uit.push([a, b, Math.max(dik, boven)], [b, c, Math.max(dik * 0.88, laag)]);
  }
  return uit;
}
// Wat er om de armen heen zit in deze houding.
export function omgeving(rig) {
  const L = (rig.lijf ??= meetLijf(rig)), terug = rig.torso.quaternion.clone().invert();
  return { romp: L.romp, hoofd: L.hoofd, nek: rig.head.parent.position, staven: benen(rig).map(([a, b, r]) => [a.applyQuaternion(terug), b.applyQuaternion(terug), r]), terug };
}
