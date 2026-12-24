// SPIKE, geen onderdeel van het spel: kun je om een gevecht heen kijken? De vechters, wapens en slagen zijn die van het
// spel; de camera heeft perspectief en draait om het midden. Drie decors om te vergelijken (decor.js).
import * as THREE from "three";
import { bouwModel, zetPose } from "../../src/spel/modellen.js";
import { POSES, blendPose } from "../../src/spel/figuur.js";
import { aanvalVan, houdingOp } from "../../src/spel/aanvallen.js";
import { PERSONEN } from "../../src/data/logboek/mensen.js";
import { maakBeeld } from "./beeld.js";
import { DECORS } from "./decor.js";

const $ = (id) => document.getElementById(id), D = Math.PI / 180, rustig = matchMedia("(prefers-reduced-motion: reduce)").matches;
const beeld = maakBeeld($("beeld")), scene = new THREE.Scene();

// ---- de vechters: naar elkaar toe, op 1,7 meter
const vechter = (id, kant) => { const T = PERSONEN[id], rig = bouwModel({ ...T.uitrusting, ch: T.ch, haar: T.haar, baard: T.baard }), plek = new THREE.Group();
  plek.add(rig.root); rig.root.rotation.y = -kant * 90 * D; plek.position.x = kant * 0.85; scene.add(plek);
  const schaduw = new THREE.Mesh(new THREE.CircleGeometry(0.42, 14), beeld.effen("#5a3f24", true)); schaduw.rotation.x = -Math.PI / 2; schaduw.position.y = 0.012; plek.add(schaduw);
  return { rig, plek, kant, x0: plek.position.x, pose: POSES.staan, slag: null, geraakt: -9, T }; };
const V = [vechter("brinno", -1), vechter("ursus", 1)];
const SOORT = ["normaal", "snel", "zwaar"];
let beurt = 0, volgende = 1, vechten = true;
function speelVechters(t) {
  if (vechten && t > volgende) {
    const f = V[beurt % 2], W = f.T.uitrusting.wapen?.id, cat = { hasta: "speer", framea: "speer", speer: "speer", bijl: "bijl", francisca: "bijl", knots: "knots" }[W] ?? "zwaard";
    f.slag = { A: aanvalVan({ cat, wapen: W, soort: SOORT[beurt % 3], schild: (f.T.uitrusting.schild?.id ?? "geen") !== "geen" }), begin: t, raak: false };
    volgende = t + f.slag.A.duur + 1.1; beurt++;
  }
  for (const [i, f] of V.entries()) {
    const ander = V[1 - i]; let stap = 0;
    if (f.slag) {
      const s = t - f.slag.begin, A = f.slag.A; f.pose = houdingOp(A, s, POSES.staan); stap = f.pose.stap ?? 0;
      if (s >= A.raak && !f.slag.raak) { f.slag.raak = true; ander.geraakt = t; }
      if (s > A.duur) { const k = Math.min(1, (s - A.duur) / 0.3); f.pose = blendPose(f.pose, POSES.staan, k); stap *= 1 - k; if (k === 1) f.slag = null; }
    } else { const k = Math.max(0, 1 - (t - f.geraakt) / 0.45); f.pose = blendPose(POSES.staan, POSES.raak, k); stap = -0.5 * k; f.pose.lean += Math.sin(t * 2.4 + i) * 1.3; }
    f.plek.position.x = f.x0 - f.kant * stap * 0.38;
    zetPose(f.rig, f.pose, 0);
  }
}

// ---- de camera. Je kijkt nooit van onder de grond of recht van boven.
const BEGIN = { hoek: 0, hoog: 7, ver: 6.4 }, cam = { ...BEGIN };
const cap = (v, a, b) => Math.min(b, Math.max(a, v)), vingers = new Map(); let knijp = 0, draait = !rustig;
const c = $("beeld");
c.addEventListener("pointerdown", (e) => { c.setPointerCapture(e.pointerId); vingers.set(e.pointerId, [e.clientX, e.clientY]); zetDraait(false); });
c.addEventListener("pointermove", (e) => {
  const v = vingers.get(e.pointerId); if (!v) return;
  if (vingers.size === 1) { cam.hoek -= (e.clientX - v[0]) * 0.35; cam.hoog = cap(cam.hoog + (e.clientY - v[1]) * 0.2, 2, 55); }
  vingers.set(e.pointerId, [e.clientX, e.clientY]);
  if (vingers.size === 2) { const [a, b] = [...vingers.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (knijp) cam.ver = cap(cam.ver * knijp / d, 3.4, 9); knijp = d; }
});
for (const t of ["pointerup", "pointercancel"]) c.addEventListener(t, (e) => { vingers.delete(e.pointerId); knijp = 0; });
c.addEventListener("wheel", (e) => { e.preventDefault(); cam.ver = cap(cam.ver * (1 + Math.sign(e.deltaY) * 0.08), 3.4, 9); }, { passive: false });
addEventListener("keydown", (e) => { const s = { ArrowLeft: [-6, 0], ArrowRight: [6, 0], ArrowUp: [0, 4], ArrowDown: [0, -4] }[e.key]; if (s && e.target.tagName !== "BUTTON") { zetDraait(false); cam.hoek += s[0]; cam.hoog = cap(cam.hoog + s[1], 2, 55); } });

// ---- de knoppen
const decors = Object.fromEntries(Object.entries(DECORS).map(([id, d]) => { const g = d.maak(beeld); g.visible = false; scene.add(g); return [id, g]; }));
const knop = (ouder, tekst, f) => { const b = document.createElement("button"); b.textContent = tekst; b.onclick = () => f(b); $(ouder).append(b); return b; };
const kiesDecor = (id) => { for (const k in decors) { decors[k].visible = k === id; dk[k].ariaPressed = k === id; } $("uitleg").textContent = DECORS[id].uitleg; };
const dk = Object.fromEntries(Object.entries(DECORS).map(([id, d]) => [id, knop("decor", d.naam, () => kiesDecor(id))]));
const draaiKnop = knop("rest", "Draait vanzelf", () => zetDraait(!draait));
function zetDraait(v) { draait = v; draaiKnop.ariaPressed = v; } zetDraait(draait);
let grof = false; const pix = knop("rest", "Grovere pixels", () => { grof = !grof; pix.ariaPressed = grof; }); pix.ariaPressed = false;
knop("rest", "Vechten", (b) => { vechten = !vechten; b.ariaPressed = vechten; }).ariaPressed = true;
knop("rest", "Zoals nu in het spel", () => { zetDraait(false); Object.assign(cam, BEGIN); });
kiesDecor("arena");

const wens = /#(\w+)-(-?\d+)-(\d+)/.exec(location.hash);       // #arena-90-12: een vaste stand (voor plaatjes)
if (wens) { kiesDecor(wens[1]); zetDraait(false); cam.hoek = +wens[2]; cam.hoog = +wens[3]; }
let vorige = 0; const bord = document.querySelector(".bord");
requestAnimationFrame(function tik(nu) {
  const t = nu / 1000, dt = Math.min(0.05, t - vorige); vorige = t;
  if (draait) cam.hoek += dt * 14;
  speelVechters(t); beeld.teken(scene, cam, grof ? 3.4 : 2.2, bord.offsetHeight + 12);
  requestAnimationFrame(tik);
});
