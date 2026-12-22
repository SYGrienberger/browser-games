// Gelaagde gladiator: een basislichaam dat je helemaal instelt (huidskleur,
// lengte, spieren, buik, schouders, hoofd, neus, kaak, oren, wenkbrauwen) en
// daaroverheen losse lagen (kapsel, baard, helm, kleding, pantser, mantel,
// schoenen, sieraden, wapen, schild). Elke laag leest de maten van het
// lichaam, zodat kleding om elk postuur past.
import * as THREE from "three";
import { mat, makeRenderer, nummerDeel, gloed } from "./pixel.js";
import { tex, shade, C, mesh, box, cyl, ball, cone, dome, joint, add } from "./bouw.js";
import { HAAR, BAARD, onderHelm } from "./kapsels.js";
import { GEZICHTEN, NEUZEN, OGEN, BLIKKEN, bouwGezicht, tekenGezicht, tekenLijf } from "./gezicht.js";
export { makeRenderer, gloed, shade };

// De bouw van elk figuur, bovenop de schuifjes van de speler (BODY). Alles hangt hieraan, ook de
// uitrusting: die leest haar maten uit measure().
const STIJL = {
  borst: 1.04, taille: 0.98, arm: 1.22, been: 1.12, nek: 1.15, hoofd: 0.98,   // dikte
  armL: 0.98, beenL: 0.97,                                                   // lengte
  hand: 1.12, voet: 1.22, wapen: 1.05, wapenD: 1.25, schaal: 1.03,           // D = dikte
  wijd: 4, stand: [[-6, 12], [2, 12]], lean: 3,   // graden: benen uit elkaar, extra [heup, knie] rechts en links, voorover
  hoek: 14,                                       // zijden van een arm of been
  pixel: 1 / 87,                                  // één beeldpixel op het podium, in meters (voor de ogen)
};

// ------------------------------------------------------------------ stoffen

const plaid = (a) => tex("plaid" + a, 8, 8, (x) => { x.fillStyle = a; x.fillRect(0, 0, 8, 8); x.fillStyle = shade(a, 0.72); x.fillRect(0, 0, 8, 2); x.fillRect(0, 0, 2, 8); x.fillStyle = shade(a, 0.5); x.fillRect(0, 0, 2, 2); }, [4, 3]);
const stripes = (a) => tex("strp" + a, 4, 8, (x) => { x.fillStyle = a; x.fillRect(0, 0, 4, 8); x.fillStyle = shade(a, 0.7); x.fillRect(0, 0, 1, 8); }, [8, 1]);
const mail = () => tex("mail", 4, 4, (x) => { x.fillStyle = "#aeb8c4"; x.fillRect(0, 0, 4, 4); x.fillStyle = "#7f8a98"; x.fillRect(0, 1, 2, 1); x.fillRect(2, 3, 2, 1); x.fillStyle = "#c6ced8"; x.fillRect(0, 0, 1, 1); x.fillRect(2, 2, 1, 1); }, [9, 7]);
const bands = () => tex("bands", 4, 6, (x) => { x.fillStyle = C.metal; x.fillRect(0, 0, 4, 6); x.fillStyle = C.metalD; x.fillRect(0, 4, 4, 2); x.fillStyle = "#eef2f6"; x.fillRect(0, 0, 4, 1); }, [1, 5]);
const studs = () => tex("studs", 6, 6, (x) => { x.fillStyle = "#6a3a2a"; x.fillRect(0, 0, 6, 6); x.fillStyle = "#3e2016"; x.fillRect(0, 5, 6, 1); x.fillStyle = C.metal; x.fillRect(2, 2, 1, 1); }, [6, 4]);
const quilt = () => tex("quilt", 6, 6, (x) => { x.fillStyle = "#d6c8a2"; x.fillRect(0, 0, 6, 6); x.fillStyle = "#a8986e"; x.fillRect(0, 0, 6, 1); x.fillRect(0, 0, 1, 6); x.fillStyle = "#e8dcbc"; x.fillRect(2, 2, 2, 2); }, [8, 6]);
const scales = () => tex("scales", 6, 6, (x) => { x.fillStyle = C.goldD; x.fillRect(0, 0, 6, 6); x.fillStyle = C.gold; x.fillRect(0, 0, 3, 4); x.fillRect(3, 3, 3, 3); x.fillStyle = "#f4d878"; x.fillRect(1, 0, 1, 1); x.fillRect(4, 3, 1, 1); }, [10, 8]);
const furT = () => tex("fur", 6, 6, (x) => { x.fillStyle = C.fur; x.fillRect(0, 0, 6, 6); x.fillStyle = C.furD; for (const [a, b] of [[0, 1], [3, 0], [1, 4], [4, 3], [2, 2], [5, 5]]) x.fillRect(a, b, 1, 2); }, [4, 3]);
import { PATTERNS } from "./kleuren.js";
export { PATTERNS };
function shieldFace(p, A, B) {
  return tex(`sh${p}${A}${B}`, 32, 32, (x) => {
    for (let y = 0; y < 32; y++) for (let xx = 0; xx < 32; xx++) {
      const dx = xx + 0.5 - 16, dy = y + 0.5 - 16, d = Math.hypot(dx, dy);
      let col = A;
      if (p === "half") col = dx + dy > 0 ? A : B;
      else if (p === "kruis") col = Math.abs(dx) < 2.5 || Math.abs(dy) < 2.5 ? B : A;
      else if (p === "ring") col = d > 9 && d < 12 ? B : A;
      else if (p === "zon") col = Math.floor(((Math.atan2(dy, dx) + Math.PI) / (2 * Math.PI)) * 12) % 2 ? B : A;
      if (d > 14.6) col = C.woodD;
      x.fillStyle = col; x.fillRect(xx, y, 1, 1);
    }
  });
}
const scutumFace = (A, B) => tex(`sc${A}${B}`, 24, 40, (x) => {
  x.fillStyle = A; x.fillRect(0, 0, 24, 40);
  x.fillStyle = B; x.fillRect(2, 2, 20, 1); x.fillRect(2, 37, 20, 1); x.fillRect(2, 2, 1, 36); x.fillRect(21, 2, 1, 36);
  for (let i = 0; i < 9; i++) { x.fillRect(4 + i, 5 + i, 1, 1); x.fillRect(19 - i, 5 + i, 1, 1); x.fillRect(4 + i, 34 - i, 1, 1); x.fillRect(19 - i, 34 - i, 1, 1); }
});

// Een omhulsel: dezelfde vormen als het lichaam, iets groter, in een ander
// materiaal. Zo zit kleding altijd strak om het lijf, wat het postuur ook is.
function shell(parts, m, k = 1.08, ky = 1) {
  return parts.map((p) => {
    const c = new THREE.Mesh(p.geometry, m);
    c.position.set(p.position.x * k, p.position.y, p.position.z * k);
    c.rotation.copy(p.rotation);
    c.scale.set(p.scale.x * k, p.scale.y * ky, p.scale.z * k);
    p.parent.add(c); return c;
  });
}

// ------------------------------------------------------------------ lichaam

export const BODY = {
  skin: "#f1c09a", eyes: "#3a6ea5",
  height: 1, muscle: 0.5, belly: 0.15, shoulders: 0.5,
  head: 1, nose: 0.4, jaw: 0.5, ears: 0.4, legs: 1,
  gezicht: GEZICHTEN[0], neus: NEUZEN[0], blik: BLIKKEN[0],
};
export const cm = (h) => Math.round(178 + (h - 1) * 150);

// De speler kiest uit vaste opties; kleding en haar passen zich aan de maten aan (measure).
export const SKINS = ["#ffe3cc", "#f6cfae", "#eebf98", "#dca37a", "#c98d64", "#b0764e", "#93603d", "#7a4c30", "#5e3a26", "#47291b"];
// De save onthoudt de plek in de lijst: alleen achteraan aanvullen (de maker sorteert zelf van klein naar groot).
export const LENGTE = [{ naam: "Kort", height: 0.9 }, { naam: "Gemiddeld", height: 1 }, { naam: "Lang", height: 1.1 }, { naam: "Klein", height: 0.85 }, { naam: "Reus", height: 1.15 }];
export const BUIK = [{ naam: "Plat", belly: 0 }, { naam: "Normaal", belly: 0.35 }, { naam: "Dik", belly: 0.85 }, { naam: "Stevig", belly: 0.6 }, { naam: "Bierbuik", belly: 1.05 }];
export const SCHOUDERS = [{ naam: "Smal", shoulders: 0.1 }, { naam: "Normaal", shoulders: 0.5 }, { naam: "Breed", shoulders: 0.95 }];
export const SPIEREN = [{ naam: "Pezig", muscle: 0.2 }, { naam: "Normaal", muscle: 0.5 }, { naam: "Gespierd", muscle: 0.85 }, { naam: "Beer", muscle: 1.15 }];
export const BENEN = [{ naam: "Slank", legs: 0.88 }, { naam: "Normaal", legs: 1 }, { naam: "Stevig", legs: 1.13 }];
import { HAIRCOLORS } from "./kleuren.js";
export { HAIRCOLORS };
export function bodyOf(ch) {
  // wat een oudere save niet heeft, blijft zoals het was (spieren hoorden eerst bij de schouders)
  const { jaw, nose, ears } = GEZICHTEN[ch.gezicht ?? 0];
  return { ...BODY, skin: SKINS[ch.huid ?? 2], ...LENGTE[ch.lengte ?? 1], ...BUIK[ch.buik ?? 1], ...SCHOUDERS[ch.schouders ?? 1], ...SPIEREN[ch.spieren ?? ch.schouders ?? 1], ...BENEN[ch.benen ?? 1], naam: undefined,
    jaw, nose, ears, eyes: OGEN[ch.ogen ?? 0], gezicht: GEZICHTEN[ch.gezicht ?? 0], neus: NEUZEN[ch.neus ?? 0], blik: BLIKKEN[ch.blik ?? 0], teken: ch.teken, lijf: ch.lijf };
}

// Alle maten die de lagen nodig hebben, afgeleid van de schuifjes.
export function measure(P) {
  const m = P.muscle, s = P.shoulders, b = P.belly, H = P.height;
  const M = {
    chestR: 0.16 + 0.045 * m + 0.045 * s, waistR: 0.135 + 0.025 * m + 0.075 * b,
    depth: 0.6 + 0.06 * b,
    torsoH: 0.46 * H, armR: 0.04 + 0.025 * m, legR: 0.06 + 0.024 * m + 0.012 * b,
    upper: 0.28 * H, fore: 0.26 * H, thigh: 0.42 * H, shin: 0.42 * H,
    headS: 1.25 * P.head, neckR: 0.048 + 0.018 * m,
  };
  M.chestR *= STIJL.borst; M.waistR *= STIJL.taille; M.armR *= STIJL.arm; M.legR *= STIJL.been * P.legs;
  M.upper *= STIJL.armL; M.fore *= STIJL.armL; M.thigh *= STIJL.beenL; M.shin *= STIJL.beenL; M.headS *= STIJL.hoofd; M.neckR *= STIJL.nek;
  M.shoulderX = M.chestR * 1.18 + 0.01;
  M.hipX = Math.max(M.waistR * 0.62, M.legR * 1.02);
  M.hipY = M.thigh + M.shin + 0.1;
  M.neckY = M.torsoH * 1.15;
  M.bellyR = b > 0.05 ? 0.05 + 0.14 * b : 0;
  M.bellyY = M.torsoH * 0.3; M.bellyZ = M.waistR * M.depth - M.bellyR * 0.25;
  // Hoe ver de romp op hoogte y naar voren steekt (buik meegerekend).
  M.front = (y) => {
    const t = Math.min(1, Math.max(0, (y - 0.07) / M.torsoH));
    let z = (M.waistR + (M.chestR - M.waistR) * t) * M.depth;
    if (M.bellyR) { const dy = (y - M.bellyY) / (0.95 * M.bellyR); if (Math.abs(dy) < 1) z = Math.max(z, M.bellyZ + 0.9 * M.bellyR * Math.sqrt(1 - dy * dy)); }
    return z;
  };
  return M;
}

// ---- vormen met een contour: [[hoogte 0..1, straal], ...], net als een cilinder rond zijn midden
function vorm(h, r, pts, seg) {
  const g = new THREE.LatheGeometry(pts.map(([t, k]) => new THREE.Vector2(Math.max(0.0005, k * r), (t - 0.5) * h)), seg);
  g.rotateY(Math.PI); return g;
}
// rok: loopt uit en krijgt naar onderen toe plooien (vanaf: 1 = overal evenveel, voor de zoom)
function plooi(top, bot, len, vanaf = 0) {
  const g = new THREE.CylinderGeometry(top, bot, len, 36, 3, true), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), t = vanaf || 0.5 - p.getY(i) / len, k = 1 + 0.06 * t * Math.sin(Math.atan2(x, z) * 8); p.setX(i, x * k); p.setZ(i, z * k); }
  g.computeVertexNormals(); return g;
}
// mantel: een baan om de rug, van de schouders naar beneden steeds wijder; rafel = vacht
function cape(M, len, golf, rafel) {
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
function kraag(rt, rb, h) {
  const g = new THREE.CylinderGeometry(rt, rb, h, 24, 2, false), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) if (p.getY(i) < -h * 0.4) { const n = Math.round((Math.atan2(p.getX(i), p.getZ(i)) / Math.PI) * 12); p.setY(i, p.getY(i) - (Math.abs(n) % 2) * 0.03); }
  g.computeVertexNormals(); return g;
}
// kling: ruitvormige doorsnede, zodat één helft licht vangt en de andere niet
function kling(b, h, pts, y) {
  const g = vorm(h, b, pts, 4).toNonIndexed(); g.scale(1, 1, 0.42); g.computeVertexNormals();
  const m = mesh(g, mat(C.metal), 0, y + h / 2, 0); return m;
}
function bijlblad() {
  const s = new THREE.Shape(); s.moveTo(0, 0.06); s.lineTo(0.1, 0.09); s.quadraticCurveTo(0.17, 0.13, 0.19, 0.15); s.quadraticCurveTo(0.24, 0, 0.17, -0.16); s.quadraticCurveTo(0.12, -0.08, 0, -0.04);
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.024, bevelEnabled: false, curveSegments: 5 }); g.translate(0, 0.55, -0.012); g.rotateY(-Math.PI / 2);
  return mesh(g, mat(C.metal));
}
// Een rok (of losse strook) duwt mee met de dijen, zodat een been er nooit doorheen steekt.
function meebewegen(rig, o) {
  const M = rig.M, duw = (x, y, z, vz) => {
    const d = Math.max(0, 0.02 - y); let uit = 0;
    for (const [k, s] of [["Rl", 1], ["Ll", -1]]) {
      const w = Math.max(0, Math.min(1, 0.5 + (s * x) / (M.hipX * 1.6))), dz = -Math.sin(rig[k].hip.rotation.x) * d;
      uit += w * (z >= 0 ? Math.max(0, dz) : Math.min(0, dz)) * Math.min(1, Math.abs(z) / (vz * 0.5));
    }
    return uit;
  };
  if (o.geometry.type === "BoxGeometry") {
    const b = (o.userData.basis ??= { p: o.position.clone(), r: o.rotation.x }), q = duw(b.p.x, b.p.y - 0.06, b.p.z, M.waistR);
    o.position.z = b.p.z + q; o.rotation.x = b.r - Math.sign(b.p.z) * q * 3; return;
  }
  const a = o.geometry.attributes.position, b = (o.userData.basis ??= a.array.slice());
  for (let i = 0; i < a.count; i++) { const x = b[i * 3], y = b[i * 3 + 1], z = b[i * 3 + 2]; a.setZ(i, z + duw(x, y + o.position.y, z, M.waistR) / o.scale.z); }
  a.needsUpdate = true; o.geometry.computeVertexNormals();
}
// zwaarden en messen: de snede naar voren, in het vlak van de slag
const snede = (rig) => { const m = new THREE.Matrix4().makeRotationY(Math.PI / 2); for (const c of rig.weapon.children) c.applyMatrix4(m); };
function helmgroep(rig, y) { for (const b of rig.brows) b.visible = false; const g = new THREE.Group(); g.position.y = y; rig.head.add(g); return g; }

function buildBody(P) {
  const M = measure(P), seg = STIJL.hoek;
  const skinC = P.skin, skin = mat(skinC), skinD = mat(shade(skinC, 0.82));
  const root = new THREE.Group(); root.scale.setScalar(STIJL.schaal);
  const hips = joint(root, 0, M.hipY, 0);
  const rig = { root, hips, M, P, parts: { torso: [], chest: [], belly: [], traps: [], up: { R: [], L: [] }, fo: { R: [], L: [] }, th: { R: [], L: [] }, sh: { R: [], L: [] }, foot: { R: [], L: [] } }, details: [], brows: [], rokken: [], flags: {} };

  // romp: smalle taille, brede borstkas, afgeronde schouders
  const torso = joint(hips, 0, 0, 0); rig.torso = torso;
  const T = M.torsoH, w = M.waistR / M.chestR;
  rig.parts.chest.push(add(torso, mesh(vorm(T, M.chestR, [[0, 0], [0.001, w * 1.02], [0.15, w], [0.3, w * 0.7 + 0.3], [0.48, w * 0.35 + 0.63], [0.66, 1], [0.8, 1.02], [0.9, 0.96], [0.97, 0.78], [1.04, 0.4], [1.05, 0]], seg + 4), skin, 0, T * 0.5 + 0.07, 0), 1, 1, M.depth));
  if (M.bellyR) rig.parts.belly.push(add(torso, ball(M.bellyR, skin, 0, M.bellyY, M.bellyZ, 14, 10), 1.25, 1.0, 0.85));
  const pr = (0.055 + 0.04 * P.muscle) * STIJL.borst;
  for (const sx of [-1, 1]) rig.details.push(add(torso, ball(pr, skin, sx * M.chestR * 0.42, T * 0.82, M.chestR * M.depth * 0.72), 1.15, 0.72, 0.55));
  if (P.belly < 0.4) for (let r = 0; r < 2; r++) for (const sx of [-1, 1]) rig.details.push(add(torso, ball(0.036 * STIJL.borst, skin, sx * 0.042, T * (0.52 - r * 0.15), M.front(T * (0.5 - r * 0.15)) * 0.92), 1, 0.8, 0.5));
  rig.pelvis = add(torso, cyl(M.waistR * 1.02, M.hipX + M.legR * 1.05, 0.16, mat(C.linen), 0, -0.0, 0, 14), 1, 1, 0.74);

  // hoofd
  const neck = joint(torso, 0, M.neckY - 0.06, 0);
  neck.add(cyl(M.neckR, M.neckR * 1.2, 0.16, skinD, 0, 0.02, 0, 8));
  for (const sx of [-1, 1]) { const t = add(torso, ball(1, skin, sx * (M.neckR + 0.04), M.neckY - 0.09, -0.015, 9, 6), 0.1 * STIJL.borst, 0.045 + 0.03 * P.muscle, 0.075); t.rotation.z = sx * -0.35; rig.parts.traps.push(t); }
  rig.parts.torso.push(...rig.parts.chest, ...rig.parts.belly, ...rig.parts.traps);
  const head = joint(neck, 0, 0.17 * M.headS / 1.25 + 0.015, 0.012); rig.head = head;
  const face = new THREE.Group(); head.add(face); rig.face = face;
  head.scale.set(M.headS * P.gezicht.hx, M.headS * P.gezicht.hy, M.headS);
  const e = STIJL.pixel / (M.headS * STIJL.schaal);      // één beeldpixel in de maten van het hoofd
  bouwGezicht(rig, P, e); tekenGezicht(rig, P, e);

  // armen: R = wapenarm, L = schildarm
  const arm = (side, key) => {
    const sh = joint(torso, side * M.shoulderX, T * 1.0, 0);
    const up = new THREE.Group(); sh.add(up); const b = 0.05 * P.muscle;
    rig.parts.up[key].push(add(up, mesh(vorm(M.upper + M.armR * 1.6, M.armR, [[0, 0], [0.02, 0.85], [0.2, 0.92], [0.4, 1.1 + b], [0.55, 1.02], [0.72, 1.18 + b], [0.86, 1.08 + b], [0.95, 0.66], [1, 0]], seg), skin, 0, -M.upper / 2 + M.armR * 0.4, 0)));
    const el = joint(up, 0, -M.upper, 0); const fo = new THREE.Group(); el.add(fo);
    rig.parts.fo[key].push(add(fo, mesh(vorm(M.fore + M.armR * 0.6, M.armR, [[0, 0], [0.01, 0.72], [0.25, 0.76], [0.55, 1.0], [0.75, 1.12], [0.92, 0.95], [1, 0]], seg), skin, 0, -M.fore / 2 + M.armR * 0.3, 0)));
    const hand = joint(fo, 0, -M.fore - 0.03, 0), vuist = new THREE.Group(); vuist.scale.setScalar(STIJL.hand); hand.add(vuist);
    vuist.add(box(0.07, 0.075, 0.072, skin)); vuist.add(box(0.074, 0.02, 0.03, skinD, 0, -0.02, 0.026));
    vuist.add(box(0.028, 0.05, 0.03, skin, side * -0.03, 0.0, 0.045));
    return { sh: up, el: fo, hand, up, fo };
  };
  rig.R = arm(1, "R"); rig.L = arm(-1, "L");

  // benen
  const leg = (side, key) => {
    const hp = joint(hips, side * M.hipX, -0.02, 0);
    const th = new THREE.Group(); hp.add(th);
    rig.parts.th[key].push(add(th, mesh(vorm(M.thigh + M.legR * 0.8, M.legR, [[0, 0], [0.04, 0.82], [0.14, 0.95], [0.35, 1.05], [0.6, 1.2], [0.85, 1.14], [1, 0.8]], seg), skin, 0, -M.thigh / 2 - M.legR * 0.2, 0)));
    const kn = joint(th, 0, -M.thigh, 0); const sh = new THREE.Group(); kn.add(sh);
    rig.parts.sh[key].push(add(sh, mesh(vorm(M.shin + M.legR * 0.5, M.legR, [[0, 0], [0.01, 0.66], [0.2, 0.68], [0.42, 0.86], [0.64, 1.06], [0.8, 1.02], [0.93, 0.88], [1, 0]], seg), skin, 0, -M.shin / 2 + M.legR * 0.25, -M.legR * 0.06)));
    const foot = joint(sh, 0, -M.shin - 0.01, 0); foot.scale.set(STIJL.voet, 1 + (STIJL.voet - 1) * 0.5, STIJL.voet);
    // voet: hak recht, wreef schuin, neus rond
    const fg = new THREE.BoxGeometry(0.09, 0.075, 0.2, 2, 1, 3), p = fg.attributes.position;
    for (let i = 0; i < p.count; i++) { const z = p.getZ(i); if (z > 0.09) { p.setX(i, p.getX(i) * 0.75); } if (p.getY(i) > 0 && z > 0) p.setY(i, 0.0375 - (z > 0.09 ? 0.035 : 0.008)); }
    fg.computeVertexNormals();
    const v = mesh(fg, skin, 0, -0.012, 0.045); foot.add(v); rig.parts.foot[key].push(v);
    return { hip: th, knee: sh, foot, th, sh };
  };
  rig.Rl = leg(1, "R"); rig.Ll = leg(-1, "L");

  tekenLijf(rig, P);

  rig.weapon = new THREE.Group(); rig.weapon.scale.set(STIJL.wapenD, STIJL.wapen, STIJL.wapenD); rig.R.hand.add(rig.weapon);
  rig.shield = new THREE.Group(); rig.L.hand.add(rig.shield);
  return rig;
}

// ------------------------------------------------------------------ lagen

// Elke laag: { naam, build(rig, M, opties) }. `kleur` staat in de opties.
const both = (f) => { f("R", 1); f("L", -1); };
// grow: hoeveel ruimer dan wat eronder zit (tuniek 1, maliën eroverheen 1.08)
const skirt = (rig, m, len, flare = 1.3, trimC, grow = 1) => {
  const M = rig.M;
  const top = Math.max(M.waistR * 1.08, M.hipX + M.legR * 1.12) * grow, bot = Math.max(M.waistR * flare, M.hipX + M.legR * 2.05) * grow;
  const sz = 0.86 + 0.08 * rig.P.belly;   // een buik hangt over de rok heen
  const f = rig.skirtFit; if (!f || bot > f.bot) rig.skirtFit = { top, bot, len, sz };
  const s = add(rig.hips, mesh(plooi(top, bot, len), m, 0, 0.04 - len / 2, 0), 1, 1, sz); rig.rokken.push(s);
  if (trimC) rig.rokken.push(add(rig.hips, mesh(plooi(bot * 1.0, bot * 1.02, 0.035, 1), mat(trimC), 0, 0.04 - len + 0.012, 0), 1.015, 1, sz * 1.015));
  return s;
};
const belt = (rig, withPouch = true, grow = 1) => {
  const M = rig.M;
  // De riem zit onder de buik als die er is, anders op de taille.
  const y = M.bellyR ? Math.min(0.07, M.bellyY - M.bellyR * 0.8) : 0.07;
  const r = M.waistR * 1.12 * grow, sz = Math.max(M.depth * 1.08, (M.front(y) * 1.1 * grow + 0.012) / r);
  add(rig.torso, cyl(r, r, 0.06, mat(C.leather), 0, y, 0, 14), 1, 1, sz);
  rig.torso.add(box(0.06, 0.05, 0.02, mat(C.gold), 0, y, r * sz + 0.005));
  if (withPouch) {
    rig.torso.add(box(0.07, 0.08, 0.04, mat(C.leatherD), -M.waistR * 0.85, 0.0, M.waistR * 0.4));
    rig.torso.add(box(0.025, 0.11, 0.025, mat(C.leather), M.waistR * 0.95, -0.01, M.waistR * 0.3));
    rig.torso.add(box(0.035, 0.035, 0.03, mat(C.metalD), M.waistR * 0.95, 0.06, M.waistR * 0.3));
  }
};
const coverChest = (rig) => { for (const d of rig.details) d.visible = false; };

export const LAYERS = {
  onder: {
    label: "Broek / rok", kleur: "#d9b44a",
    items: {
      lendendoek: { naam: "Lendendoek", build(rig, M, o) { rig.pelvis.material = mat(o.kleur); skirt(rig, mat(o.kleur), 0.2, 1.15); rig.flags.belt = true; } },
      ruit: { naam: "Ruitbroek", build(rig, M, o) { const m = mat("#ffffff", plaid(o.kleur)); both((k) => { shell(rig.parts.th[k], m, 1.12); shell(rig.parts.sh[k], m, 1.12); }); shell([rig.pelvis], m, 1.04); rig.flags.belt = true; } },
      broek: { naam: "Effen broek", build(rig, M, o) { const m = mat(o.kleur); both((k) => { shell(rig.parts.th[k], m, 1.12); shell(rig.parts.sh[k], m, 1.12); }); shell([rig.pelvis], m, 1.04); rig.flags.belt = true; } },
      korte: { naam: "Korte broek", build(rig, M, o) { const m = mat(o.kleur); both((k) => shell(rig.parts.th[k], m, 1.14, 0.98)); shell([rig.pelvis], m, 1.04); rig.flags.belt = true; } },
      jurk: { naam: "Lange jurk", build(rig, M, o) { const s = skirt(rig, mat(o.kleur), 0.78, 1.6, shade(o.kleur, 0.7)); rig.flags.belt = true; return s; } },
      rok: { naam: "Leren rok", build(rig, M, o) { const s = skirt(rig, mat("#ffffff", stripes(o.kleur)), 0.26, 1.35); rig.flags.belt = true; return s; } },
    },
  },
  schoenen: {
    label: "Schoenen",
    items: {
      blootsvoets: { naam: "Blootsvoets", build() {} },
      sandalen: { naam: "Sandalen", build(rig, M) { both((k) => { const sh = rig[k + "l"].sh; for (let i = 0; i < 4; i++) sh.add(cyl(M.legR * 0.8, M.legR * 0.8, 0.015, mat(C.leatherD), 0, -M.shin + 0.06 + i * 0.05, 0, 9)); const f = rig[k + "l"].foot; f.add(box(0.1, 0.02, 0.215, mat(C.leatherD), 0, -0.045, 0.045)); f.add(box(0.096, 0.05, 0.026, mat(C.leather), 0, -0.012, 0.085)); f.add(box(0.096, 0.07, 0.026, mat(C.leather), 0, -0.008, 0.025)); }); } },
      laarzen: { naam: "Laarzen", build(rig, M) { both((k) => { const sh = rig[k + "l"].sh; sh.add(cyl(M.legR * 0.9, M.legR * 0.82, 0.24, mat(C.leather), 0, -M.shin + 0.1, 0, 9)); sh.add(cyl(M.legR * 0.95, M.legR * 0.95, 0.03, mat(C.leatherD), 0, -M.shin + 0.22, 0, 9)); shell(rig.parts.foot[k], mat(C.leather), 1.12, 1.1); rig[k + "l"].foot.add(box(0.105, 0.02, 0.225, mat(C.leatherD), 0, -0.05, 0.05)); }); } },
      windsels: { naam: "Beenwindsels", build(rig, M) { both((k) => { const sh = rig[k + "l"].sh; for (let i = 0; i < 7; i++) { const w = add(sh, cyl(M.legR * 0.86, M.legR * 0.86, 0.025, mat(i % 2 ? C.linen : "#b8ae96"), 0, -M.shin + 0.05 + i * 0.045, 0, 9)); w.rotation.x = (i % 2 ? 0.25 : -0.25); } shell(rig.parts.foot[k], mat(C.leather), 1.1, 1.05); }); } },
    },
  },
  boven: {
    label: "Bovenkleding", kleur: "#3f8f46", trim: true,
    items: {
      bloot: { naam: "Ontbloot", build() {} },
      tuniek: { naam: "Tuniek", build(rig, M, o) {
        const m = mat(o.kleur), t = mat(o.trim);
        coverChest(rig); shell(rig.parts.torso, m, 1.07, 1.01); skirt(rig, m, 0.3, 1.3, o.trim);
        both((k) => { const up = rig[k].up; add(up, cyl(M.armR * 1.5, M.armR * 1.42, M.upper * 0.5, m, 0, -M.upper * 0.22, 0, 9)); add(up, ball(M.armR * 1.5, m, 0, -0.01, 0, 9, 7), 1, 0.9, 1); add(up, cyl(M.armR * 1.5, M.armR * 1.5, 0.025, t, 0, -M.upper * 0.46, 0, 9)); });
        add(rig.torso, cyl(M.neckR * 1.6, M.neckR * 1.8, 0.03, t, 0, M.neckY - 0.07, 0, 10), 1, 1, 0.8);
      } },
      mouwloos: { naam: "Mouwloos", build(rig, M, o) { const m = mat(o.kleur); coverChest(rig); shell(rig.parts.torso, m, 1.07, 1.01); skirt(rig, m, 0.24, 1.25, o.trim); } },
      lang: { naam: "Lange mouwen", build(rig, M, o) {
        const m = mat(o.kleur); coverChest(rig); shell(rig.parts.torso, m, 1.07, 1.01); skirt(rig, m, 0.3, 1.3, o.trim);
        both((k) => { shell(rig.parts.up[k], m, 1.15); shell(rig.parts.fo[k], m, 1.15); add(rig[k].fo, cyl(M.armR * 1.15, M.armR * 1.15, 0.03, mat(o.trim), 0, -M.fore + 0.03, 0, 9)); });
      } },
    },
  },
  pantser: {
    label: "Pantser",
    items: {
      geen: { naam: "Geen", build() {} },
      lorica: { naam: "Lorica", build(rig, M) {
        rig.flags.armourK = 1.14;
        coverChest(rig); const band = mat("#ffffff", bands());
        shell(rig.parts.chest, band, 1.13, 1.0); shell(rig.parts.belly, band, 1.13); shell(rig.parts.traps, mat(C.metal), 1.15);
        // schouderplaten: drie overlappende banden die de schouderbreedte volgen
        for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const p = add(rig.torso, ball(M.armR * (1.95 - i * 0.1), mat(i % 2 ? C.metalD : C.metal), s * (M.shoulderX - 0.005 + i * 0.012), M.torsoH * 1.08 - i * 0.045, 0, 10, 6), 1.05, 0.72, 1.05); p.rotation.z = s * -0.35; }
        // borstsluiting en riemstroken die de buik volgen
        rig.torso.add(box(0.025, M.torsoH * 0.5, 0.012, mat(C.gold), 0, M.torsoH * 0.72, M.front(M.torsoH * 0.72) * 1.14));
        // pteruges: over de rok van de tuniek heen, in dezelfde ronding
        const f = rig.skirtFit ?? { top: M.waistR * 1.08, bot: M.waistR * 1.15, len: 0.2, sz: 0.78 };
        const r = (f.top + (f.bot - f.top) * (0.17 / f.len)) * 1.06 + 0.012, tilt = Math.atan((f.bot - f.top) / f.len);
        const n = Math.round(10 + 8 * M.waistR / 0.15);
        for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; const st = box(0.045, 0.17, 0.015, mat(i % 2 ? C.red : "#8a1f28"), Math.sin(a) * r, -0.045, Math.cos(a) * r * f.sz * 1.02); st.rotation.set(-tilt, a, 0, "YXZ"); rig.hips.add(st); rig.rokken.push(st); }
      } },
      malien: { naam: "Maliënkolder", build(rig, M) {
        rig.flags.armourK = 1.13;
        const m = mat("#ffffff", mail()); coverChest(rig); shell(rig.parts.torso, m, 1.12, 1.0); skirt(rig, m, 0.22, 1.3, null, 1.08);
        both((k) => add(rig[k].up, cyl(M.armR * 1.6, M.armR * 1.5, M.upper * 0.45, m, 0, -M.upper * 0.2, 0, 9)));
        both((k) => add(rig[k].up, ball(M.armR * 1.62, m, 0, -0.01, 0, 10, 8), 1, 0.92, 1));
      } },
      wambuis: { naam: "Gewatteerd wambuis", build(rig, M) {
        rig.flags.armourK = 1.12;
        const m = mat("#ffffff", quilt()); coverChest(rig); shell(rig.parts.torso, m, 1.11, 1.0); skirt(rig, m, 0.2, 1.25, null, 1.06);
        both((k) => add(rig[k].up, cyl(M.armR * 1.62, M.armR * 1.5, M.upper * 0.85, m, 0, -M.upper * 0.42, 0, 9)));
        both((k) => add(rig[k].up, ball(M.armR * 1.62, m, 0, -0.01, 0, 10, 8), 1, 0.92, 1));
        add(rig.torso, cyl(M.neckR * 1.7, M.neckR * 1.9, 0.05, mat("#a8986e"), 0, M.neckY - 0.07, 0, 10), 1, 1, 0.8);
      } },
      schubben: { naam: "Schubbenpantser", build(rig, M) {
        rig.flags.armourK = 1.13;
        const m = mat("#ffffff", scales()); coverChest(rig); shell(rig.parts.torso, m, 1.12, 1.0); skirt(rig, m, 0.18, 1.28, null, 1.08);
        both((k) => add(rig[k].up, cyl(M.armR * 1.6, M.armR * 1.5, M.upper * 0.35, m, 0, -M.upper * 0.15, 0, 9)));
        both((k) => add(rig[k].up, ball(M.armR * 1.62, m, 0, -0.01, 0, 10, 8), 1, 0.92, 1));
        rig.torso.add(box(0.03, M.torsoH * 0.45, 0.012, mat(C.metalD), 0, M.torsoH * 0.75, M.front(M.torsoH * 0.75) * 1.13));
      } },
      leer: { naam: "Leren borststuk", build(rig, M) {
        rig.flags.armourK = 1.13;
        coverChest(rig); const lm = mat("#ffffff", studs());
        const [c] = shell(rig.parts.chest, lm, 1.13, 0.94); c.position.y += M.torsoH * 0.03; shell(rig.parts.belly, lm, 1.12); shell(rig.parts.traps, mat(C.leather), 1.15);
        for (const s of [-1, 1]) { const st = box(0.05, 0.02, M.chestR * M.depth * 2.4, mat(C.leatherD), s * M.chestR * 0.55, M.torsoH * 1.08, 0); rig.torso.add(st); }
      } },
    },
  },
  armen: {
    label: "Armen",
    items: {
      geen: { naam: "Geen", build() {} },
      armstukken: { naam: "Leren armstukken", build(rig, M) {
        both((k) => { const fo = rig[k].fo; add(fo, cyl(M.armR * 1.2, M.armR * 1.0, M.fore * 0.7, mat(C.leather), 0, -M.fore * 0.5, 0, 9)); for (const y of [0.25, 0.75]) fo.add(cyl(M.armR * 1.25, M.armR * 1.25, 0.018, mat(C.leatherD), 0, -M.fore * y, 0, 9)); });
      } },
      manica: { naam: "Manica", build(rig, M) {
        // gelede ijzeren mouw, alleen om de zwaardarm
        const R = rig.R;
        for (let i = 0; i < 5; i++) R.up.add(cyl(M.armR * (1.55 - i * 0.05), M.armR * (1.45 - i * 0.05), M.upper * 0.2, mat(i % 2 ? C.metalD : C.metal), 0, -M.upper * (0.1 + i * 0.19), 0, 9));
        for (let i = 0; i < 5; i++) R.fo.add(cyl(M.armR * (1.25 - i * 0.06), M.armR * (1.15 - i * 0.06), M.fore * 0.2, mat(i % 2 ? C.metalD : C.metal), 0, -M.fore * (0.1 + i * 0.19), 0, 9));
      } },
    },
  },
  benen: {
    label: "Benen",
    items: {
      geen: { naam: "Geen", build() {} },
      beenkappen: { naam: "Leren beenkappen", build(rig, M) {
        both((k) => { const sh = rig[k + "l"].sh; add(sh, cyl(M.legR * 1.12, M.legR * 0.92, M.shin * 0.62, mat(C.leather), 0, -M.shin * 0.48, 0, 9)); for (const y of [0.25, 0.7]) sh.add(cyl(M.legR * 1.16, M.legR * 1.16, 0.02, mat(C.leatherD), 0, -M.shin * y, 0, 9)); });
      } },
      ocreae: { naam: "Ocreae", build(rig, M) {
        both((k) => { const sh = rig[k + "l"].sh; add(sh, cyl(M.legR * 1.14, M.legR * 0.95, M.shin * 0.72, mat("#c08a3c"), 0, -M.shin * 0.45, 0.012, 9), 1, 1, 1.1); sh.add(box(0.03, M.shin * 0.6, 0.02, mat("#8a5c22"), 0, -M.shin * 0.45, M.legR * 1.1)); sh.add(ball(M.legR * 0.9, mat("#c08a3c"), 0, -0.02, M.legR * 0.5, 8, 6)); });
      } },
    },
  },
  mantel: {
    label: "Mantel", kleur: "#7a4a26",
    items: {
      geen: { naam: "Geen", build() {} },
      mantel: { naam: "Mantel", build(rig, M, o) {
        const T = M.torsoH, cm = mat(o.kleur, null, THREE.DoubleSide);
        add(rig.torso, mesh(cape(M, T * 1.05 + (M.thigh + M.shin) * 0.55, 0.07, false), cm, 0, T * 1.1, -0.01));
        add(rig.torso, cyl(M.neckR * 1.7, M.shoulderX * 1.12, 0.1, cm, 0, T * 1.09, -0.012, 12), 1, 1, 0.74);
        rig.torso.add(ball(0.034, mat(C.gold), M.chestR * 0.62, T * 1.03, M.chestR * M.depth + 0.03, 8, 6));
      } },
      vel: { naam: "Berenvel", build(rig, M) {
        const T = M.torsoH, m = mat("#ffffff", furT(), THREE.DoubleSide);
        add(rig.torso, mesh(cape(M, T * 1.15 + (M.thigh + M.shin) * 0.25, 0.03, true), m, 0, T * 1.1, -0.02));
        add(rig.torso, mesh(kraag(M.neckR * 1.7, M.shoulderX * 1.22, 0.15), m, 0, T * 1.07, -0.012), 1, 1, 0.78);
        for (const sx of [-1, 1]) rig.torso.add(cone(0.03, 0.08, mat("#e8e0cc"), sx * 0.05, T * 1.02, M.chestR * M.depth + 0.04));
      } },
    },
  },
  sieraad: {
    label: "Sieraden",
    items: {
      geen: { naam: "Geen", build() {} },
      torques: { naam: "Halsring", build(rig, M) { const t = new THREE.Mesh(new THREE.TorusGeometry(M.neckR * 1.5, 0.014, 6, 14), mat(C.gold)); t.rotation.x = Math.PI / 2 - 0.2; t.position.set(0, M.neckY - 0.04, 0.01); rig.torso.add(t); } },
      armbanden: { naam: "Armbanden", build(rig, M) { both((k) => { add(rig[k].up, cyl(M.armR * 1.1, M.armR * 1.1, 0.03, mat(C.gold), 0, -M.upper * 0.75, 0, 9)); add(rig[k].fo, cyl(M.armR * 0.95, M.armR * 0.9, 0.08, mat(C.leather), 0, -M.fore * 0.78, 0, 9)); }); } },
      beide: { naam: "Halsring + armbanden", build(rig, M, o) { LAYERS.sieraad.items.torques.build(rig, M, o); LAYERS.sieraad.items.armbanden.build(rig, M, o); } },
    },
  },
  helm: {
    label: "Helm",
    items: {
      geen: { naam: "Geen", build() {} },
      galea: { naam: "Romeinse galea", build(rig) {
        rig.flags.helm = true; const h = helmgroep(rig, 0.05), metal = mat(C.metal), metalD = mat(C.metalD);
        h.add(dome(0.142, metal)); h.add(cyl(0.15, 0.15, 0.02, metalD, 0, 0, -0.01, 14));
        for (const s of [-1, 1]) h.add(box(0.015, 0.1, 0.07, metal, s * 0.13, -0.06, 0.03));
        h.add(box(0.2, 0.06, 0.015, metalD, 0, -0.03, -0.13)); h.add(box(0.02, 0.05, 0.02, metalD, 0, 0.16, 0));
        for (let i = 0; i < 9; i++) { const a = 0.75 - i * 0.24, b = box(0.045, 0.1, 0.06, mat(i % 2 ? C.red : "#a82830"), 0, Math.cos(a) * 0.185, Math.sin(a) * 0.185); b.rotation.x = a; h.add(b); }
        h.add(box(0.15, 0.024, 0.02, mat(C.gold), 0, 0.03, 0.137));
      } },
      brons: { naam: "Bronzen kegel", build(rig) {
        rig.flags.helm = true; const h = helmgroep(rig, 0.05);
        h.add(cone(0.15, 0.18, mat(C.gold), 0, 0.09, 0, 12)); h.add(cyl(0.15, 0.15, 0.025, mat(C.goldD), 0, 0.005, 0, 12)); h.add(box(0.025, 0.08, 0.02, mat(C.goldD), 0, -0.04, 0.14));
      } },
      kap: { naam: "Leren kap", build(rig) {
        rig.flags.helm = true; const h = helmgroep(rig, 0.045);
        add(h, dome(0.136, mat("#4a2a1c")), 1, 1.05, 1.05); h.add(cyl(0.138, 0.138, 0.03, mat(C.metalD), 0, 0.005, 0, 12));
        h.add(box(0.02, 0.15, 0.02, mat(C.metalD), 0, 0.08, 0.12)); for (const s of [-1, 1]) h.add(box(0.02, 0.08, 0.06, mat("#4a2a1c"), s * 0.125, -0.05, 0.0));
      } },
      wolf: { naam: "Wolfskop", build(rig) {
        rig.flags.helm = true; const h = helmgroep(rig, 0.045), m = mat("#ffffff", furT()), d = mat(C.furD);
        add(h, dome(0.145, m), 1, 1.1, 1.1);
        h.add(box(0.1, 0.06, 0.12, m, 0, 0.09, 0.13)); h.add(box(0.06, 0.04, 0.04, d, 0, 0.08, 0.2)); h.add(box(0.03, 0.02, 0.02, mat(C.eye), 0, 0.09, 0.22));
        for (const s of [-1, 1]) { h.add(cone(0.035, 0.08, m, s * 0.07, 0.17, 0.03, 4)); h.add(box(0.02, 0.012, 0.01, mat(C.gold), s * 0.035, 0.105, 0.19)); for (let i = 0; i < 3; i++) h.add(cone(0.008, 0.025, mat(C.white), s * (0.03 - i * 0.012) + s * 0.004, 0.05, 0.19, 4).rotateX(Math.PI)); }
        const nek = add(h, cyl(0.1, 0.15, 0.2, m, 0, -0.1, -0.05, 10), 1.05, 1, 0.75); nek.rotation.x = 0.25;
      } },
    },
  },
  haar: HAAR,
  baard: BAARD,
  wapen: {
    label: "Wapen",
    items: {
      geen: { naam: "Vuisten", build() {} },
      framea: { naam: "Framea (speer)", build(rig) { const w = rig.weapon; w.add(cyl(0.016, 0.016, 1.5, mat(C.wood), 0, 0.35, 0, 6)); w.add(kling(0.045, 0.26, [[0, 0.35], [0.3, 1], [1, 0]], 1.08)); w.add(cyl(0.022, 0.022, 0.05, mat(C.metalD), 0, 1.08, 0, 6)); } },
      gladius: { naam: "Gladius", build(rig) { const w = rig.weapon, metal = mat(C.metal); w.add(kling(0.04, 0.6, [[0, 0.95], [0.45, 0.8], [0.75, 1], [1, 0]], 0.08)); w.add(box(0.14, 0.03, 0.05, mat(C.gold), 0, 0.07, 0)); w.add(ball(0.035, mat(C.gold), 0, -0.07, 0, 8, 6)); } },
      bijl: { naam: "Bijl", build(rig) { const w = rig.weapon; w.add(cyl(0.018, 0.018, 0.75, mat(C.wood), 0, 0.25, 0, 6)); w.add(bijlblad()); w.add(box(0.03, 0.07, 0.06, mat(C.metalD), 0, 0.56, 0)); } },
      ever: { naam: "Everspeer", build(rig) { const w = rig.weapon; w.add(cyl(0.018, 0.018, 1.45, mat(C.wood), 0, 0.33, 0, 6)); w.add(kling(0.058, 0.28, [[0, 0.4], [0.35, 1], [1, 0]], 1.04)); w.add(box(0.2, 0.025, 0.025, mat(C.woodD), 0, 1.0, 0)); for (const y of [0.95, 1.05]) w.add(cyl(0.022, 0.022, 0.02, mat(C.leatherD), 0, y, 0, 6)); } },
      hasta: { naam: "Hasta", build(rig) { const w = rig.weapon; w.add(cyl(0.017, 0.017, 1.55, mat(C.woodD), 0, 0.37, 0, 6)); w.add(kling(0.06, 0.34, [[0, 0.4], [0.2, 1], [1, 0]], 1.13)); w.add(cyl(0.024, 0.02, 0.07, mat(C.metalD), 0, 1.12, 0, 6)); w.add(cone(0.02, 0.06, mat(C.metalD), 0, -0.42, 0, 6).rotateX(Math.PI)); } },
      pilum: { naam: "Pilum", build(rig) { const w = rig.weapon; w.add(cyl(0.018, 0.018, 1.0, mat(C.wood), 0, 0.12, 0, 6)); w.add(cyl(0.03, 0.026, 0.09, mat(C.metalD), 0, 0.66, 0, 6)); w.add(cyl(0.009, 0.009, 0.62, mat(C.metal), 0, 1.0, 0, 5)); w.add(cone(0.022, 0.08, mat(C.metal), 0, 1.35, 0, 4)); } },
      seax: { naam: "Seax", build(rig) { const w = rig.weapon, metal = mat(C.metal); w.add(box(0.055, 0.36, 0.014, metal, 0.004, 0.26, 0)); const pt = box(0.04, 0.08, 0.014, metal, -0.006, 0.46, 0); pt.rotation.z = 0.45; w.add(pt); w.add(box(0.034, 0.15, 0.04, mat(C.woodD), 0, 0.0, 0)); w.add(box(0.07, 0.018, 0.045, mat(C.metalD), 0, 0.08, 0)); } },
      pugio: { naam: "Pugio", build(rig) { const w = rig.weapon, metal = mat(C.metal); w.add(kling(0.042, 0.32, [[0, 0.8], [0.3, 0.7], [0.6, 1], [1, 0]], 0.1)); w.add(box(0.1, 0.025, 0.045, mat(C.gold), 0, 0.09, 0)); w.add(box(0.03, 0.11, 0.035, mat(C.metalD), 0, 0.02, 0)); w.add(ball(0.03, mat(C.gold), 0, -0.05, 0, 8, 6)); } },
      spatha: { naam: "Spatha", build(rig) { const w = rig.weapon, metal = mat(C.metal); w.add(kling(0.036, 0.86, [[0, 1], [0.88, 0.85], [1, 0]], 0.09)); w.add(box(0.16, 0.03, 0.05, mat(C.metalD), 0, 0.08, 0)); w.add(box(0.035, 0.14, 0.04, mat(C.leatherD), 0, -0.01, 0)); w.add(ball(0.035, mat(C.metalD), 0, -0.09, 0, 8, 6)); } },
      hamer: { naam: "Smidshamer", build(rig) { const w = rig.weapon; w.add(cyl(0.02, 0.02, 0.6, mat(C.wood), 0, 0.2, 0, 6)); w.add(box(0.08, 0.09, 0.2, mat(C.metalD), 0, 0.5, 0.02)); w.add(box(0.085, 0.095, 0.04, mat(C.metal), 0, 0.5, 0.13)); } },
      vleugel: { naam: "Vleugelknots", build(rig) { const w = rig.weapon; w.add(cyl(0.02, 0.022, 0.62, mat(C.metalD), 0, 0.2, 0, 6)); for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI, f = box(0.012, 0.16, 0.12, mat(C.metal), 0, 0.5, 0); f.rotation.y = a; w.add(f); } w.add(cone(0.03, 0.05, mat(C.metal), 0, 0.6, 0, 6)); w.add(box(0.04, 0.12, 0.04, mat(C.leatherD), 0, -0.04, 0)); } },
      knots: { naam: "Knots", build(rig) { const w = rig.weapon; w.add(cyl(0.06, 0.025, 0.6, mat(C.woodD), 0, 0.27, 0, 8)); for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; w.add(cone(0.015, 0.04, mat(C.metal), Math.sin(a) * 0.06, 0.48 + (i % 2) * 0.06, Math.cos(a) * 0.06, 4).rotateZ(-Math.sin(a) * 1.5).rotateX(Math.cos(a) * 1.5)); } } },
    },
  },
  schild: {
    label: "Schild", kleur: "#3f8f46", kleur2: "#d9b44a", patroon: true,
    items: {
      geen: { naam: "Geen", build() {} },
      rond: { naam: "Rond schild", build(rig, M, o) {
        const face = mat("#ffffff", shieldFace(o.patroon ?? "half", o.kleur, o.kleur2));
        const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.035, 24), [mat(C.woodD), face, mat(C.wood)]);
        sh.rotation.x = Math.PI / 2; sh.position.z = 0.05; rig.shield.add(sh);
        const boss = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), mat(C.metal)); boss.rotation.x = Math.PI / 2; boss.position.z = 0.07; rig.shield.add(boss);
      } },
      parma: { naam: "Parma", build(rig, M, o) {
        const face = mat("#ffffff", shieldFace(o.patroon ?? "half", o.kleur, o.kleur2));
        const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.03, 22), [mat(C.metalD), face, mat(C.wood)]);
        sh.rotation.x = Math.PI / 2; sh.position.z = 0.05; rig.shield.add(sh);
        const rand = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.016, 5, 22), mat(C.metal)); rand.position.z = 0.068; rig.shield.add(rand);
        const boss = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), mat(C.gold)); boss.rotation.x = Math.PI / 2; boss.position.z = 0.068; rig.shield.add(boss);
      } },
      scutum: { naam: "Scutum", build(rig, M, o) {
        const g = new THREE.CylinderGeometry(0.5, 0.5, 0.78, 16, 1, true, -0.55, 1.1);
        const sc = new THREE.Mesh(g, mat("#ffffff", scutumFace(o.kleur, o.kleur2), THREE.DoubleSide)); sc.position.z = -0.42; rig.shield.add(sc);
        rig.shield.add(ball(0.06, mat(C.metal), 0, 0, 0.09, 8, 6));
      } },
    },
  },
};
// Volgorde: van binnen naar buiten.
export const ORDER = ["onder", "schoenen", "benen", "boven", "pantser", "armen", "mantel", "sieraad", "helm", "haar", "baard", "wapen", "schild"];

const meshes = (root) => { const l = []; root.traverse((o) => o.isMesh && l.push(o)); return l; };
// Gehavend pantser (schade 0..1): vanaf de helft donkerder en wat scheef, bij driekwart vallen er stukjes af.
function beschadig(lijst, k) {
  if (k < 0.5) return;
  const donker = (m) => mat(shade(m.userData.kleur, 1 - 0.45 * k), m.userData.map, m.side);
  lijst.forEach((m, i) => {
    m.material = Array.isArray(m.material) ? m.material.map(donker) : donker(m.material);
    if (i % 3 === 1) m.rotation.z += (i % 2 ? 1 : -1) * 0.12 * k;
    if (k >= 0.75 && lijst.length > 4 && i % 4 === 2) m.visible = false;
  });
}

// De nummers voor de binnenlijnen (zie pixel.js).
function nummer(rig) {
  [[rig.hips, 9], [rig.torso, 1], [rig.head, 2], [rig.R.sh, 3], [rig.L.sh, 4], [rig.Rl.hip, 5], [rig.Ll.hip, 6], [rig.weapon, 7], [rig.shield, 8]].forEach(([g, nr]) => nummerDeel(g, nr));
  return rig;
}

export function buildFigure(look) {
  const P = { ...BODY, ...(look.ch ? bodyOf(look.ch) : look.body), hair: look.haar?.kleur };
  const rig = buildBody(P);
  for (const slot of ORDER) {
    const L = LAYERS[slot], sel = look[slot] ?? {};
    const item = L.items[sel.id] ?? Object.values(L.items)[0];
    const o = { kleur: sel.kleur ?? L.kleur, kleur2: sel.kleur2 ?? L.kleur2, trim: sel.trim ?? "#d9b44a", patroon: sel.patroon };
    if (slot === "baard") o.kleur = look.haar?.kleur ?? LAYERS.haar.kleur;
    if (slot === "helm") rig.flags.kop = sel.id;
    const voor = sel.schade > 0 ? new Set(meshes(rig.root)) : null;
    if (slot === "haar" && rig.flags.helm) onderHelm(rig, item, o); else item.build(rig, rig.M, o);
    if (voor) beschadig(meshes(rig.root).filter((m) => !voor.has(m)), sel.schade);
    if (slot === "pantser" && rig.flags.belt) belt(rig, true, rig.flags.armourK ?? 1);   // riem altijd buitenop
  }
  if (["gladius", "spatha", "seax", "pugio"].includes(look.wapen?.id)) snede(rig);
  rig.root.updateMatrixWorld(true);
  const W = rig.weapon.children.length ? new THREE.Box3().setFromObject(rig.weapon).max.y - rig.weapon.getWorldPosition(new THREE.Vector3()).y : 0;
  rig.lengte = W / (STIJL.wapen * STIJL.schaal);          // van de hand tot de punt, voor de aanvallen
  return nummer(rig);
}

// Alleen het ding zelf (voor de winkel): het lichaam wordt gebouwd om het item op maat te maken,
// en daarna onzichtbaar. Geeft een groep terug die om het midden draait, ongeveer 1 hoog.
export function buildItem(slot, sel = {}) {
  const P = { ...BODY }, rig = buildBody(P);
  applyPose(rig, POSES.staan);
  const lichaam = new Set(meshes(rig.root));
  const L = LAYERS[slot], item = L.items[sel.id] ?? Object.values(L.items)[0];
  const o = { kleur: sel.kleur ?? L.kleur, kleur2: sel.kleur2 ?? L.kleur2, trim: sel.trim ?? "#d9b44a", patroon: sel.patroon };
  if (slot === "baard") o.kleur = sel.kleur ?? LAYERS.haar.kleur;
  item.build(rig, rig.M, o);
  if (slot === "pantser" && rig.flags.belt) belt(rig, true, rig.flags.armourK ?? 1);
  nummer(rig);
  for (const m of lichaam) m.visible = false;
  // wapens en schilden recht overeind, niet zoals ze in de hand hangen
  if (slot === "wapen" || slot === "schild") { const g = slot === "wapen" ? rig.weapon : rig.shield; g.removeFromParent(); g.rotation.set(0, slot === "schild" ? Math.PI : 0, 0); g.position.set(0, 0, 0); const r = new THREE.Group(); r.add(g); rig.root = r; }
  const doos = () => {
    rig.root.updateMatrixWorld(true);
    const box = new THREE.Box3();
    rig.root.traverse((m) => { if (m.isMesh && m.visible) { let zicht = true; for (let p = m; p; p = p.parent) if (!p.visible) zicht = false; if (zicht) box.expandByObject(m); } });
    return box;
  };
  let box = doos(), maat = box.getSize(new THREE.Vector3()), vul = 1;
  // lange, slanke wapens (speren, zwaarden) schuin, zoals een icoon: zo vullen ze hun vierkante
  // plaatje in plaats van een smal streepje in het midden. Heel slanke (speren) ook wat dikker, anders
  // is de schacht in een klein plaatje dunner dan een pixel en zie je bij sommige hoeken alleen de punt.
  if (slot === "wapen" && maat.y > 2.2 * Math.max(maat.x, maat.z)) {
    const g = rig.weapon, breed = Math.max(maat.x, maat.z), dik = maat.y > 6 * breed ? Math.min(2.2, maat.y / (6 * breed)) : 1;
    g.scale.set(dik, 1, dik); g.rotation.z = -Math.PI / 4;
    box = doos(); maat = box.getSize(new THREE.Vector3()); vul = 1.18;
  }
  const midden = box.getCenter(new THREE.Vector3());
  const k = vul / Math.max(0.25, maat.y, Math.hypot(maat.x, maat.z) * 0.9);
  const draai = new THREE.Group(), houder = new THREE.Group();
  houder.add(rig.root); rig.root.position.sub(midden); houder.scale.setScalar(k); draai.add(houder);
  return draai;
}

// ------------------------------------------------------------------ poses

const D = Math.PI / 180;
export const POSES = {
  staan:    { lean: 3,  R: [-15, 8, -60, 0], L: [-25, 10, -70, 0], Rl: [-12, 8], Ll: [10, 6], w: 8, s: 25 },
  stoot:    { lean: 14, R: [-80, 6, -10, 0], L: [-35, 10, -60, 0], Rl: [-28, 14], Ll: [24, 8], w: 88, s: 20 },
  klap:     { lean: -6, R: [-165, 8, -50, 0], L: [-30, 10, -70, 0], Rl: [-16, 8], Ll: [14, 6], w: -70, s: 25 },
  verdedig: { lean: -4, R: [-10, 10, -55, 0], L: [-60, 8, -45, 0], Rl: [-22, 18], Ll: [22, 16], w: 20, s: 0 },
  juich:    { lean: -6, R: [-175, 12, -10, 0], L: [-20, 25, -40, 0], Rl: [-6, 4], Ll: [6, 4], w: 0, s: 40 },
  rust:     { lean: 0,  R: [-4, 6, -8, 0], L: [-4, 6, -8, 0], Rl: [-2, 2], Ll: [2, 2], w: 0, s: 90 },
  // gevechtsanimaties
  stoot_aan: { lean: -6, R: [-20, 12, -105, 0], L: [-45, 10, -60, 0], Rl: [-22, 10], Ll: [20, 8], w: 88, s: 20 },
  slag:     { lean: 18, R: [-45, 8, -10, 0], L: [-25, 10, -70, 0], Rl: [-32, 16], Ll: [28, 10], w: 135, s: 25 },
  raak:     { lean: -16, R: [-5, 28, -40, 0], L: [-15, 25, -35, 0], Rl: [-4, 22], Ll: [18, 6], w: -15, s: 45 },
  uitpuffen: { lean: 14, R: [-12, 10, -25, 0], L: [-12, 10, -25, 0], Rl: [-8, 10], Ll: [8, 10], w: 6, s: 70 },
  schop:    { lean: -18, R: [-40, 30, -60, 0], L: [-50, 30, -50, 0], Rl: [-95, 12], Ll: [16, 14], w: 30, s: 30 },
  borst:    { lean: -10, R: [-70, 30, -130, 0], L: [-75, 30, -125, 0], Rl: [-14, 6], Ll: [14, 6], w: 60, s: 60 },
};
// Mengt twee poses (t = 0..1) voor vloeiende overgangen.
export function blendPose(a, b, t) {
  const m = (x, y) => (Array.isArray(x) ? x.map((v, i) => m(v, y[i])) : x + (y - x) * t);
  const o = {}; for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) o[k] = m(a[k] ?? 0, b[k] ?? 0); return o;   // draai, hop … mogen ontbreken
}
// Loopcyclus bovenop een pose; fase in radialen.
export function walkPose(p, fase) {
  const s = Math.sin(fase), o = structuredClone(p);
  o.Rl[0] += 26 * s; o.Ll[0] -= 26 * s; o.Rl[1] += Math.max(0, -s) * 35; o.Ll[1] += Math.max(0, s) * 35;
  o.R[0] -= 10 * s; o.L[0] += 10 * s;
  return o;
}
const tmpQ = new THREE.Quaternion();
const rootQ = new THREE.Quaternion();
// Zet een wapen/schild zo dat het t.o.v. het hele figuur (root) de gegeven draaiing heeft,
// los van hoe het figuur zelf gedraaid staat of valt.
function aim(obj, euler, root) {
  obj.parent.getWorldQuaternion(tmpQ); root.getWorldQuaternion(rootQ);
  const rel = rootQ.invert().multiply(tmpQ);              // ouder t.o.v. de root
  obj.quaternion.copy(rel.invert().multiply(new THREE.Quaternion().setFromEuler(euler)));
}
export function pose(rig, name) {
  rig.root.rotation.set(0, 0, 0);
  applyPose(rig, POSES[name] ?? POSES.staan);
}
// Linkerhand naar de steel van het wapen: schouder en elleboog buigen zo dat de hand op die hoogte
// uitkomt. k (0..1) mengt met de gewone houding, zodat de hand er rustig naartoe gaat.
const doelP = new THREE.Vector3(), armR = new THREE.Vector3(), doelQ = new THREE.Quaternion();
function tweedeHand(rig, hoogte, k) {
  const boven = rig.M.upper, onder = rig.M.fore + 0.03, { sh, el } = rig.L;
  rig.root.updateMatrixWorld(true);
  rig.torso.worldToLocal(rig.weapon.localToWorld(doelP.set(0, hoogte, 0))).sub(sh.parent.position);
  const ver = Math.min(boven + onder - 0.004, Math.max(Math.abs(boven - onder) + 0.02, doelP.length()));
  const e = Math.acos(Math.max(-1, Math.min(1, (ver * ver - boven * boven - onder * onder) / (2 * boven * onder))));
  armR.set(0, -boven - onder * Math.cos(e), onder * Math.sin(e)).normalize();
  sh.quaternion.slerp(doelQ.setFromUnitVectors(armR, doelP.normalize()), k);
  el.rotation.x += (-e - el.rotation.x) * k;
}
// Zet een pose-object (zie POSES) op het model; dy tilt het hele figuur op (lopen, springen).
export function applyPose(rig, p, dy = 0) {
  rig.root.rotation.order = "YXZ";
  rig.torso.rotation.x = (p.lean + STIJL.lean) * D;
  for (const [k, side] of [["R", 1], ["L", -1]]) {
    const [f, s, e, wr] = p[k];
    rig[k].sh.rotation.set(f * D, 0, side * s * D);
    rig[k].el.rotation.set(e * D, 0, 0);
    rig[k].hand.rotation.set(wr * D, 0, 0);
  }
  // benen: door de knieën, iets wijder uit elkaar en met de voeten plat; de heup zakt mee, zodat
  // de laagste voet altijd op de grond staat
  const S = STIJL, M = rig.M, st = S.stand, vol = M.thigh + M.shin;
  let laag = 0;
  for (const [k, side, i] of [["Rl", 1, 0], ["Ll", -1, 1]]) {
    const h = (p[k][0] + st[i][0]) * D, kn = (p[k][1] + st[i][1]) * D;
    rig[k].hip.rotation.set(h, 0, side * S.wijd * D); rig[k].knee.rotation.x = kn;
    rig[k].foot.rotation.x = -Math.max(-0.6, Math.min(0.9, h + kn)) * 0.85;
    laag = Math.max(laag, (M.thigh * Math.cos(h) + M.shin * Math.cos(h + kn)) * Math.cos(S.wijd * D));
  }
  const draai = (p.draai ?? 0) * D;
  rig.torso.rotation.y = draai; rig.head.rotation.y = -draai * 0.8;
  rig.head.rotation.x = -(p.lean * 0.5 + STIJL.lean) * D;
  if (rig.losHaar) rig.losHaar.rotation.set(-rig.head.rotation.x, -rig.head.rotation.y, 0);   // lang haar blijft langs de rug hangen
  const benen = `${p.Rl[0]} ${p.Ll[0]}`;
  if (rig.benen !== benen) { rig.benen = benen; for (const o of rig.rokken) meebewegen(rig, o); }
  rig.root.position.y = dy + (p.hop ?? 0) + (laag - vol) * rig.root.scale.y;
  rig.root.updateMatrixWorld(true);
  aim(rig.weapon, new THREE.Euler(p.w * D, (p.wy ?? 0) * D, 0, "YXZ"), rig.root);
  if (p.twee > 0) tweedeHand(rig, p.greep ?? 0, p.twee);
  aim(rig.shield, new THREE.Euler(0, -p.s * D, 0), rig.root);
}

// Uitrusting die je in het spel verdient; in de maker alleen om te passen.
export const OUTFITS = {
  ondergoed: { naam: "Ondergoed" },
  batavier: { naam: "Batavier: tuniek, ruitbroek, mantel", haar: { id: "knot", kleur: "#c0581e" }, baard: { id: "kort" }, boven: { id: "tuniek", kleur: "#3f8f46", trim: "#d9b44a" }, onder: { id: "ruit", kleur: "#d9b44a" }, schoenen: { id: "laarzen" }, sieraad: { id: "torques" }, mantel: { id: "mantel", kleur: "#7a4a26" } },
  lorica: { naam: "Legionair: lorica + galea", boven: { id: "tuniek", kleur: "#b8323a", trim: "#e8b830" }, onder: { id: "lendendoek", kleur: "#e4dcc6" }, schoenen: { id: "sandalen" }, pantser: { id: "lorica" }, helm: { id: "galea" } },
  malien: { naam: "Maliënkolder + wolfskop", baard: { id: "vlecht" }, haar: { kleur: "#2e2624" }, helm: { id: "wolf" }, boven: { id: "lang", kleur: "#2f5d8a", trim: "#e4dcc6" }, pantser: { id: "malien" }, onder: { id: "broek", kleur: "#7a4a26" }, schoenen: { id: "windsels" }, mantel: { id: "vel" } },
  leer: { naam: "Leren borststuk + kap", haar: { kleur: "#e8c060" }, baard: { id: "snor" }, helm: { id: "kap" }, boven: { id: "bloot" }, pantser: { id: "leer" }, onder: { id: "korte", kleur: "#6a3f8a" }, schoenen: { id: "sandalen" }, sieraad: { id: "armbanden" } },
};

// Bouwstenen voor andere modellen (monsters, zie spel/modellen.js): dezelfde materialen en stijl.
export const BOUW = { THREE, mat, nummerDeel, box, cyl, ball, cone, joint, add, D };
