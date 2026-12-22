// De bouwdoos van de figuren: materialen, texturen, vormen en wat alle kleding deelt.
import * as THREE from "three";
import { STOFFEN } from "../../data/stoffen.js";

// ------------------------------------------------------------------ materialen

export const grad = (() => {
  const t = new THREE.DataTexture(new Uint8Array([90, 90, 90, 255, 175, 175, 175, 255, 255, 255, 255, 255]), 3, 1);
  t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t;
})();
export const mats = new Map();
export function mat(color, map, side) {
  const key = color + (map ? map.uuid : "") + (side ?? "");
  if (!mats.has(key)) mats.set(key, new THREE.MeshToonMaterial({ color, gradientMap: grad, map: map ?? null, side: side ?? THREE.FrontSide }));
  return mats.get(key);
}
export const texCache = new Map();
export function tex(key, w, h, draw, repeat = [1, 1]) {
  key += stofNu;                        // dezelfde textuur in een andere stof is een andere textuur
  if (texCache.has(key)) return texCache.get(key);
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  draw(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c);
  t.magFilter = t.minFilter = THREE.NearestFilter; t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat);
  texCache.set(key, t);
  return t;
}
export const shade = (hex, k) => {
  const n = parseInt(hex.slice(1), 16), f = (v) => Math.max(0, Math.min(255, Math.round(v * k)));
  return "#" + [f(n >> 16), f((n >> 8) & 255), f(n & 255)].map((v) => v.toString(16).padStart(2, "0")).join("");
};
export const C = { metal: "#c3cbd4", metalD: "#7d8794", gold: "#e8b830", goldD: "#a87a18", wood: "#9a6a3a", woodD: "#6e4622", leather: "#7a4a26", leatherD: "#523018", red: "#c8323c", linen: "#e4dcc6", fur: "#8a8478", furD: "#5e5a52", eye: "#1d1414", white: "#ffffff" };
// Bouwen in een andere stof (data/stoffen.js): zolang f loopt, heeft C de kleuren van die stof.
const GEWOON = { ...C };
let stofNu = "";
export function metStof(stof, f) {
  const S = STOFFEN[stof]; if (!S) return f();
  Object.assign(C, S.kleuren); stofNu = `|${stof}`;
  try { return f(); } finally { Object.assign(C, GEWOON); stofNu = ""; }
}

export const plaid = (a) => tex("plaid" + a, 8, 8, (x) => { x.fillStyle = a; x.fillRect(0, 0, 8, 8); x.fillStyle = shade(a, 0.62); x.fillRect(0, 0, 8, 2); x.fillRect(0, 0, 2, 8); x.fillStyle = shade(a, 1.25); x.fillRect(5, 0, 1, 8); }, [3, 3]);
export const stripes = (a) => tex("strp" + a, 4, 8, (x) => { x.fillStyle = a; x.fillRect(0, 0, 4, 8); x.fillStyle = shade(a, 0.7); x.fillRect(0, 0, 1, 8); }, [8, 1]);
export const mail = () => tex("mail", 4, 4, (x) => { x.fillStyle = C.metal; x.fillRect(0, 0, 4, 4); x.fillStyle = C.metalD; x.fillRect(0, 0, 2, 2); x.fillRect(2, 2, 2, 2); }, [10, 8]);
export const bands = () => tex("bands", 4, 6, (x) => { x.fillStyle = C.metal; x.fillRect(0, 0, 4, 6); x.fillStyle = C.metalD; x.fillRect(0, 4, 4, 2); x.fillStyle = "#eef2f6"; x.fillRect(0, 0, 4, 1); }, [1, 5]);
export const studs = () => tex("studs", 6, 6, (x) => { x.fillStyle = "#6a3a2a"; x.fillRect(0, 0, 6, 6); x.fillStyle = "#3e2016"; x.fillRect(0, 5, 6, 1); x.fillStyle = C.metal; x.fillRect(2, 2, 1, 1); }, [6, 4]);
export const quilt = () => tex("quilt", 6, 6, (x) => { x.fillStyle = "#d6c8a2"; x.fillRect(0, 0, 6, 6); x.fillStyle = "#a8986e"; x.fillRect(0, 0, 6, 1); x.fillRect(0, 0, 1, 6); x.fillStyle = "#e8dcbc"; x.fillRect(2, 2, 2, 2); }, [8, 6]);
export const scales = () => tex("scales", 6, 6, (x) => { x.fillStyle = C.goldD; x.fillRect(0, 0, 6, 6); x.fillStyle = C.gold; x.fillRect(0, 0, 3, 4); x.fillRect(3, 3, 3, 3); x.fillStyle = "#f4d878"; x.fillRect(1, 0, 1, 1); x.fillRect(4, 3, 1, 1); }, [10, 8]);
export const furT = () => tex("fur", 6, 6, (x) => { x.fillStyle = C.fur; x.fillRect(0, 0, 6, 6); x.fillStyle = C.furD; for (const [a, b] of [[0, 1], [3, 0], [1, 4], [4, 3], [2, 2], [5, 5]]) x.fillRect(a, b, 1, 2); }, [4, 3]);
import { PATTERNS } from "../kleuren.js";
export { PATTERNS };
export function shieldFace(p, A, B) {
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
export const scutumFace = (A, B) => tex(`sc${A}${B}`, 24, 40, (x) => {
  x.fillStyle = A; x.fillRect(0, 0, 24, 40);
  x.fillStyle = B; x.fillRect(2, 2, 20, 1); x.fillRect(2, 37, 20, 1); x.fillRect(2, 2, 1, 36); x.fillRect(21, 2, 1, 36);
  for (let i = 0; i < 9; i++) { x.fillRect(4 + i, 5 + i, 1, 1); x.fillRect(19 - i, 5 + i, 1, 1); x.fillRect(4 + i, 34 - i, 1, 1); x.fillRect(19 - i, 34 - i, 1, 1); }
});

// ------------------------------------------------------------------ vormen

export function mesh(geo, m, x = 0, y = 0, z = 0) { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); return o; }
export const box = (w, h, d, m, x, y, z) => mesh(new THREE.BoxGeometry(w, h, d), m, x, y, z);
export const cyl = (rt, rb, h, m, x, y, z, seg = 10) => mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m, x, y, z);
export const ball = (r, m, x, y, z, ws = 12, hs = 9) => mesh(new THREE.SphereGeometry(r, ws, hs), m, x, y, z);
export const cone = (r, h, m, x, y, z, seg = 8) => mesh(new THREE.ConeGeometry(r, h, seg), m, x, y, z);
export const dome = (r, m) => new THREE.Mesh(new THREE.SphereGeometry(r, 12, 9, 0, Math.PI * 2, 0, Math.PI * 0.5), m);
export const joint = (parent, x, y, z) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };
export const add = (parent, o, sx = 1, sy = 1, sz = 1) => { o.scale.set(sx, sy, sz); parent.add(o); return o; };

// Een omhulsel: dezelfde vormen als het lichaam, iets groter, in een ander
// materiaal. Zo zit kleding altijd strak om het lijf, wat het postuur ook is.
export function shell(parts, m, k = 1.08, ky = 1) {
  return parts.map((p) => {
    const c = new THREE.Mesh(p.geometry, m);
    c.position.set(p.position.x * k, p.position.y, p.position.z * k);
    c.rotation.copy(p.rotation);
    c.scale.set(p.scale.x * k, p.scale.y * ky, p.scale.z * k);
    p.parent.add(c); return c;
  });
}

// ------------------------------------------------------------------ gedeeld door kleding en pantser
// Elke laag: { naam, build(rig, M, opties) }. `kleur` staat in de opties.
export const both = (f) => { f("R", 1); f("L", -1); };
// grow: hoeveel ruimer dan wat eronder zit (tuniek 1, maliën eroverheen 1.08)
export const skirt = (rig, m, len, flare = 1.3, trimC, grow = 1) => {
  const M = rig.M;
  const top = M.waistR * 1.08 * grow, bot = Math.max(M.waistR * flare, M.hipX + M.legR * 1.6) * grow;
  const sz = 0.78 + 0.12 * rig.P.belly;   // een buik hangt over de rok heen
  const f = rig.skirtFit; if (!f || bot > f.bot) rig.skirtFit = { top, bot, len, sz };
  const s = add(rig.torso, cyl(top, bot, len, m, 0, 0.04 - len / 2, 0, 14), 1, 1, sz);
  if (trimC) add(rig.torso, cyl(bot * 1.01, bot * 1.02, 0.03, mat(trimC), 0, 0.04 - len + 0.01, 0, 14), 1, 1, sz * 1.01);
  return s;
};
export const belt = (rig, withPouch = true, grow = 1) => {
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
export const coverChest = (rig) => { for (const d of rig.details) d.visible = false; };
