// Bouwstenen voor alles van figuur.js: getekende stofjes, vaste kleuren en eenvoudige vormen.
import * as THREE from "three";
import { STOFFEN } from "../../data/stoffen.js";

const texCache = new Map();
export function tex(key, w, h, draw, repeat = [1, 1]) {
  key += stofNu;                        // dezelfde textuur in een andere stof is een andere textuur
  if (texCache.has(key)) return texCache.get(key);
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  draw(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c);
  t.magFilter = t.minFilter = THREE.NearestFilter;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat);
  texCache.set(key, t);
  return t;
}
export const shade = (hex, k) => {
  const n = parseInt(hex.slice(1), 16), f = (v) => Math.max(0, Math.min(255, Math.round(v * k)));
  return "#" + [f(n >> 16), f((n >> 8) & 255), f(n & 255)].map((v) => v.toString(16).padStart(2, "0")).join("");
};
export const C = { metal: "#b2bcc8", metalD: "#76808e", gold: "#e8b830", goldD: "#a87a18", brons: "#c08a3c", bronsD: "#8a5c22", wood: "#9a6a3a", woodD: "#6e4622", leather: "#7a4a26", leatherD: "#523018", red: "#c8323c", linen: "#e4dcc6", fur: "#8a8478", furD: "#5e5a52", eye: "#1d1414", white: "#ffffff" };
// Bouwen in een andere stof (data/stoffen.js): zolang f loopt, heeft C de kleuren van die stof. Brons
// kleurt mee met het goud van de stof.
const GEWOON = { ...C };
let stofNu = "";
export function metStof(stof, f) {
  const K = STOFFEN[stof]?.kleuren; if (!K) return f();
  Object.assign(C, K, K.gold && { brons: K.gold, bronsD: K.goldD ?? shade(K.gold, 0.7) }); stofNu = `|${stof}`;
  try { return f(); } finally { Object.assign(C, GEWOON); stofNu = ""; }
}

export function mesh(geo, m, x = 0, y = 0, z = 0) { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); return o; }
export const box = (w, h, d, m, x, y, z) => mesh(new THREE.BoxGeometry(w, h, d), m, x, y, z);
export const cyl = (rt, rb, h, m, x, y, z, seg = 10) => mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m, x, y, z);
export const ball = (r, m, x, y, z, ws = 12, hs = 9) => mesh(new THREE.SphereGeometry(r, ws, hs), m, x, y, z);
export const cone = (r, h, m, x, y, z, seg = 8) => mesh(new THREE.ConeGeometry(r, h, seg), m, x, y, z);
export const dome = (r, m) => new THREE.Mesh(new THREE.SphereGeometry(r, 12, 9, 0, Math.PI * 2, 0, Math.PI * 0.5), m);
export const joint = (parent, x, y, z) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };
export const add = (parent, o, sx = 1, sy = 1, sz = 1) => { o.scale.set(sx, sy, sz); parent.add(o); return o; };
// Slappe stof (een wijde mouw, een nekvel): geeft mee, dus figuur/botsen.js houdt er niets voor uit de weg.
export const doek = (o) => { o.userData.doek = true; return o; };
