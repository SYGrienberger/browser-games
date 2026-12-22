// Kapsels en baarden. Een nieuw kapsel = een regel in haar.items; de maker toont hem vanzelf.
// Een model: <id>: { naam, build(rig, M, o) }; M = de maten van het lichaam, o = kleuren. Kleuren uit C,
// dan werkt elke stof (data/stoffen.js) er vanzelf op.
import * as THREE from "three";
import { C, ball, box, cone, cyl, mat, shade, tex } from "./bouw.js";

// ---- haar: een schil om de schedel met een echte haarlijn
const hairTex = (c) => tex("hair" + c, 8, 8, (x) => { x.fillStyle = c; x.fillRect(0, 0, 8, 8); x.fillStyle = shade(c, 0.78); for (const i of [1, 4, 6]) x.fillRect(i, 0, 1, 8); x.fillStyle = shade(c, 1.18); x.fillRect(2, 0, 1, 5); }, [6, 1]);
const hairMat = (c) => mat("#ffffff", hairTex(c), THREE.DoubleSide);
// punt op de schedel: az 0 = voor, +az = rechts (+x), el 0 = ooghoogte
const surf = (az, el, r) => new THREE.Vector3(r * Math.cos(el) * Math.sin(az) * 0.92, r * Math.sin(el) * 1.05, r * Math.cos(el) * Math.cos(az));
// laagste elevatie van het haar per richting: hoog op het voorhoofd, boven de oren, laag in de nek
function hairline(az, lift = 0) {
  const a = Math.abs(((az + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI) / Math.PI; // 0 voor .. 1 achter
  const pts = [[0, 0.5], [0.3, 0.32], [0.45, 0.12], [0.6, -0.1], [0.8, -0.55], [1, -0.7]];
  for (let i = 1; i < pts.length; i++) if (a <= pts[i][0]) { const [a0, e0] = pts[i - 1], [a1, e1] = pts[i]; return e0 + ((a - a0) / (a1 - a0)) * (e1 - e0) + lift; }
  return -0.7 + lift;
}
function hairShell(head, m, { r = 0.13, line = 0, part = false } = {}) {
  const A = 28, E = 7, pos = [], uv = [], idx = [];
  for (let i = 0; i <= A; i++) {
    const az = -Math.PI + (i / A) * 2 * Math.PI, lo = hairline(az, line);
    for (let j = 0; j <= E; j++) {
      const el = lo + ((Math.PI / 2 - lo) * j) / E;
      const dip = part && Math.abs(Math.sin(az)) < 0.08 && el > 0.9 ? 0.993 : 1;  // scheiding
      const p = surf(az, el, r * dip); pos.push(p.x, p.y, p.z); uv.push(i / A, j / E);
    }
  }
  for (let i = 0; i < A; i++) for (let j = 0; j < E; j++) { const a = i * (E + 1) + j, b = a + E + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  const s = new THREE.Mesh(g, m); head.add(s); return s;
}
// pony: plukjes langs de haarlijn op het voorhoofd
function fringe(head, m, n, len, side = false) {
  for (let i = 0; i < n; i++) {
    const az = -0.75 + (1.5 * i) / (n - 1) + (side ? 0.25 : 0), el = hairline(az) + 0.02, p = surf(az, el, 0.132);
    const c = cone(0.022, len + (i % 2) * 0.012, m, p.x, p.y - len * 0.35, p.z + 0.006, 4); c.rotation.set(Math.PI + 0.35, az, 0); head.add(c);
  }
}
function sideburns(head, m) { for (const s of [-1, 1]) { const p = surf(s * 1.38, 0.0, 0.124); head.add(box(0.018, 0.06, 0.03, m, p.x, p.y - 0.01, p.z)); } }
function spike(head, m, az, el, r, h, w) { const n = surf(az, el, 1).normalize(), p = surf(az, el, r + h * 0.4); const c = cone(w, h, m, p.x, p.y, p.z, 4); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), n); head.add(c); }
// stuk haar tussen twee punten (taps)
const V = (p) => (p.isVector3 ? p : new THREE.Vector3(...p));
function seg(head, m, a, b, r1, r2) { a = V(a); b = V(b); const d = b.clone().sub(a), c = cyl(r2, r1, d.length(), m, 0, 0, 0, 7); c.position.copy(a).addScaledVector(d, 0.5); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); head.add(c); return c; }
function chain(head, m, pts, rs) { for (let i = 1; i < pts.length; i++) { seg(head, m, pts[i - 1], pts[i], rs[i - 1], rs[i]); head.add(ball(rs[i], m, ...V(pts[i]).toArray(), 7, 5)); } }
// vlecht: schuin verspringende knotjes in twee tinten, met een bandje onderaan
function braid(head, color, start, step, n, r) {
  const a = mat(color), b = mat(shade(color, 0.8)); let p = V(start).clone();
  for (let i = 0; i < n; i++) { const q = ball(r * (1 - i * 0.07), i % 2 ? a : b, p.x + (i % 2 ? 0.007 : -0.007), p.y, p.z, 7, 5); q.scale.set(1, 1.35, 0.85); q.rotation.z = i % 2 ? 0.4 : -0.4; head.add(q); p = p.add(V(step)); }
  head.add(cyl(r * 0.55, r * 0.55, 0.02, mat(C.gold), p.x, p.y + 0.02, p.z, 8));
  head.add(cone(r * 0.6, 0.05, a, p.x, p.y - 0.015, p.z, 6).rotateX(Math.PI));
}
// lang haar: een gordijn achter langs de rug tot op de schouders
function curtain(head, m, len, spread) {
  const g = new THREE.CylinderGeometry(0.118, 0.145, len, 14, 3, true, Math.PI - spread / 2, spread);
  const c = new THREE.Mesh(g, m); c.position.set(0, -0.02 - len / 2, -0.012); c.scale.set(0.98, 1, 0.82); head.add(c);
}
function beardBase(rig, M, o) {
  const m = mat(o.kleur), h = rig.head, jw = 0.11 + 0.05 * rig.P.jaw;
  h.add(box(jw + 0.02, 0.06, 0.085, m, 0, -0.1, 0.07));
  for (const s of [-1, 1]) h.add(box(0.03, 0.09, 0.08, m, s * (jw / 2 + 0.02), -0.05, 0.05));
  rig.face.add(box(0.07, 0.015, 0.02, m, 0, -0.06, 0.115));
}

// Volgorde: van binnen naar buiten.
export const haar = {
  label: "Kapsel", kleur: "#8a5a30",
  items: {
    kaal: { naam: "Kaal", build(rig) { const g = hairShell(rig.head, mat(shade(rig.P.skin, 0.9)), { r: 0.1215, line: 0.35 }); g.scale.set(1, 1, 1); } },
    kort: { naam: "Kort", build(rig, M, o) { const m = hairMat(o.kleur); hairShell(rig.head, m, { r: 0.13 }); fringe(rig.head, m, 7, 0.035); sideburns(rig.head, m); } },
    stekels: { naam: "Stekels", build(rig, M, o) {
      const m = hairMat(o.kleur); hairShell(rig.head, m, { r: 0.128 }); sideburns(rig.head, m);
      for (let i = 0; i < 22; i++) { const az = i * 2.4, el = 0.6 + ((i * 7) % 11) / 11 * 0.95; if (Math.cos(az) > 0.4 && el < 0.8) continue; spike(rig.head, mat(i % 3 ? o.kleur : shade(o.kleur, 0.8)), az, el, 0.125, 0.06 + (i % 3) * 0.015, 0.024); }
    } },
    krullen: { naam: "Krullen", build(rig, M, o) {
      const m = hairMat(o.kleur), d = mat(shade(o.kleur, 0.82)); hairShell(rig.head, m, { r: 0.132, line: 0.05 });
      let i = 0; for (let el = -0.4; el < 1.5; el += 0.26) for (let az = -Math.PI; az < Math.PI; az += 0.42 / Math.max(0.35, Math.cos(el))) { if (el < hairline(az, 0.05)) continue; const p = surf(az + (i % 2) * 0.12, el, 0.142); rig.head.add(ball(0.03 + (i % 3) * 0.004, i++ % 2 ? m : d, p.x, p.y, p.z, 6, 4)); }
    } },
    lang: { naam: "Lang", build(rig, M, o) {
      const m = hairMat(o.kleur); hairShell(rig.head, m, { r: 0.132, part: true }); fringe(rig.head, m, 4, 0.03, true);
      curtain(rig.head, m, 0.36, 2.0); for (const s of [-1, 1]) { const p = surf(s * 1.3, -0.05, 0.13); seg(rig.head, m, p, new THREE.Vector3(p.x * 1.15, p.y - 0.26, p.z + 0.01), 0.035, 0.025); }
    } },
    staart: { naam: "Paardenstaart", build(rig, M, o) {
      const m = hairMat(o.kleur); hairShell(rig.head, m, { r: 0.127, part: false }); sideburns(rig.head, m);
      const a = surf(Math.PI, 0.35, 0.125); rig.head.add(cyl(0.032, 0.032, 0.03, mat(C.leather), a.x, a.y, a.z - 0.01, 8).rotateX(Math.PI / 2 - 0.3));
      chain(rig.head, m, [a, [0, a.y - 0.02, a.z - 0.07], [0, a.y - 0.12, a.z - 0.1], [0, a.y - 0.24, a.z - 0.08], [0, a.y - 0.34, a.z - 0.05]], [0.04, 0.045, 0.038, 0.028, 0.01]);
    } },
    vlecht: { naam: "Vlecht", build(rig, M, o) {
      const m = hairMat(o.kleur); hairShell(rig.head, m, { r: 0.128 }); sideburns(rig.head, m); fringe(rig.head, m, 5, 0.025);
      const a = surf(Math.PI, -0.35, 0.12); braid(rig.head, o.kleur, a, [0, -0.055, -0.012], 6, 0.034);
    } },
    vlechten: { naam: "Twee vlechten", build(rig, M, o) {
      const m = hairMat(o.kleur); hairShell(rig.head, m, { r: 0.129, part: true });
      for (const s of [-1, 1]) { const a = surf(s * 1.45, -0.25, 0.135); braid(rig.head, o.kleur, a, [s * 0.006, -0.052, 0.022], 6, 0.03); }
    } },
    knot: { naam: "Suebenknot", build(rig, M, o) {
      const m = hairMat(o.kleur); hairShell(rig.head, m, { r: 0.13 }); sideburns(rig.head, m);
      // haar naar rechts gekamd en boven het oor in een knoop gedraaid
      for (let i = 0; i < 5; i++) { const p = surf(-0.6 + i * 0.35, 0.75 - i * 0.08, 0.133); const q = surf(1.2, 0.45, 0.14); seg(rig.head, mat(i % 2 ? o.kleur : shade(o.kleur, 0.8)), p, q, 0.014, 0.018); }
      const k = surf(1.45, 0.4, 0.16); rig.head.add(ball(0.05, m, k.x, k.y, k.z, 8, 6));
      const t = new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.015, 5, 10), mat(shade(o.kleur, 0.78))); t.position.set(k.x + 0.02, k.y, k.z); t.rotation.y = Math.PI / 2; rig.head.add(t);
      const e = surf(1.45, 0.4, 0.2); rig.head.add(cone(0.025, 0.06, m, e.x + 0.02, e.y - 0.03, e.z, 5).rotateZ(-0.6));
    } },
    hanenkam: { naam: "Hanenkam", build(rig, M, o) {
      hairShell(rig.head, mat(shade(rig.P.skin, 0.78)), { r: 0.1225 });
      for (let i = 0; i < 9; i++) { const t = i / 8, el = 1.0 - t * 1.9, az = el > Math.PI / 2 ? 0 : 0; const n = surf(t < 0.5 ? 0 : Math.PI, t < 0.5 ? 0.6 + t * 1.9 : Math.PI - (0.6 + t * 1.9), 1);
        const h = 0.05 + 0.06 * Math.sin(Math.PI * Math.min(1, t * 1.15)); const p = n.clone().normalize();
        const fin = box(0.03, h, 0.045, mat(i % 2 ? o.kleur : shade(o.kleur, 0.8))); fin.position.copy(surf(t < 0.5 ? 0 : Math.PI, t < 0.5 ? 0.6 + t * 1.9 : Math.PI - (0.6 + t * 1.9), 0.122 + h / 2));
        fin.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), p); rig.head.add(fin); }
    } },
  },
};

export const baard = {
  label: "Baard",
  items: {
    geen: { naam: "Geen", build() {} },
    stoppel: { naam: "Stoppels", build(rig, M, o) { rig.head.add(box(0.11 + 0.05 * rig.P.jaw + 0.01, 0.05, 0.065 + 0.02 * rig.P.jaw, mat(shade(rig.P.skin, 0.72)), 0, -0.09, 0.07)); } },
    snor: { naam: "Snor", build(rig, M, o) { rig.face.add(box(0.08, 0.02, 0.025, mat(o.kleur), 0, -0.058, 0.115)); } },
    kort: { naam: "Korte baard", build: beardBase },
    lang: { naam: "Lange baard", build(rig, M, o) { beardBase(rig, M, o); const b = box(0.11, 0.14, 0.06, mat(o.kleur), 0, -0.18, 0.08); b.rotation.x = 0.2; rig.head.add(b); } },
    vlecht: { naam: "Gevlochten", build(rig, M, o) { beardBase(rig, M, o); for (let i = 0; i < 4; i++) rig.head.add(ball(0.025, mat(o.kleur), 0, -0.15 - i * 0.04, 0.1, 7, 5)); rig.head.add(cyl(0.02, 0.02, 0.015, mat(C.gold), 0, -0.3, 0.1, 8)); } },
  },
};
