// Bouwstenen voor kapsels en baarden: een schil om de schedel, lokken, vlechten, en haar dat over de
// kleding heen valt.
import * as THREE from "three";
import { mat } from "../pixel.js";
import { tex, shade, C, box, cyl, ball, cone, add } from "./bouw.js";

export const meng = (a, b, t) => "#" + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, "0")).join("");

// ---- haar: een schil om de schedel met een echte haarlijn
export const hairTex = (c) => tex("hair" + c, 8, 8, (x) => { x.fillStyle = c; x.fillRect(0, 0, 8, 8); x.fillStyle = shade(c, 0.78); for (const i of [1, 4, 6]) x.fillRect(i, 0, 1, 8); x.fillStyle = shade(c, 1.18); x.fillRect(2, 0, 1, 5); }, [6, 1]);
export const hairMat = (c) => mat("#ffffff", hairTex(c), THREE.DoubleSide);
// punt op de schedel: az 0 = voor, +az = rechts (+x), el 0 = ooghoogte
export const surf = (az, el, r) => new THREE.Vector3(r * Math.cos(el) * Math.sin(az) * 0.92, r * Math.sin(el) * 1.05, r * Math.cos(el) * Math.cos(az));
// laagste elevatie van het haar per richting: hoog op het voorhoofd, boven de oren, laag in de nek
export function hairline(az, lift = 0) {
  const a = Math.abs(((az + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI) / Math.PI; // 0 voor .. 1 achter
  const pts = [[0, 0.5], [0.3, 0.32], [0.45, 0.12], [0.6, -0.1], [0.8, -0.55], [1, -0.7]];
  for (let i = 1; i < pts.length; i++) if (a <= pts[i][0]) { const [a0, e0] = pts[i - 1], [a1, e1] = pts[i]; return e0 + ((a - a0) / (a1 - a0)) * (e1 - e0) + lift; }
  return -0.7 + lift;
}
export function hairShell(head, m, { r = 0.13, line = 0, part = false, tot = () => Math.PI / 2, vanaf = 0 } = {}) {
  const A = 28, E = 7, pos = [], uv = [], idx = [];
  for (let i = 0; i <= A; i++) {
    const az = vanaf + (i / A) * 2 * (Math.PI - vanaf) - (vanaf ? 0 : Math.PI), lo = hairline(az, line), top = tot(az);
    for (let j = 0; j <= E; j++) {
      const el = lo + (Math.max(0, top - lo) * j) / E;
      const dip = part && Math.abs(Math.sin(az)) < 0.08 && el > 0.9 ? 0.993 : 1;  // scheiding
      const p = surf(az, el, r * dip); pos.push(p.x, p.y, p.z); uv.push(i / A, j / E);
    }
  }
  for (let i = 0; i < A; i++) for (let j = 0; j < E; j++) { const a = i * (E + 1) + j, b = a + E + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  const s = new THREE.Mesh(g, m); head.add(s); return s;
}
// pony: plukjes langs de haarlijn op het voorhoofd
export function fringe(head, m, n, len, side = false) {
  for (let i = 0; i < n; i++) {
    const az = -0.75 + (1.5 * i) / (n - 1) + (side ? 0.25 : 0), el = hairline(az) + 0.02, p = surf(az, el, 0.132);
    const c = cone(0.022, len + (i % 2) * 0.012, m, p.x, p.y - len * 0.35, p.z + 0.006, 4); c.rotation.set(Math.PI + 0.35, az, 0); head.add(c);
  }
}
export function sideburns(head, m) { for (const s of [-1, 1]) { const p = surf(s * 1.38, 0.0, 0.124); head.add(box(0.018, 0.06, 0.03, m, p.x, p.y - 0.01, p.z)); } }
export function spike(head, m, az, el, r, h, w) { const n = surf(az, el, 1).normalize(), p = surf(az, el, r + h * 0.4); const c = cone(w, h, m, p.x, p.y, p.z, 4); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), n); head.add(c); }
// stuk haar tussen twee punten (taps)
export const V = (p) => (p.isVector3 ? p : new THREE.Vector3(...p));
export function seg(head, m, a, b, r1, r2) { a = V(a); b = V(b); const d = b.clone().sub(a), c = cyl(r2, r1, d.length(), m, 0, 0, 0, 7); c.position.copy(a).addScaledVector(d, 0.5); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); head.add(c); return c; }
export function chain(head, m, pts, rs) { for (let i = 1; i < pts.length; i++) { seg(head, m, pts[i - 1], pts[i], rs[i - 1], rs[i]); head.add(ball(rs[i], m, ...V(pts[i]).toArray(), 7, 5)); } }
// vlecht: schuin verspringende knotjes in twee tinten, met een bandje onderaan. om(p, r): waar hij over kleding heen moet
export function braid(head, color, start, step, n, r, om = null) {
  const a = mat(color), b = mat(shade(color, 0.8)), p = V(start).clone(), stap = V(step);
  for (let i = 0; i < n; i++) {
    om?.(p, r); const q = ball(r * (1 - i * 0.07), i % 2 ? a : b, p.x + (i % 2 ? 0.007 : -0.007), p.y, p.z, 7, 5); q.scale.set(1, 1.35, 0.85); q.rotation.z = i % 2 ? 0.4 : -0.4; head.add(q);
    p.add(stap);
  }
  om?.(p, r);
  head.add(cyl(r * 0.55, r * 0.55, 0.02, mat(C.gold), p.x, p.y + 0.02, p.z, 8));
  head.add(cone(r * 0.6, 0.05, a, p.x, p.y - 0.015, p.z, 6).rotateX(Math.PI));
}
// Haar dat tot voorbij de nek hangt, valt over de kleding heen: een straal van achteren (of van voren) zoekt
// het buitenste oppervlak van de romp met alles wat eroverheen zit, en het punt komt daar net buiten.
export const straal = new THREE.Raycaster(), RICHTING = { achter: new THREE.Vector3(0, 0, 1), voor: new THREE.Vector3(0, 0, -1) };
export function rompDelen(rig) {
  const l = []; rig.root.updateMatrixWorld(true);
  const loop = (g) => { for (const o of g.children) { if (o === rig.head || o === rig.R.sh || o === rig.L.sh) continue; if (o.isMesh) l.push(o); loop(o); } };
  loop(rig.torso); return l;
}
export function buiten(rig, kant) {
  const delen = rompDelen(rig), s = kant === "voor" ? 1 : -1, van = new THREE.Vector3();
  return (p, r = 0) => {
    straal.set(rig.head.localToWorld(van.set(p.x, p.y, s * 2)), RICHTING[kant]);
    const raak = straal.intersectObjects(delen, false)[0]; if (!raak) return p;
    const z = rig.head.worldToLocal(raak.point).z + s * (r * 0.7 + 0.014);
    p.z = s > 0 ? Math.max(p.z, z) : Math.min(p.z, z); return p;
  };
}
// Wat los hangt draait niet met het hoofd mee maar blijft langs de romp (applyPose draait het terug).
export function los(rig) {
  if (!rig.losHaar) { const g = new THREE.Group(), i = new THREE.Group(); g.position.set(0, -0.03, 0); i.position.set(0, 0.03, 0); g.add(i); rig.head.add(g); rig.losHaar = g; }
  return rig.losHaar.children[0];
}
// Het lange stuk van een baard: hangt onder zijn kin en zwaait mee (zwaai.js).
export function losBaard(rig) {
  if (!rig.losBaard) { const g = new THREE.Group(), i = new THREE.Group(); g.position.set(0, -0.12, 0.07); i.position.set(0, 0.12, -0.07); g.add(i); rig.head.add(g); rig.losBaard = g; }
  return rig.losBaard.children[0];
}
export const over = (rig) => buiten(rig, "achter"), voor = (rig) => buiten(rig, "voor");
export const hang = (rig, m, pts, rs) => { const o = over(rig); chain(los(rig), m, pts.map((p, i) => o(V(p).clone(), rs[i])), rs); };

// lang haar: een gordijn achter langs de rug. punten: hoe rafelig de onderrand is
export function curtain(rig, m, len, spread, { punten = 0.02, wijd = 0.03, r = 0.121 } = {}) {
  const A = 16, E = 16, pos = [], uv = [], idx = [], o = over(rig), p = new THREE.Vector3();
  for (let i = 0, zv = 0; i <= A; i++) for (let j = 0; j <= E; j++) {
    const a = Math.PI - spread / 2 + (spread * i) / A, t = j / E, k = r + wijd * t;
    p.set(Math.sin(a) * k * 0.98, -0.01 - t * len - (j === E ? (i % 2) * punten : 0), Math.cos(a) * k * 0.86 - 0.01);
    if (Math.cos(a) < -0.2) o(p); if (j) p.z = Math.min(p.z, zv); zv = p.z; pos.push(p.x, p.y, p.z); uv.push(i / A, t);
  }
  for (let i = 0; i < A; i++) for (let j = 0; j < E; j++) { const a = i * (E + 1) + j, b = a + E + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  los(rig).add(new THREE.Mesh(g, m));
}
// opgeschoren zijkanten: een dunne schaduw op de huid, met bovenop een baan haar van voorhoofd tot kruin
export const geschoren = (rig, o) => hairShell(rig.head, mat(meng(rig.P.skin, o.kleur, 0.3)), { r: 0.1225 });
export function baan(head, m, r, breed, tot = 2.3) {
  const A = 6, E = 12, pos = [], uv = [], idx = [];
  for (let i = 0; i <= A; i++) for (let j = 0; j <= E; j++) {
    const b = -breed + (2 * breed * i) / A, e = 0.62 + ((tot - 0.62) * j) / E, k = r * (1 - 0.06 * (b / breed) ** 2);
    pos.push(Math.sin(b) * k * 0.92, Math.cos(b) * Math.sin(e) * k * 1.05, Math.cos(b) * Math.cos(e) * k); uv.push(i / A, j / E);
  }
  for (let i = 0; i < A; i++) for (let j = 0; j < E; j++) { const a = i * (E + 1) + j, b = a + E + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  head.add(new THREE.Mesh(g, m));
}
export function beardBase(rig, M, o) {
  rig.flags.baard = true;
  const m = mat(o.kleur), h = rig.head, jw = 0.11 + 0.05 * Math.min(0.75, rig.P.jaw);
  add(h, cyl(jw * 0.72, jw * 0.4, 0.1, m, 0, -0.105, 0.052, 8), 1, 1, 0.78);
  for (const s of [-1, 1]) h.add(box(0.03, 0.1, 0.07, m, s * (jw / 2 + 0.024), -0.045, 0.035));
  rig.face.add(box(0.078, 0.02, 0.022, m, 0, -0.056, 0.118));
}

// lang haar dat voor de schouders langs valt
export function zijlokken(rig, m) {
  const v = voor(rig), punt = (x, y, z, r) => v(new THREE.Vector3(x, y, z), r);
  for (const s of [-1, 1]) chain(los(rig), m, [[s * 0.118, 0, 0.03], [s * 0.124, -0.1, 0.045], punt(s * 0.118, -0.18, 0.05, 0.026), punt(s * 0.112, -0.27, 0.05, 0.02)], [0.03, 0.03, 0.026, 0.016]);
}
// een lok van a naar b in korte stukken, zodat hij over een kraag heen buigt en niet erdoorheen steekt
export function lok(rig, o, m, a, b, r1, r2, n = 5) {
  let vorig = a;
  for (let i = 1; i <= n; i++) { const t = i / n, p = a.clone().lerp(b, t); o(p, r1); if (i > 1) p.z = Math.min(p.z, vorig.z); seg(los(rig), m, vorig, p, r1 + (r2 - r1) * (t - 1 / n), r1 + (r2 - r1) * t); vorig = p; }
}
// losse plukken rond de nek en op de schouders
export function manen(rig, t, len) {
  const o = over(rig);
  for (let i = 0; i < 26; i++) { const rij = i % 2, a = 1.15 + (i / 25) * (6.283 - 2.3), p = surf(a, rij ? 0.05 : -0.3, 0.128), l = len * (rij ? 0.75 : 1) * (0.85 + (i % 3) * 0.12), q = new THREE.Vector3(p.x * 1.42, p.y - l, p.z * 1.35); if (Math.cos(a) < -0.1) lok(rig, o, t[i % 3], p, q, 0.036, 0.008); else seg(los(rig), t[i % 3], p, q, 0.036, 0.008); }
}
export function lokken(rig, kleur, el) {
  const t = [mat(kleur), mat(shade(kleur, 0.76))], goud = mat(C.gold), o = over(rig);
  for (let i = 0; i < 17; i++) {
    const a = 1.2 + (i / 16) * (6.283 - 2.4), p = surf(a, el - (i % 2) * 0.12, 0.134), l = 0.24 + ((i * 5) % 7) * 0.018, k = surf(a, -0.35, 0.146), q = new THREE.Vector3(k.x * 1.08, k.y - l, k.z * 1.08);
    seg(los(rig), t[i % 2], p, k, 0.018, 0.019);
    if (Math.cos(a) < -0.1) lok(rig, o, t[i % 2], k, q, 0.019, 0.015); else seg(los(rig), t[i % 2], k, q, 0.019, 0.015);
    if (i % 5 === 2) { const g = k.clone().lerp(q, 0.75); if (Math.cos(a) < -0.1) o(g, 0.014); los(rig).add(cyl(0.021, 0.021, 0.022, goud, g.x, g.y, g.z, 7)); }
  }
}
