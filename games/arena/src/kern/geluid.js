// Geluid: ingesproken verhaalregels, geluidseffecten en sfeergeluid (bos of arena).
// Alles via Web Audio. Het geluid start pas na een tik of toets (regels van de browser).
// Aan/uit staat in instellingen.js: "geluid" is alles, "stemmen" alleen de ingesproken regels.
import STEMMEN from "../data/stemmen.json";
import { instelling, zet as zetInstelling, opWijziging } from "./instellingen.js";

const STEM = new Set(STEMMEN);
let ctx = null;
const uit = () => !instelling("geluid");
let meester, sfeerBus, effectBus, stemBus;
const buffers = {};
let stemNu = null, sfeerNu = null, sfeerNaam = null;

// Zelfde sleutel als in het opnamescript: een korte hash van de tekst.
export const tekstSleutel = (s) => { let x = 5381; for (const c of s) x = ((x * 33) ^ c.codePointAt(0)) >>> 0; return x.toString(36); };

function maakCtx() {
  if (ctx) return ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  meester = ctx.createGain(); meester.gain.value = uit() ? 0 : 1; meester.connect(ctx.destination);
  sfeerBus = ctx.createGain(); sfeerBus.gain.value = 0.35; sfeerBus.connect(meester);
  effectBus = ctx.createGain(); effectBus.gain.value = 0.8; effectBus.connect(meester);
  stemBus = ctx.createGain(); stemBus.gain.value = 1; stemBus.connect(meester);
  return ctx;
}
// eerste tik of toets: audio aanzetten (en het sfeergeluid starten dat al gevraagd was)
const ontgrendel = () => {
  if (!maakCtx()) return;
  if (ctx.state === "suspended") ctx.resume();
  if (sfeerNaam && !sfeerNu) sfeer(sfeerNaam);
};
addEventListener("pointerdown", ontgrendel, { capture: true });
addEventListener("keydown", ontgrendel, { capture: true });

function laad(pad) {
  if (!maakCtx()) return Promise.resolve(null);
  return (buffers[pad] ??= fetch(pad).then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(r.status)))
    .then((b) => new Promise((ok, nee) => ctx.decodeAudioData(b, ok, nee))).catch(() => null));
}
const klaar = () => ctx && ctx.state === "running" && !uit();

// Geluidseffect: speel("vuist", { vol: 0.8, toon: 1.1 }).
export async function speel(naam, { vol = 1, toon = 1, wacht = false } = {}) {
  if (!klaar()) return;
  const buf = await laad(`/audio/${naam}.mp3`);
  if (!buf || !klaar()) return;
  const bron = ctx.createBufferSource(), g = ctx.createGain();
  bron.buffer = buf; bron.playbackRate.value = toon * (0.96 + Math.random() * 0.08); g.gain.value = vol;
  bron.connect(g).connect(effectBus); bron.start();
  if (wacht) await new Promise((r) => (bron.onended = r));
}

// Een verhaalregel uitspreken. Geeft een belofte die klaar is als de stem uitgesproken is
// (of meteen, als er geen opname is of het geluid uit staat).
export async function zeg(tekst) {
  stil();
  const k = tekstSleutel(tekst);
  if (!STEM.has(k) || !klaar() || !instelling("stemmen")) return false;
  const buf = await laad(`/audio/stem/${k}.mp3`);
  if (!buf || !klaar()) return false;
  const bron = ctx.createBufferSource();
  bron.buffer = buf; bron.connect(stemBus);
  // het sfeergeluid even zachter zolang de verteller praat
  sfeerBus.gain.setTargetAtTime(0.15, ctx.currentTime, 0.2);
  const eind = new Promise((r) => (bron.onended = () => { if (stemNu === bron) { stemNu = null; sfeerBus.gain.setTargetAtTime(0.35, ctx.currentTime, 0.4); } r(true); }));
  stemNu = bron; bron.start();
  return eind;
}
export const praat = () => !!stemNu;
export function stil() { if (stemNu) { const b = stemNu; stemNu = null; try { b.stop(); } catch {} sfeerBus?.gain.setTargetAtTime(0.35, ctx.currentTime, 0.4); } }

// Doorlopend sfeergeluid: sfeer("bos"), sfeer("arena") of sfeer(null).
export async function sfeer(naam) {
  if (naam === sfeerNaam && sfeerNu) return;
  sfeerNaam = naam;
  if (sfeerNu) { const { bron, g } = sfeerNu; sfeerNu = null; g.gain.setTargetAtTime(0, ctx.currentTime, 0.4); setTimeout(() => { try { bron.stop(); } catch {} }, 2000); }
  if (!naam || !ctx || ctx.state !== "running") return;
  const buf = await laad(`/audio/${naam}.mp3`);
  if (!buf || sfeerNaam !== naam || sfeerNu) return;
  const bron = ctx.createBufferSource(), g = ctx.createGain();
  bron.buffer = buf; bron.loop = true; bron.loopStart = 1; bron.loopEnd = buf.duration - 1;
  g.gain.value = 0; g.gain.setTargetAtTime(1, ctx.currentTime, 0.6);
  bron.connect(g).connect(sfeerBus); bron.start(0, 1);
  sfeerNu = { bron, g };
}

// aan/uit vanuit het Meer-scherm of de knop: meteen dempen of weer aanzetten
opWijziging((k, v) => {
  if (k === "geluid") { ontgrendel(); if (meester) meester.gain.setTargetAtTime(v ? 1 : 0, ctx.currentTime, 0.05); if (!v) stil(); }
  if (k === "stemmen" && !v) stil();
});

// Een klein knopje bovenin beeld om het geluid snel aan en uit te zetten.
export function geluidKnop() {
  const b = document.createElement("button");
  b.className = "geluidknop";
  const toon = () => { b.textContent = uit() ? "🔇" : "🔊"; b.title = uit() ? "Geluid aan" : "Geluid uit"; };
  b.onclick = (e) => { e.stopPropagation(); zetInstelling("geluid", uit()); toon(); };
  toon();
  return b;
}

// vooraf laden wat een gevecht nodig heeft, zodat de eerste klap niet stil is
export const vooraf = (namen) => { if (maakCtx()) for (const n of namen) laad(`/audio/${n}.mp3`); };

// een houten tikje bij elke knop
addEventListener("click", (e) => { const b = e.target.closest?.("button"); if (b && !b.disabled && !b.classList.contains("geluidknop")) speel("klik", { vol: 0.35 }); }, { capture: true });
