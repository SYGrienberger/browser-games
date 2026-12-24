// SPIKE, geen onderdeel van het spel: een gevecht om de beurt waarin je ook opzij stapt en zelf moet draaien.
// De regels staan in regels.js; hier staan het beeld, de camera achter je schouder en de knoppen.
import * as THREE from "three";
import { bouwModel, zetPose, zetVal } from "../../src/spel/modellen.js";
import { POSES, blendPose, walkPose } from "../../src/spel/figuur.js";
import { aanvalVan, houdingOp } from "../../src/spel/aanvallen.js";
import { PERSONEN } from "../../src/data/logboek/mensen.js";
import { maakBeeld } from "../rondkijken/beeld.js";
import { DECORS, teken } from "../rondkijken/decor.js";
import * as R from "./regels.js";
import zwaai from "../../public/audio/zwaai.mp3?inline";
import inslag from "../../public/audio/inslag.mp3?inline";
import blok from "../../public/audio/blok.mp3?inline";

const $ = (id) => document.getElementById(id), VAK = 1.3, D = Math.PI / 180;
const beeld = maakBeeld($("beeld")), scene = new THREE.Scene(); scene.add(DECORS.arena.maak(beeld));
const speel = (bron, vol = 0.6) => { const a = new Audio(bron); a.volume = vol; a.play().catch(() => {}); };

// ---- de vloer: dunne lijnen per vak, en gekleurde vakken voor je bereik en zijn uithaal
const tegel = (kleur, f) => beeld.verf("#ffffff", { plat: true, map: teken(32, 32, (c) => { c.fillStyle = kleur; f(c); }) });
const rand = (b) => (c) => { c.fillRect(1, 1, 30, b); c.fillRect(1, 31 - b, 30, b); c.fillRect(1, 1, b, 30); c.fillRect(31 - b, 1, b, 30); };
const ruit = (c) => { rand(2)(c); for (let y = 2; y < 30; y++) for (let x = 2; x < 30; x++) if ((x + y) % 2) c.fillRect(x, y, 1, 1); };
const V_ = new THREE.PlaneGeometry(VAK, VAK), vlak = (m, h) => { const o = new THREE.Mesh(V_, m); o.rotation.x = -Math.PI / 2; o.position.y = h; scene.add(o); return o; };
const lijnen = tegel("#c08f48", rand(1)); for (let x = -4; x <= 4; x++) for (let z = -4; z <= 4; z++) if (R.opVloer(x, z)) vlak(lijnen, 0.01).position.set(x * VAK, 0.01, z * VAK);
const rood = Array.from({ length: 9 }, () => vlak(tegel("#d8242c", ruit), 0.03)), geel = Array.from({ length: 3 }, () => vlak(tegel("#ffe58a", rand(2)), 0.02));
const zet = (rij, vakken) => rij.forEach((o, i) => { const v = vakken[i]; o.visible = !!v && R.opVloer(...v); if (v) { o.position.x = v[0] * VAK; o.position.z = v[1] * VAK; } });

// ---- de vechters. Een pijl op de grond laat zien waar iemand heen kijkt.
function vechter(look, kleur) {
  const rig = bouwModel(look), plek = new THREE.Group(); plek.add(rig.root); scene.add(plek);
  const schaduw = new THREE.Mesh(new THREE.CircleGeometry(0.42, 14), beeld.effen("#5a3f24", true)); schaduw.rotation.x = -Math.PI / 2; schaduw.position.y = 0.04; plek.add(schaduw);
  const pijl = new THREE.Mesh(new THREE.CircleGeometry(0.27, 3), beeld.effen(kleur, true)); pijl.rotation.set(-Math.PI / 2, 0, -Math.PI / 2); pijl.position.set(0, 0.05, 0.6); plek.add(pijl);
  return { rig, plek, look, pose: POSES.staan, draai: 0, stap: 0 };
}
const lookVan = (T, extra = {}) => ({ ...T.uitrusting, ch: T.ch, haar: T.haar, baard: T.baard, ...extra });
const F = { jij: vechter(lookVan(PERSONEN.brinno, { wapen: { id: "spatha" }, mantel: { id: "geen" } }), "#7fdc6a"), hij: vechter(lookVan(PERSONEN.ursus), "#ff6a5a") };
let g, bezig = false, camHoek = 0, kijkHoek = 0, kijkHoog = 0;

const slaap = (ms) => new Promise((r) => setTimeout(r, ms));
const tween = (ms, f) => new Promise((r) => { const t0 = performance.now(); const stap = (n) => { const t = Math.min(1, Math.max(0, (n - t0) / ms)); f(t); if (t < 1) requestAnimationFrame(stap); else r(); }; requestAnimationFrame(stap); });
const rust = (id) => { const s = g.s[id]; return s.uithaal ? { ...POSES.klap, lean: -10 } : s.open ? POSES.uitpuffen : s.schild ? POSES.verdedig : POSES.staan; };
const naarPose = (f, p, ms) => { const van = f.pose; return tween(ms, (t) => { f.pose = blendPose(van, p, t); }); };
const fx = (id, tekst, kleur) => { const p = F[id].plek.position, [x, y] = beeld.opScherm(p.x, 2.1, p.z), e = document.createElement("span"); e.className = "fx"; e.textContent = tekst; e.style.cssText = `left:${Math.min(innerWidth - 70, Math.max(70, x))}px;top:${Math.max(110, y)}px;color:${kleur}`; document.body.append(e); setTimeout(() => e.remove(), 1100); };

// ---- wat er gebeurde, na elkaar in beeld
const TOON = {
  async stap(e) { const f = F[e.wie], x0 = f.plek.position.x, z0 = f.plek.position.z; await tween(260, (t) => { f.plek.position.x = x0 + (e.x * VAK - x0) * t; f.plek.position.z = z0 + (e.z * VAK - z0) * t; f.pose = walkPose(rust(e.wie), t * Math.PI * 2); }); f.pose = rust(e.wie); },
  async draai(e) { const f = F[e.wie], van = f.draai, naar = van + e.om * 90; await tween(240, (t) => { f.draai = van + (naar - van) * t; f.pose = walkPose(rust(e.wie), t * Math.PI * 2); }); f.pose = rust(e.wie); },
  async schild(e) { fx(e.wie, "SCHILD", "#9fd0ff"); await naarPose(F[e.wie], POSES.verdedig, 160); },
  async uithaal(e) { fx(e.wie, "HAALT UIT!", "#ff8a6a"); await naarPose(F[e.wie], rust(e.wie), 420); await slaap(250); },
  async beurt(e) { await naarPose(F[e.wie], rust(e.wie), 120); },
  async misser(e) {
    const f = F[e.wie], A = aanvalVan({ cat: "knots", soort: "zwaar", schild: true }); speel(zwaai);
    await tween(A.raak * 1000, (t) => { f.pose = houdingOp(A, t * A.raak, POSES.klap); }); fx(e.wie, "MIS! UIT BALANS", "#ffe58a"); await slaap(260); await naarPose(f, POSES.uitpuffen, 260);
  },
  async klap(e) {
    const doel = e.wie === "jij" ? "hij" : "jij", f = F[e.wie], d = F[doel], A = aanvalVan({ cat: e.wie === "jij" ? "zwaard" : "knots", soort: e.soort, schild: true }), van = f.pose;
    // draai de laatste graden naar hem toe (hij kan schuin voor je staan) en stap in tot je hem raakt
    const dx = d.plek.position.x - f.plek.position.x, dz = d.plek.position.z - f.plek.position.z, ver = Math.hypot(dx, dz), d0 = f.draai, scheef = ((Math.atan2(dx, dz) / D - d0 + 540) % 360) - 180, x0 = f.plek.position.x, z0 = f.plek.position.z, in_ = Math.max(0, ver - 1.05);
    const op = (t) => { f.pose = houdingOp(A, t, van); const k = Math.max(0, f.pose.stap ?? 0), w = Math.min(1, t / (A.raak * 0.6)); f.draai = d0 + scheef * w; f.plek.position.x = x0 + (dx / ver) * in_ * k; f.plek.position.z = z0 + (dz / ver) * in_ * k; };
    setTimeout(() => speel(zwaai, 0.4), A.raak * 600); await tween(A.raak * 1000, (t) => op(t * A.raak));
    speel(e.dekt ? blok : inslag); fx(doel, `-${e.schade}`, e.wie === "jij" ? "#fff" : "#ff8a6a"); if (e.kant !== "voor") setTimeout(() => fx(doel, e.kant === "rug" ? "IN DE RUG!" : "IN DE ZIJ!", "#ffe58a"), 420); else if (e.dekt) setTimeout(() => fx(doel, "GEBLOKT", "#9fd0ff"), 420);
    leven(); const p = d.pose, na = tween(300, (t) => { d.pose = blendPose(p, POSES.raak, Math.sin(Math.min(1, t * 1.6) * Math.PI / 2)); });
    await tween((A.duur - A.raak) * 1000, (t) => op(A.raak + t * (A.duur - A.raak))); await na;
    const eind = f.pose, x1 = f.plek.position.x, z1 = f.plek.position.z, d1 = f.draai, dp = d.pose;
    await tween(240, (t) => { f.pose = blendPose(eind, rust(e.wie), t); f.plek.position.x = x1 + (x0 - x1) * t; f.plek.position.z = z1 + (z0 - z1) * t; f.draai = d1 + (d0 - d1) * t; if (e.hp) d.pose = blendPose(dp, rust(doel), t); });
  },
  async neer(e) { await tween(620, (t) => { zetVal(F[e.wie].rig, t * t); }); await slaap(500); },
};

// ---- de beurten
async function speelAf(ev) { for (const e of ev) { vloer(); await TOON[e.type](e); } leven(); vloer(); }
async function doe(wat) {
  if (bezig || g.wie !== "jij" || !R.kan(g, wat)) return;
  bezig = true; kijkHoek = kijkHoog = 0; knoppen(); await speelAf(R.doe(g, wat));
  while (!g.klaar && g.wie === "hij") { await slaap(200); await speelAf(R.doe(g, R.brein(g))); }
  bezig = false; knoppen(); if (g.klaar) einde();
}
function zegt() {
  const { jij, hij } = g.s;
  if (g.wie === "hij") return "Ursus is aan de beurt.";
  if (hij.uithaal) return hij.uithaal.some(([x, z]) => x === jij.x && z === jij.z) ? "Hij haalt uit! Stap opzij, weg van de rode vakken." : "Je staat veilig. Sla hem in de zij of de rug.";
  if (hij.open) return "Hij is uit balans. Nu!";
  if (R.raakbaar(jij, hij)) return R.kantVan(hij, jij) === "voor" ? "Zijn schild houdt van voren de helft tegen. Loop om hem heen." : "Je staat goed. Sla!";
  const p = R.vanuit(jij, hij); return Math.abs(p.voor) <= 1 && Math.abs(p.links) <= 1 ? "Hij staat naast je. Draai naar hem toe om te slaan." : "Ga naar hem toe. Je raakt wat in de gele vakken staat.";
}
const LOPEN = [["draailinks", "↶", "Draai", "q"], ["vooruit", "↑", "Vooruit", "w"], ["draairechts", "↷", "Draai", "e"], ["links", "←", "Links", "a"], ["achteruit", "↓", "Terug", "s"], ["rechts", "→", "Rechts", "d"]];
const SLAAN = [["snel", "Snel", "1 pas", "1"], ["normaal", "Normaal", "2 passen", "2"], ["zwaar", "Zwaar", "4 passen", "3"], ["schild", "Schild op", "1 pas", "f"], ["klaar", "Beurt klaar", "", " "]], K = {};
const NAAM = { draailinks: "Draai naar links", draairechts: "Draai naar rechts", links: "Stap naar links", rechts: "Stap naar rechts", vooruit: "Stap vooruit", achteruit: "Stap achteruit" };
const knop = (ouder, [id, a, b, t]) => { const e = document.createElement("button"), s = document.createElement("small"); e.append(a, s); s.textContent = b; e.title = `${NAAM[id] ?? a} (toets ${t === " " ? "spatie" : t.toUpperCase()})`; if (NAAM[id]) e.ariaLabel = NAAM[id]; e.onclick = () => { doe(id); e.blur(); }; $(ouder).append(e); K[id] = e; };
LOPEN.forEach((k) => knop("lopen", k)); SLAAN.forEach((k) => knop("slaan", k)); K.klaar.classList.add("breed"); for (const k of ["snel", "normaal", "zwaar"]) K[k].classList.add("hoofd");
const TOETS = Object.fromEntries([...LOPEN, ...SLAAN].map(([id, , , t]) => [t, id])); Object.assign(TOETS, { arrowup: "vooruit", arrowdown: "achteruit", arrowleft: "links", arrowright: "rechts" });
addEventListener("keydown", (e) => { const w = TOETS[e.key.toLowerCase()]; if (w && !e.repeat && !e.ctrlKey && !e.metaKey && $("eind").hidden) { e.preventDefault(); doe(w); } });
function knoppen() { for (const id in K) K[id].disabled = bezig || g.wie !== "jij" || !R.kan(g, id); $("zeg").textContent = g.klaar ? "" : zegt(); const n = g.wie === "jij" ? g.passen : 0; $("passen").ariaLabel = `Nog ${n} passen`; $("passen").replaceChildren(...Array.from({ length: R.PASSEN }, (_, i) => Object.assign(document.createElement("i"), { className: i < n ? "aan" : "" }))); }
function leven() { for (const id of ["jij", "hij"]) { $(`hp${id}`).textContent = g.s[id].hp; $(`b${id}`).style.width = `${(g.s[id].hp / g.s[id].max) * 100}%`; } }
function vloer() { zet(rood, g.s.hij.uithaal ?? []); zet(geel, g.wie === "jij" && !g.klaar ? R.vakkenVoor(g.s.jij) : []); }
function einde() { const w = g.klaar === "jij"; $("etitel").textContent = w ? "Gewonnen!" : "Verslagen"; $("etekst").textContent = w ? `Ursus ligt in het zand, na ${g.ronde} beurten.` : "Tip: haalt hij uit, stap dan opzij en naar voren. Draai naar hem toe en sla in zijn zij."; $("eind").hidden = false; $("opnieuw").focus(); }
function begin() { g = R.nieuw(); for (const id of ["jij", "hij"]) { const f = F[id], s = g.s[id]; zetVal(f.rig, 0); f.plek.position.set(s.x * VAK, 0, s.z * VAK); f.draai = s.kijkt * 90; f.pose = rust(id); } $("eind").hidden = true; camHoek = 0; bezig = false; leven(); vloer(); knoppen(); }
$("opnieuw").onclick = begin;

// ---- de camera: achter je schouder. Slepen is even rondkijken; bij je volgende stap kijk je weer vooruit.
const c = $("beeld"); let sleep = null;
c.addEventListener("pointerdown", (e) => { c.setPointerCapture(e.pointerId); sleep = [e.clientX, e.clientY]; });
c.addEventListener("pointermove", (e) => { if (!sleep) return; kijkHoek -= (e.clientX - sleep[0]) * 0.4; kijkHoog = Math.min(35, Math.max(-14, kijkHoog + (e.clientY - sleep[1]) * 0.2)); sleep = [e.clientX, e.clientY]; });
for (const t of ["pointerup", "pointercancel"]) c.addEventListener(t, () => { sleep = null; });
let zacht = null, vorige = 0;
begin();
requestAnimationFrame(function tik(nu) {
  const t = nu / 1000, k = 1 - Math.exp(-Math.min(0.1, t - vorige) * 6); vorige = t;
  for (const id of ["jij", "hij"]) { const f = F[id]; f.plek.rotation.y = f.draai * D; const p = { ...f.pose, lean: f.pose.lean + Math.sin(t * 2.3 + (id === "hij")) }; zetPose(f.rig, p, 0); }
  // naar het midden tussen jullie, zodat hij in beeld blijft; staand telt de hoogte zonder knoppen
  const a = F.jij.plek.position, b = F.hij.plek.position, laag = innerHeight <= 480, bord = laag ? 0 : document.querySelector(".bord").offsetHeight + 10;
  camHoek += (F.jij.draai + kijkHoek - camHoek) * k;
  const h = camHoek * D, hoog = (33 + kijkHoog) * D, los = Math.max(0, Math.hypot(a.x - b.x, a.z - b.z) - 1.9), opzij = Math.max(0.9, 2.6 - los * 0.5), breed = innerWidth / (innerHeight - bord), ver = 5.4 + los * 0.55, mx = a.x + (b.x - a.x) * 0.5, mz = a.z + (b.z - a.z) * 0.5;
  const doel = [mx, 0.9, mz]; zacht = zacht ? zacht.map((v, i) => v + (doel[i] - v) * k) : doel;
  // iets rechts van je, anders sta je zelf in de weg; en nooit door de muur
  let x = zacht[0] - Math.sin(h) * Math.cos(hoog) * ver - Math.cos(h) * opzij, z = zacht[2] - Math.cos(h) * Math.cos(hoog) * ver + Math.sin(h) * opzij; const r = Math.hypot(x, z), y = 0.9 + Math.sin(hoog) * ver + Math.max(0, r - 8.4) * 0.6; if (r > 8.4) { x *= 8.4 / r; z *= 8.4 / r; }
  beeld.tekenVanaf(scene, [x, y, z], zacht, Math.min(75, 48 * Math.max(1, (innerHeight / (innerHeight - bord)) * 0.88, 0.85 / breed) * (1 + los * 0.06)), 2.2, laag ? -40 : bord - 60, laag ? document.querySelector(".bord").offsetWidth : 0);
  requestAnimationFrame(tik);
});
if (location.hash === "#proef") window.proef = { stand: () => g, doe, bezig: () => bezig, R };
