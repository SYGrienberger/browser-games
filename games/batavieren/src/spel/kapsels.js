// Kapsels en baarden. Elke regel: { naam, build(rig, M, opties), helm?(rig, M, opties), geschoren? }; opties.kleur is de haarkleur.
// helm: wat er onder een helm uit komt (bij alle andere kapsels alleen het haar in de nek).
// Haar dat tot op de rug hangt, gaat met over(rig) en hang() over pantser en mantel heen.
import * as THREE from "three";
import { mat } from "./pixel.js";
import { tex, shade, C, mesh, box, cyl, ball, cone, add } from "./bouw.js";

const meng = (a, b, t) => "#" + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, "0")).join("");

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
function hairShell(head, m, { r = 0.13, line = 0, part = false, tot = () => Math.PI / 2, vanaf = 0 } = {}) {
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
// vlecht: schuin verspringende knotjes in twee tinten, met een bandje onderaan. om(p, r): waar hij over kleding heen moet
function braid(head, color, start, step, n, r, om = null) {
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
const straal = new THREE.Raycaster(), RICHTING = { achter: new THREE.Vector3(0, 0, 1), voor: new THREE.Vector3(0, 0, -1) };
function rompDelen(rig) {
  const l = []; rig.root.updateMatrixWorld(true);
  const loop = (g) => { for (const o of g.children) { if (o === rig.head || o === rig.R.sh || o === rig.L.sh) continue; if (o.isMesh) l.push(o); loop(o); } };
  loop(rig.torso); return l;
}
function buiten(rig, kant) {
  const delen = rompDelen(rig), s = kant === "voor" ? 1 : -1, van = new THREE.Vector3();
  return (p, r = 0) => {
    straal.set(rig.head.localToWorld(van.set(p.x, p.y, s * 2)), RICHTING[kant]);
    const raak = straal.intersectObjects(delen, false)[0]; if (!raak) return p;
    const z = rig.head.worldToLocal(raak.point).z + s * (r * 0.7 + 0.014);
    p.z = s > 0 ? Math.max(p.z, z) : Math.min(p.z, z); return p;
  };
}
// Wat los hangt draait niet met het hoofd mee maar blijft langs de romp (applyPose draait het terug).
function los(rig) {
  if (!rig.losHaar) { const g = new THREE.Group(), i = new THREE.Group(); g.position.set(0, -0.03, 0); i.position.set(0, 0.03, 0); g.add(i); rig.head.add(g); rig.losHaar = g; }
  return rig.losHaar.children[0];
}
const over = (rig) => buiten(rig, "achter"), voor = (rig) => buiten(rig, "voor");
const hang = (rig, m, pts, rs) => { const o = over(rig); chain(los(rig), m, pts.map((p, i) => o(V(p).clone(), rs[i])), rs); };

// lang haar: een gordijn achter langs de rug. punten: hoe rafelig de onderrand is
function curtain(rig, m, len, spread, { punten = 0.02, wijd = 0.03, r = 0.121 } = {}) {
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
const geschoren = (rig, o) => hairShell(rig.head, mat(meng(rig.P.skin, o.kleur, 0.3)), { r: 0.1225 });
function baan(head, m, r, breed, tot = 2.3) {
  const A = 6, E = 12, pos = [], uv = [], idx = [];
  for (let i = 0; i <= A; i++) for (let j = 0; j <= E; j++) {
    const b = -breed + (2 * breed * i) / A, e = 0.62 + ((tot - 0.62) * j) / E, k = r * (1 - 0.06 * (b / breed) ** 2);
    pos.push(Math.sin(b) * k * 0.92, Math.cos(b) * Math.sin(e) * k * 1.05, Math.cos(b) * Math.cos(e) * k); uv.push(i / A, j / E);
  }
  for (let i = 0; i < A; i++) for (let j = 0; j < E; j++) { const a = i * (E + 1) + j, b = a + E + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  head.add(new THREE.Mesh(g, m));
}
function beardBase(rig, M, o) {
  const m = mat(o.kleur), h = rig.head, jw = 0.11 + 0.05 * Math.min(0.75, rig.P.jaw);
  add(h, cyl(jw * 0.72, jw * 0.4, 0.1, m, 0, -0.105, 0.052, 8), 1, 1, 0.78);
  for (const s of [-1, 1]) h.add(box(0.03, 0.1, 0.07, m, s * (jw / 2 + 0.024), -0.045, 0.035));
  rig.face.add(box(0.078, 0.02, 0.022, m, 0, -0.056, 0.118));
}

// lang haar dat voor de schouders langs valt
function zijlokken(rig, m) {
  const v = voor(rig), punt = (x, y, z, r) => v(new THREE.Vector3(x, y, z), r);
  for (const s of [-1, 1]) chain(los(rig), m, [[s * 0.118, 0, 0.03], [s * 0.124, -0.1, 0.045], punt(s * 0.118, -0.18, 0.05, 0.026), punt(s * 0.112, -0.27, 0.05, 0.02)], [0.03, 0.03, 0.026, 0.016]);
}
// een lok van a naar b in korte stukken, zodat hij over een kraag heen buigt en niet erdoorheen steekt
function lok(rig, o, m, a, b, r1, r2, n = 5) {
  let vorig = a;
  for (let i = 1; i <= n; i++) { const t = i / n, p = a.clone().lerp(b, t); o(p, r1); if (i > 1) p.z = Math.min(p.z, vorig.z); seg(los(rig), m, vorig, p, r1 + (r2 - r1) * (t - 1 / n), r1 + (r2 - r1) * t); vorig = p; }
}
// losse plukken rond de nek en op de schouders
function manen(rig, t, len) {
  const o = over(rig);
  for (let i = 0; i < 26; i++) { const rij = i % 2, a = 1.15 + (i / 25) * (6.283 - 2.3), p = surf(a, rij ? 0.05 : -0.3, 0.128), l = len * (rij ? 0.75 : 1) * (0.85 + (i % 3) * 0.12), q = new THREE.Vector3(p.x * 1.42, p.y - l, p.z * 1.35); if (Math.cos(a) < -0.1) lok(rig, o, t[i % 3], p, q, 0.036, 0.008); else seg(los(rig), t[i % 3], p, q, 0.036, 0.008); }
}
function lokken(rig, kleur, el) {
  const t = [mat(kleur), mat(shade(kleur, 0.76))], goud = mat(C.gold), o = over(rig);
  for (let i = 0; i < 17; i++) {
    const a = 1.2 + (i / 16) * (6.283 - 2.4), p = surf(a, el - (i % 2) * 0.12, 0.134), l = 0.24 + ((i * 5) % 7) * 0.018, k = surf(a, -0.35, 0.146), q = new THREE.Vector3(k.x * 1.08, k.y - l, k.z * 1.08);
    seg(los(rig), t[i % 2], p, k, 0.018, 0.019);
    if (Math.cos(a) < -0.1) lok(rig, o, t[i % 2], k, q, 0.019, 0.015); else seg(los(rig), t[i % 2], k, q, 0.019, 0.015);
    if (i % 5 === 2) { const g = k.clone().lerp(q, 0.75); if (Math.cos(a) < -0.1) o(g, 0.014); los(rig).add(cyl(0.021, 0.021, 0.022, goud, g.x, g.y, g.z, 7)); }
  }
}

export const HAAR = {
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
      curtain(rig, m, 0.36, 2.0); zijlokken(rig, m);
    }, helm(rig, M, o) { const m = hairMat(o.kleur); curtain(rig, m, 0.36, 2.0); zijlokken(rig, m); } },
    staart: { naam: "Paardenstaart", build(rig, M, o) {
      const m = hairMat(o.kleur); hairShell(rig.head, m, { r: 0.127, part: false }); sideburns(rig.head, m);
      const a = surf(Math.PI, 0.35, 0.125); rig.head.add(cyl(0.032, 0.032, 0.03, mat(C.leather), a.x, a.y, a.z - 0.01, 8).rotateX(Math.PI / 2 - 0.3));
      hang(rig, m, [a, [0, a.y - 0.02, a.z - 0.07], [0, a.y - 0.12, a.z - 0.1], [0, a.y - 0.24, a.z - 0.08], [0, a.y - 0.34, a.z - 0.05]], [0.04, 0.045, 0.038, 0.028, 0.01]);
    }, helm(rig, M, o) { const m = hairMat(o.kleur); hang(rig, m, [[0, -0.05, -0.12], [0, -0.12, -0.15], [0, -0.22, -0.15], [0, -0.33, -0.12]], [0.03, 0.04, 0.032, 0.01]); } },
    vlecht: { naam: "Vlecht", build(rig, M, o) {
      const m = hairMat(o.kleur); hairShell(rig.head, m, { r: 0.128 }); sideburns(rig.head, m); fringe(rig.head, m, 5, 0.025);
      const a = surf(Math.PI, -0.35, 0.12); braid(los(rig), o.kleur, a, [0, -0.055, -0.012], 6, 0.034, over(rig));
    }, helm(rig, M, o) { braid(los(rig), o.kleur, [0, -0.08, -0.115], [0, -0.055, -0.012], 6, 0.032, over(rig)); } },
    vlechten: { naam: "Twee vlechten", build(rig, M, o) {
      const m = hairMat(o.kleur); hairShell(rig.head, m, { r: 0.129, part: true });
      for (const s of [-1, 1]) { const a = surf(s * 1.45, -0.25, 0.135); braid(los(rig), o.kleur, a, [s * 0.006, -0.052, 0.022], 6, 0.03, voor(rig)); }
    }, helm(rig, M, o) { for (const s of [-1, 1]) braid(los(rig), o.kleur, [s * 0.128, -0.06, 0.025], [s * 0.004, -0.052, 0.02], 6, 0.028, voor(rig)); } },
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
    romeins: { naam: "Romeins", build(rig, M, o) {
      const m = hairMat(o.kleur), d = mat(shade(o.kleur, 0.82)); hairShell(rig.head, m, { r: 0.128, line: -0.08 }); sideburns(rig.head, m);
      for (let i = 0; i < 9; i++) { const az = -0.92 + i * 0.23, p = surf(az, 0.44, 0.131), b = box(0.028, 0.045 + (i % 2) * 0.01, 0.014, i % 2 ? m : d, p.x, p.y - 0.004, p.z); b.rotation.set(-0.35, az, (i % 2 ? 1 : -1) * 0.12, "YXZ"); rig.head.add(b); }
    } },
    warrig: { naam: "Warrig", build(rig, M, o) {
      const m = hairMat(o.kleur), t = [mat(o.kleur), mat(shade(o.kleur, 0.8)), mat(shade(o.kleur, 1.12))]; hairShell(rig.head, m, { r: 0.133 }); sideburns(rig.head, m); fringe(rig.head, m, 6, 0.05, true);
      for (let i = 0; i < 34; i++) { const az = i * 2.4, el = -0.35 + ((i * 11) % 34) / 34 * 1.75; if (el < hairline(az, 0.12)) continue; const p = surf(az, el, 0.128), q = surf(az + 0.35 * (i % 2 ? 1 : -1), el - 0.22, 0.166 + (i % 3) * 0.006); seg(rig.head, t[i % 3], p, q, 0.03, 0.006); }
    } },
    wildebos: { naam: "Wilde krullen", build(rig, M, o) {
      const t = [mat(o.kleur), mat(shade(o.kleur, 0.82)), mat(shade(o.kleur, 1.1))]; hairShell(rig.head, t[1], { r: 0.15, line: 0.02 }); let i = 0;
      for (let el = -0.75; el < 1.5; el += 0.3) for (let az = -Math.PI; az < Math.PI; az += 0.44 / Math.max(0.35, Math.cos(el))) { if (el < hairline(az, 0.02)) continue; const p = surf(az + (i % 2) * 0.15, el, 0.163); rig.head.add(ball(0.036 + (i % 3) * 0.006, t[i++ % 3], p.x, p.y, p.z, 6, 5)); }
    }, helm(rig, M, o) { const t = [mat(o.kleur), mat(shade(o.kleur, 0.82))]; for (let i = 0; i < 15; i++) { const a = 1.35 + (i % 8) * 0.51, p = surf(a, -0.28 - (i > 7 ? 0.34 : 0), 0.138); if (i > 7 && Math.cos(a) > -0.3) continue; rig.head.add(ball(0.034, t[i % 2], p.x, p.y, p.z, 6, 5)); } } },
    opgeschoren: { naam: "Opgeschoren", geschoren: true, build(rig, M, o) {
      const m = hairMat(o.kleur); geschoren(rig, o); baan(rig.head, m, 0.137, 0.62, 2.35);
      for (let i = 0; i < 5; i++) { const x = -0.05 + i * 0.025; seg(rig.head, mat(i % 2 ? o.kleur : shade(o.kleur, 0.82)), [x, 0.093, 0.098], [x * 1.1, 0.15, 0.045], 0.018, 0.02); }
    } },
    krijgersvlecht: { naam: "Krijgersvlecht", geschoren: true, build(rig, M, o) {
      geschoren(rig, o); baan(rig.head, hairMat(o.kleur), 0.132, 0.4, 2.2); const a = mat(o.kleur), b = mat(shade(o.kleur, 0.78));
      for (let i = 0; i < 8; i++) { const e = 0.75 + i * 0.25, q = ball(0.034, i % 2 ? a : b, (i % 2 ? 1 : -1) * 0.007, Math.sin(e) * 0.147, Math.cos(e) * 0.14, 7, 5); q.scale.set(1.15, 0.7, 1); rig.head.add(q); }
      braid(los(rig), o.kleur, [0, 0.02, -0.142], [0, -0.056, -0.008], 7, 0.034, over(rig));
    }, helm(rig, M, o) { braid(los(rig), o.kleur, [0, -0.08, -0.115], [0, -0.055, -0.012], 5, 0.032, over(rig)); } },
    topknot: { naam: "Knot bovenop", geschoren: true, build(rig, M, o) {
      const m = hairMat(o.kleur), d = mat(shade(o.kleur, 0.78)); geschoren(rig, o); baan(rig.head, m, 0.13, 0.75, 2.3);
      rig.head.add(cyl(0.026, 0.034, 0.035, mat(C.leather), 0, 0.142, -0.035, 8)); add(rig.head, ball(0.048, mat(o.kleur), 0, 0.182, -0.04, 9, 7), 1.05, 0.9, 1.05);
      const t = mesh(new THREE.TorusGeometry(0.036, 0.014, 5, 10), d); t.position.set(0, 0.182, -0.04); t.rotation.set(Math.PI / 2 - 0.3, 0, 0); rig.head.add(t);
    } },
    halflos: { naam: "Half opgestoken", build(rig, M, o) {
      const m = hairMat(o.kleur); hairShell(rig.head, m, { r: 0.13 }); sideburns(rig.head, m); curtain(rig, m, 0.3, 2.3, { punten: 0.03 });
      for (const s of [-1, 1]) seg(rig.head, mat(shade(o.kleur, 0.8)), surf(s * 1.1, 0.42, 0.13), surf(s * 2.6, 0.62, 0.137), 0.014, 0.02);
      const k = surf(Math.PI, 0.8, 0.135); rig.head.add(cyl(0.026, 0.026, 0.03, mat(C.gold), k.x, k.y - 0.004, k.z + 0.006, 8).rotateX(-0.7)); rig.head.add(ball(0.044, mat(o.kleur), k.x, k.y + 0.018, k.z - 0.018, 8, 6));
    }, helm(rig, M, o) { curtain(rig, hairMat(o.kleur), 0.3, 2.3, { punten: 0.03 }); } },
    manen: { naam: "Leeuwenmanen", build(rig, M, o) {
      const m = hairMat(o.kleur), t = [mat(o.kleur), mat(shade(o.kleur, 0.8)), mat(shade(o.kleur, 1.12))]; hairShell(rig.head, m, { r: 0.14 }); fringe(rig.head, m, 5, 0.035); manen(rig, t, 0.3);
      for (let i = 0; i < 14; i++) { const az = Math.PI + (i - 6.5) * 0.36, p = surf(az, 0.75 - (i % 2) * 0.35, 0.13), q = surf(az, 0.3 - (i % 2) * 0.35, 0.178); seg(rig.head, t[i % 3], p, q, 0.036, 0.008); }
    }, helm(rig, M, o) { manen(rig, [mat(o.kleur), mat(shade(o.kleur, 0.8)), mat(shade(o.kleur, 1.12))], 0.27); } },
    dreads: { naam: "Vilten lokken", build(rig, M, o) { const m = hairMat(shade(o.kleur, 0.9)); hairShell(rig.head, m, { r: 0.131 }); lokken(rig, o.kleur, 0.35); }, helm(rig, M, o) { lokken(rig, o.kleur, -0.2); } },
    vlechtkroon: { naam: "Vlechtkroon", build(rig, M, o) {
      const m = hairMat(o.kleur), a = mat(o.kleur), b = mat(shade(o.kleur, 0.76)); hairShell(rig.head, m, { r: 0.13, part: true }); sideburns(rig.head, m);
      for (let i = 0; i < 22; i++) { const az = (i / 22) * 6.283, p = surf(az, 0.52 + 0.1 * Math.cos(az), 0.142), q = ball(0.026, i % 2 ? a : b, p.x, p.y, p.z, 7, 5); q.scale.set(1.1, 0.85, 1.1); q.position.y += i % 2 ? 0.006 : -0.006; rig.head.add(q); }
    } },
    kalend: { naam: "Kalend", build(rig, M, o) {
      hairShell(rig.head, mat(shade(rig.P.skin, 0.96)), { r: 0.1213, line: 0.35 }); const m = hairMat(o.kleur); sideburns(rig.head, m);
      hairShell(rig.head, m, { r: 0.131, tot: (az) => 0.34 - 0.2 * Math.cos(az), vanaf: 1.2 });
    } },
  },
};

export const BAARD = {
  label: "Baard",
  items: {
    geen: { naam: "Geen", build() {} },
    stoppel: { naam: "Stoppels", build(rig, M, o) { const m = mat(shade(rig.P.skin, 0.76)), jw = 0.11 + 0.05 * rig.P.jaw; add(rig.head, cyl(jw * 0.68, jw * rig.P.gezicht.kin + 0.004, 0.07, m, 0, -0.094, 0.042, 8), 1, 1, 0.87); } },
    snor: { naam: "Snor", build(rig, M, o) { rig.face.add(box(0.08, 0.02, 0.025, mat(o.kleur), 0, -0.058, 0.115)); } },
    kort: { naam: "Korte baard", build: beardBase },
    lang: { naam: "Lange baard", build(rig, M, o) { beardBase(rig, M, o); const b = add(rig.head, cyl(0.062, 0.02, 0.17, mat(o.kleur), 0, -0.2, 0.075, 7), 1, 1, 0.7); b.rotation.x = 0.12; } },
    vlecht: { naam: "Gevlochten", build(rig, M, o) { beardBase(rig, M, o); for (let i = 0; i < 4; i++) rig.head.add(ball(0.025, mat(o.kleur), 0, -0.15 - i * 0.04, 0.135, 7, 5)); rig.head.add(cyl(0.02, 0.02, 0.015, mat(C.gold), 0, -0.3, 0.135, 8)); } },
    sik: { naam: "Sik", build(rig, M, o) { const m = mat(o.kleur); rig.head.add(cone(0.034, 0.1, m, 0, -0.145, 0.088, 6).rotateX(Math.PI)); rig.face.add(box(0.05, 0.03, 0.03, m, 0, -0.1, 0.092)); } },
    hangsnor: { naam: "Hangsnor", build(rig, M, o) { const m = mat(o.kleur); rig.face.add(box(0.07, 0.022, 0.028, m, 0, -0.056, 0.116)); for (const s of [-1, 1]) seg(rig.head, m, [s * 0.034, -0.055, 0.112], [s * 0.05, -0.155, 0.095], 0.014, 0.007); } },
    bakkebaarden: { naam: "Bakkebaarden", build(rig, M, o) { const m = mat(o.kleur), jw = 0.11 + 0.05 * rig.P.jaw; for (const s of [-1, 1]) { rig.head.add(box(0.03, 0.115, 0.075, m, s * (jw / 2 + 0.028), -0.045, 0.03)); rig.head.add(ball(0.027, m, s * (jw / 2 + 0.014), -0.088, 0.07, 7, 5)); } rig.face.add(box(0.095, 0.02, 0.024, m, 0, -0.056, 0.114)); } },
    tweevlecht: { naam: "Twee baardvlechten", build(rig, M, o) { beardBase(rig, M, o); const g = mat(C.gold), t = [mat(o.kleur), mat(shade(o.kleur, 0.8))]; for (const s of [-1, 1]) { for (let i = 0; i < 4; i++) rig.head.add(ball(0.022, t[i % 2], s * (0.03 + i * 0.004), -0.15 - i * 0.036, 0.118 + i * 0.004, 7, 5)); rig.head.add(cyl(0.017, 0.017, 0.018, g, s * 0.045, -0.29, 0.133, 8)); } } },
    ruig: { naam: "Woeste baard", build(rig, M, o) { beardBase(rig, M, o); const t = [mat(o.kleur), mat(shade(o.kleur, 0.8)), mat(shade(o.kleur, 1.12))]; for (let i = 0; i < 15; i++) { const a = (i / 14 - 0.5) * 2.5, rij = i % 2; seg(rig.head, t[i % 3], [Math.sin(a) * 0.075, -0.07 - rij * 0.03, 0.035 + Math.cos(a) * 0.055], [Math.sin(a) * 0.112, -0.19 - Math.cos(a) * 0.07, 0.05 + Math.cos(a) * 0.085], 0.034, 0.007); } } },
  },
};

// Onder een helm: het haar in de nek en wat er verder onderuit hangt. Een wolfskop heeft zelf al een vacht in de nek.
export function onderHelm(rig, item, o) {
  if (item === HAAR.items.kaal || item === HAAR.items.hanenkam) return;
  const wolf = rig.flags.kop === "wolf"; if (!wolf && item.geschoren) geschoren(rig, o);
  else if (!wolf) { hairShell(rig.head, hairMat(o.kleur), { r: 0.1265 }); sideburns(rig.head, hairMat(o.kleur)); }
  if (!wolf || item === HAAR.items.vlechten) item.helm?.(rig, rig.M, o);
}
