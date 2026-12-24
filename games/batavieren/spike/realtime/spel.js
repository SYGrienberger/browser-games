// SPIKE, geen onderdeel van het spel: hetzelfde gevecht als vechten3d, maar realtime. Regels: regels.js, bediening: invoer.js.
import * as THREE from "three";
import { zetPose, zetVal } from "../../src/spel/modellen.js";
import { POSES, blendPose, walkPose } from "../../src/spel/figuur.js";
import { aanvalVan, houdingOp } from "../../src/spel/aanvallen.js";
import { maakBeeld } from "../rondkijken/beeld.js";
import { DECORS, teken } from "../rondkijken/decor.js";
import { maakVechters } from "../vechten3d/vechters.js";
import { maakInvoer } from "./invoer.js";
import * as R from "./regels.js";
import zwaai from "../../public/audio/zwaai.mp3?inline";
import inslag from "../../public/audio/inslag.mp3?inline";
import blok from "../../public/audio/blok.mp3?inline";

const $ = (id) => document.getElementById(id), D = Math.PI / 180, STAP = 1 / 60, rustig = matchMedia("(prefers-reduced-motion: reduce)").matches;
const beeld = maakBeeld($("beeld")), scene = new THREE.Scene(); scene.add(DECORS.arena.maak(beeld));
const F = maakVechters(beeld, scene), invoer = maakInvoer($("beeld"), $("stok"), $("knoppen"));
// Elk geluid één keer inladen; decodeAudioData speelt zonder vertraging, ook op een telefoon.
let ac = null; const klank = {};
const laadGeluid = () => { if (ac) return ac.resume(); ac = new AudioContext(); for (const [k, u] of Object.entries({ zwaai, inslag, blok })) { const b = atob(u.slice(u.indexOf(",") + 1)); ac.decodeAudioData(Uint8Array.from(b, (c) => c.charCodeAt(0)).buffer).then((g) => { klank[k] = g; }, () => {}); } };
const speel = (k, vol = 0.6) => { if (!klank[k]) return; const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = klank[k]; g.gain.value = vol; s.connect(g).connect(ac.destination); s.start(); };

// ---- de rode plek waar zijn klap terechtkomt: een lichte rand, en een vulling die groeit tot hij slaat
const rood = beeld.verf("#ffffff", { plat: true, maal: [10, 10], map: teken(8, 8, (c) => { c.fillStyle = "#d8242c"; for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) if ((x + y) % 2) c.fillRect(x, y, 1, 1); }) }), vol = beeld.effen("#d8242c", true);
const WAAIER = Object.fromEntries(["zwaai", "uithaal", "rondom"].map((id) => {
  const K = R.KLAP[id], g = new THREE.Group(), b = K.boog * D, maak = (m, geo, y) => { const o = new THREE.Mesh(geo, m); o.rotation.x = -Math.PI / 2; o.position.y = y; g.add(o); return o; };
  const vulling = maak(vol, new THREE.CircleGeometry(1, 32, -Math.PI / 2 - b, b * 2), 0.025); maak(rood, new THREE.CircleGeometry(K.reik, 32, -Math.PI / 2 - b, b * 2), 0.02); maak(vol, new THREE.RingGeometry(K.reik - 0.06, K.reik, 32, 1, -Math.PI / 2 - b, b * 2), 0.03);
  g.visible = false; scene.add(g); return [id, { g, vulling }];
}));
// ---- houdingen. De klappen uit het spel worden opgerekt tot de tijden van regels.js.
const A = { snel: aanvalVan({ cat: "zwaard", soort: "snel", schild: true }), zwaar: aanvalVan({ cat: "zwaard", soort: "zwaar", schild: true }), zwaai: aanvalVan({ cat: "knots", soort: "normaal", schild: true }), uithaal: aanvalVan({ cat: "knots", soort: "zwaar", schild: true }), rondom: aanvalVan({ cat: "knots", soort: "normaal", schild: true }) };
function houding(s, f, t) {
  if (s.doet) { const K = R.KLAP[s.doet.soort], a = A[s.doet.soort], x = s.doet.t; return houdingOp(a, x < K.raak ? (x / K.raak) * a.raak : a.raak + ((x - K.raak) / (K.duur - K.raak)) * (a.duur - a.raak), POSES.staan); }
  if (s.wankel > 0) return s.id === "hij" ? POSES.uitpuffen : POSES.raak;
  const basis = s.blokt || s.id === "hij" ? POSES.verdedig : s.adem < 12 ? POSES.uitpuffen : POSES.staan;
  if (s.loopt > 0.1) { f.pas = (f.pas ?? 0) + s.loopt * 0.075; return walkPose(basis, f.pas); }
  return { ...basis, lean: basis.lean + Math.sin(t * 2.3) };
}
const fx = (id, tekst, kleur) => { const p = F[id].plek.position, [x, y] = beeld.opScherm(p.x, 2, p.z), e = document.createElement("span"); e.className = "fx"; e.textContent = tekst; e.style.cssText = `left:${Math.min(innerWidth - 60, Math.max(60, x))}px;top:${Math.max(110, y)}px;color:${kleur}`; document.body.append(e); setTimeout(() => e.remove(), 900); };

let g = R.nieuw(), loopt = false, stil = 0, schok = 0, val = 0, cam = null, camHoek = 0;
const GEBEURT = {
  begint: (e) => { if (e.wie === "jij") invoer.gebruikt(e.soort); setTimeout(() => speel("zwaai", 0.35), (R.KLAP[e.soort].raak - 0.12) * 1000); },
  duikt: () => invoer.gebruikt("duik"), ontweken: () => fx("jij", "ONTWEKEN!", "#9ff0a0"), wankelt: () => setTimeout(() => fx("hij", "WANKELT!", "#ffe58a"), 380), schildweg: () => setTimeout(() => fx("jij", "SCHILD OPZIJ!", "#ff8a6a"), 380),
  raak(e) {
    const jij = e.wie === "jij", d = jij ? "hij" : "jij"; speel(e.dekt ? "blok" : "inslag", e.zwaar ? 0.9 : 0.6); fx(d, e.dekt ? `GEBLOKT -${e.schade}` : { voor: "", zij: "ZIJ ", rug: "RUG " }[jij ? e.kant : "voor"] + `-${e.schade}`, e.dekt ? "#9fd0ff" : !jij ? "#ff8a6a" : e.kant === "voor" ? "#fff" : "#ffe58a");
    if (!rustig) { stil = e.zwaar ? 0.09 : 0.04; schok = e.zwaar ? 0.16 : 0.06; } if (!jij && !e.dekt) { $("rood").classList.add("aan"); setTimeout(() => $("rood").classList.remove("aan"), 60); }
  },
  neer: () => { loopt = false; val = 0.001; setTimeout(einde, 1300); }, mis() {},
};
function einde() { const w = g.klaar === "jij"; $("titel").textContent = w ? "Gewonnen!" : "Verslagen"; $("tekst").textContent = w ? `Ursus ligt in het zand, na ${Math.round(g.t)} seconden.` : `Je hield het ${Math.round(g.t)} seconden vol. Ursus had nog ${g.hij.hp} leven.`; $("start").textContent = "Nog een keer"; $("blad").hidden = false; invoer.los(); }
$("start").onclick = () => { laadGeluid(); g = R.nieuw(); invoer.los(); for (const f of Object.values(F)) { zetVal(f.rig, 0); f.pose = POSES.staan; } val = 0; camHoek = 0; cam = null; loopt = true; $("blad").hidden = true; $("start").blur(); };

let vorige = 0, over = 0, tel = 0, telT = 0;
requestAnimationFrame(function tik(nu) {
  const t = nu / 1000, dt = Math.min(0.1, t - vorige); vorige = t; tel++; if (t - telT > 1) { if (loopt) $("fps").textContent = `${Math.round(tel / (t - telT))} beelden per seconde`; tel = 0; telT = t; }
  if ((stil -= dt) <= 0 && loopt) for (over += dt; over >= STAP && loopt; over -= STAP) {
    const i = invoer.lees(STAP); if ($("mee").checked) i.draai = Math.min(4, Math.max(-4, R.scheef(g.jij.hoek, R.hoekNaar(g.jij, g.hij))));
    for (const e of R.stap(g, STAP, i)) GEBEURT[e.type]?.(e);
  }
  const zacht = 1 - Math.exp(-dt * 22);
  for (const id of ["jij", "hij"]) {
    const s = g[id], f = F[id]; f.pose = blendPose(f.pose, houding(s, f, t), s.doet ? 1 - Math.exp(-dt * 40) : zacht); f.plek.position.set(s.x, 0, s.z);
    // "rondom" draait hem ook echt rond; wie duikt helt voorover
    const r = s.doet?.soort === "rondom" ? Math.min(1, Math.max(0, (s.doet.t - 0.5) / 0.35)) * 360 : 0; f.plek.rotation.y = (s.hoek + r) * D; if (val && g.klaar !== id) { val = Math.min(1, val + dt * 1.6); zetVal(f.rig, val * val); }
    zetPose(f.rig, s.duik ? { ...f.pose, lean: 38 } : f.pose, 0);
  }
  for (const id in WAAIER) { const w = WAAIER[id], a = g.hij.doet, K = R.KLAP[id]; w.g.visible = a?.soort === id && !a.raak && !g.klaar; if (w.g.visible) { w.g.position.set(g.hij.x, 0, g.hij.z); w.g.rotation.y = g.hij.hoek * D; w.vulling.scale.setScalar(K.reik * Math.max(0.02, a.t / K.raak)); } }
  camera(dt); balken();
  requestAnimationFrame(tik);
});
function camera(dt) {
  const { jij } = g, staand = innerHeight > innerWidth, laag = innerHeight <= 480; camHoek += (jij.hoek - camHoek) * (1 - Math.exp(-dt * 14));
  const h = camHoek * D, s = Math.sin(h), c = Math.cos(h), ver = 4.6, hoog = 32 * D, opzij = staand ? 1.35 : 1.7, doel = [jij.x + s * 1.3, 1, jij.z + c * 1.3]; const k = 1 - Math.exp(-dt * 12); cam = cam ? cam.map((v, i) => v + (doel[i] - v) * k) : doel;
  let x = cam[0] - s * Math.cos(hoog) * ver - c * opzij, z = cam[2] - c * Math.cos(hoog) * ver + s * opzij; const r = Math.hypot(x, z), y = 1 + Math.sin(hoog) * ver + Math.max(0, r - 8.5) * 0.7; if (r > 8.5) { x *= 8.5 / r; z *= 8.5 / r; }
  schok = Math.max(0, schok - dt * 0.6); const q = () => (Math.random() - 0.5) * schok;
  beeld.tekenVanaf(scene, [x + q(), y + q(), z + q()], cam, staand ? 66 : 54, staand || laag ? 2.4 : 2.6, staand ? 110 : 0);
}
function balken() {
  for (const id of ["jij", "hij"]) { const s = g[id]; $(`hp${id}`).textContent = s.hp; $(`b${id}`).style.width = `${(s.hp / s.max) * 100}%`; }
  $("adem").style.width = `${g.jij.adem}%`; $("ademvak").classList.toggle("op", g.jij.adem < R.KLAP.snel.adem);
  // staat hij buiten beeld, dan zegt een pijl welke kant je op moet draaien
  const m = R.scheef(g.jij.hoek, R.hoekNaar(g.jij, g.hij)), weg = loopt && Math.abs(m) > 48; $("waar").hidden = !weg; if (weg) { $("waar").className = m > 0 ? "links" : "rechts"; $("waar").textContent = m > 0 ? "◀ Ursus" : "Ursus ▶"; }
}
if (location.hash === "#proef") window.proef = { g: () => g, R, zet: (f) => f(g) };
