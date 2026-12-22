// Gelaagde gladiator: een basislichaam dat je helemaal instelt (huidskleur,
// lengte, spieren, buik, schouders, hoofd, neus, kaak, oren, wenkbrauwen) en
// daaroverheen losse lagen (kapsel, baard, helm, kleding, pantser, mantel,
// schoenen, sieraden, wapen, schild). Elke laag leest de maten van het
// lichaam, zodat kleding om elk postuur past.
// De modellen staan per soort in figuur/: kleding.js, pantser.js, haar.js, wapens.js (op bouw.js en
// lichaam.js). Hier: de lagen samenvoegen, poses en de pixel-renderer.
import * as THREE from "three";
import { add, ball, belt, box, cone, cyl, joint, mat, metStof } from "./figuur/bouw.js";
import { BODY, bodyOf, buildBody } from "./figuur/lichaam.js";
import { onder, schoenen, boven, mantel, sieraad } from "./figuur/kleding.js";
import { pantser, armen, benen, helm } from "./figuur/pantser.js";
import { haar, baard } from "./figuur/haar.js";
import { wapen, schild } from "./figuur/wapens.js";

export { shade, PATTERNS } from "./figuur/bouw.js";
export * from "./figuur/lichaam.js";

// Elke laag: { label, kleur, items: { id: { naam, build(rig, M, o) } } }.
export const LAYERS = { onder, schoenen, boven, pantser, armen, benen, mantel, sieraad, helm, haar, baard, wapen, schild };
export const ORDER = ["onder", "schoenen", "benen", "boven", "pantser", "armen", "mantel", "sieraad", "helm", "haar", "baard", "wapen", "schild"];

const meshes = (root) => { const l = []; root.traverse((o) => o.isMesh && l.push(o)); return l; };
// Gehavend pantser (schade 0..1): vanaf de helft donkerder en wat scheef, bij driekwart vallen er stukjes af.
function beschadig(lijst, k) {
  if (k < 0.5) return;
  const donker = (m) => { const c = m.clone(); c.color.multiplyScalar(1 - 0.45 * k); return c; };
  lijst.forEach((m, i) => {
    m.material = Array.isArray(m.material) ? m.material.map(donker) : donker(m.material);
    if (i % 3 === 1) m.rotation.z += (i % 2 ? 1 : -1) * 0.12 * k;
    if (k >= 0.75 && lijst.length > 4 && i % 4 === 2) m.visible = false;
  });
}

export function buildFigure(look) {
  const P = { ...BODY, ...(look.ch ? bodyOf(look.ch) : look.body), hair: look.haar?.kleur };
  const rig = buildBody(P);
  for (const slot of ORDER) {
    const L = LAYERS[slot], sel = look[slot] ?? {};
    const item = L.items[sel.id] ?? Object.values(L.items)[0];
    const o = { kleur: sel.kleur ?? L.kleur, kleur2: sel.kleur2 ?? L.kleur2, trim: sel.trim ?? "#d9b44a", patroon: sel.patroon };
    if (slot === "baard") o.kleur = look.haar?.kleur ?? LAYERS.haar.kleur;
    if (slot === "haar" && rig.flags.helm) continue;   // onder een helm geen kapsel
    const voor = sel.schade > 0 ? new Set(meshes(rig.root)) : null;
    metStof(sel.stof, () => item.build(rig, rig.M, o));
    if (voor) beschadig(meshes(rig.root).filter((m) => !voor.has(m)), sel.schade);
    if (slot === "pantser" && rig.flags.belt) belt(rig, true, rig.flags.armourK ?? 1);   // riem altijd buitenop
  }
  return rig;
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
  metStof(sel.stof, () => item.build(rig, rig.M, o));
  if (slot === "pantser" && rig.flags.belt) belt(rig, true, rig.flags.armourK ?? 1);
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
  const o = {}; for (const k of Object.keys(a)) o[k] = m(a[k], b[k]); return o;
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
// Zet een pose-object (zie POSES) op het model; dy tilt het hele figuur op (lopen, springen).
export function applyPose(rig, p, dy = 0) {
  rig.root.rotation.order = "YXZ";
  rig.torso.rotation.x = p.lean * D;
  for (const [k, side] of [["R", 1], ["L", -1]]) {
    const [f, s, e, wr] = p[k];
    rig[k].sh.rotation.set(f * D, 0, side * s * D);
    rig[k].el.rotation.set(e * D, 0, 0);
    rig[k].hand.rotation.set(wr * D, 0, 0);
  }
  for (const k of ["Rl", "Ll"]) { rig[k].hip.rotation.x = p[k][0] * D; rig[k].knee.rotation.x = p[k][1] * D; }
  rig.head.rotation.x = -p.lean * 0.5 * D;
  rig.root.position.y = 0.035 + dy;
  rig.root.updateMatrixWorld(true);
  aim(rig.weapon, new THREE.Euler(p.w * D, 0, 0), rig.root);
  aim(rig.shield, new THREE.Euler(0, -p.s * D, 0), rig.root);
}

// ------------------------------------------------------------------ pixel-renderer

export function makeRenderer(px = 200, pw = px, H = 2.5, cy = 1.08) {
  const glCanvas = document.createElement("canvas"); glCanvas.width = pw; glCanvas.height = px;
  const renderer = new THREE.WebGLRenderer({ canvas: glCanvas, antialias: false, alpha: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1); renderer.setSize(pw, px, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene();
  scene.add(new THREE.AmbientLight("#ffffff", 1.1));
  const sun = new THREE.DirectionalLight("#fff4e0", 2.2); sun.position.set(2, 4, 3); scene.add(sun);
  const HW = (H * pw) / px, cam = new THREE.OrthographicCamera(-HW / 2, HW / 2, H / 2, -H / 2, 0.1, 20);
  cam.position.set(0, cy + 0.77, 5); cam.lookAt(0, cy, 0);
  return {
    draw(model, out, yaw = 0, flash = 0) {
      model.rotation.y = yaw * D;
      scene.add(model);
      renderer.setClearColor(0x000000, 0); renderer.clear();
      renderer.render(scene, cam);
      scene.remove(model);
      if (out.width !== pw || out.height !== px) { out.width = pw; out.height = px; }
      const ctx = out.getContext("2d", { willReadFrequently: true });
      ctx.clearRect(0, 0, pw, px); ctx.drawImage(glCanvas, 0, 0);
      outline(ctx, pw, px);
      if (flash > 0) { ctx.globalCompositeOperation = "source-atop"; ctx.fillStyle = `rgba(255,255,255,${flash})`; ctx.fillRect(0, 0, pw, px); ctx.globalCompositeOperation = "source-over"; }
    },
  };
}
function outline(ctx, S, T) {
  const img = ctx.getImageData(0, 0, S, T), d = img.data, out = new Uint8ClampedArray(d);
  const op = (x, y) => x >= 0 && y >= 0 && x < S && y < T && d[(y * S + x) * 4 + 3] > 120;
  for (let y = 0; y < T; y++) for (let x = 0; x < S; x++) {
    const i = (y * S + x) * 4;
    if (op(x, y)) { out[i + 3] = 255; continue; }
    out[i + 3] = 0;
    if (op(x - 1, y) || op(x + 1, y) || op(x, y - 1) || op(x, y + 1)) { out[i] = 0x2b; out[i + 1] = 0x1b; out[i + 2] = 0x17; out[i + 3] = 255; }
  }
  img.data.set(out); ctx.putImageData(img, 0, 0);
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
export const BOUW = { THREE, mat, box, cyl, ball, cone, joint, add, D };
