// De grote aanvallen van een raidbaas, in de arena zelf (kern/baastoneel.js): de baas neemt afstand, pakt zijn doelwit en
// gaat weer terug, met iedereen eromheen. De schade komt daarna. En gif, brand en losgehakt worden.
import { wait, tween, tempo, ease } from "../../../kern/dom.js";
import { tril } from "../../../kern/instellingen.js";
import { naarPose, GROND } from "../../../kern/podium.js";
import { bijVertrek } from "../../../kern/schermen.js";
import { Baastoneel } from "../../../kern/baastoneel.js";
import { BRAND } from "../../../kern/ruimte/lens.js";
import { PX_PER_M } from "../../../spel/pixel.js";
import { VAARDIGHEDEN } from "../../../spel/vaardigheden.js";
import { auw } from "../effecten.js";
import { deuk } from "./toestand.js";
import { gered } from "./treffer.js";
import * as S from "../../../kern/geluid.js";

const GELUID = { moerwortel: 0.6, wadworm: 0.8, nidhogg: 0.7, magusanus: 0.9 };

export async function baasaanval(B, e) {
  const baas = VAARDIGHEDEN[e.id].baas, doel = e.doel ?? B.IK, R = B.ruimte, b = B.F[e.wie], h = B.F[doel], meter = (f) => ({ x: R.meter(f.x).x, z: f.z ?? 0 });
  if (!B.toneel) { B.toneel = new Baastoneel(baas, B.lookNu(doel)); bijVertrek(() => B.toneel?.weg()); }
  const T = B.toneel, x0 = b.x, z0 = b.z, hx = h.x, H = meter(h), van = meter(b), ver = Math.hypot(van.x - H.x, van.z - H.z) || 1, k = T.lengte / ver;
  T.kleed(B.lookNu(doel)); h.naar_z = h.z;
  // de baas zoekt de goede afstand voor zijn uithaal
  S.speel("grom", { vol: 1, toon: GELUID[baas] });
  const gaan = (x, z, ms) => { const x1 = b.x, z1 = b.z; return tween(ms, (t) => { b.x = x1 + (x - x1) * ease(t); b.z = b.naar_z = z1 + (z - z1) * ease(t); }); };
  await gaan(hx + (van.x - H.x) * k * PX_PER_M, H.z + (van.z - H.z) * k, 380);
  if (!B.actief()) return;
  T.zetNeer(H, meter(b)); T.begin(e.id, { held: { yaw: h.toon, pose: h.pose }, baas: { yaw: b.toon } }); R.los.add(T.wereld);
  // hun eigen figuren tekent het toneel zolang; hun schaduw, hun balk en de camera volgen wel
  const gezien = new Set(), plek = (f, wie) => { f.elders = () => (wie === "held" && T.hs.zicht < 0.5 ? null : T.waar(wie)); };
  plek(h, "held"); plek(b, "baas"); let vorige = performance.now(), klapte = false;
  await new Promise((klaar) => {
    const stap = (nu) => {
      if (!B.actief()) return klaar();
      // hoogstens een twintigste seconde per beeld: op een trage telefoon liever trager dan met sprongen
      const dt = Math.min(0.05, (nu - vorige) / 1000) * tempo(); vorige = nu; T.stap(dt, (BRAND / R.L.ver / PX_PER_M) * R.fijn());
      h.x = T.bezig ? hx + (T.waar("held").x - H.x) * PX_PER_M : hx;
      if (T.donker > 0) R.sluier("#08081a", T.donker); if (T.licht > 0) R.sluier("#ecf4ff", Math.min(0.75, T.licht));
      for (const r of T.roep) if (!gezien.has(r)) { gezien.add(r); const f = r.wie === "baas" ? b : h; B.fx(f.x, GROND - (r.wie === "baas" ? 250 : 200), r.tekst, r.wie === "baas" ? "geel" : "rood"); }
      if (T.schok > 0.5 && !klapte) { klapte = true; B.schud(); S.speel("vuist", { vol: 1, toon: 0.6 }); if (B.benIk(doel)) tril(140); if (T.schok > 1) schrik(B, [e.wie, doel]); } else if (T.schok < 0.2) klapte = false;
      if (T.bezig) requestAnimationFrame(stap); else klaar();
    };
    requestAnimationFrame(stap);
  });
  T.wereld.removeFromParent(); delete h.elders; delete b.elders; h.x = hx;
  if (B.actief()) await gaan(x0, z0, 300);
}

// Iedereen die eromheen staat, duikt even in elkaar bij een dreun.
function schrik(B, behalve) {
  B.tribune.dreun();
  for (const [id, f] of Object.entries(B.F)) if (!behalve.includes(id) && B.g.s[id].hp > 0) naarPose(f, "verdedig", 130).then(() => wait(420)).then(() => B.actief() && B.g.s[id].hp > 0 && naarPose(f, B.rustPose(id), 260));
}

// De klap die bij zo'n aanval hoort: die zag je al, dus alleen nog het getal en hoe hij eraan toe is.
export async function baasklap(B, e) {
  const d = B.F[e.doel];
  if (!e.raak) { B.fx(d.x, GROND - 185, "ONTWEKEN", "grijs"); return wait(260); }
  d.flits = 1; tween(260, (t) => { d.flits = 1 - t; });
  if (B.benIk(e.doel)) { S.speel(auw(), { vol: 0.9 }); tril(80); } else S.speel("grom", { vol: 0.6 });
  B.fx(d.x, GROND - 185, `-${e.schade}`, e.crit || e.graad === "voltreffer" ? "geel" : "rood");
  if (e.geblokt) B.fx(d.x, GROND - 205, "GEBLOKT", "grijs");
  gered(B, e); if (e.deuk) deuk(B, e.doel, e);
  await naarPose(d, "raak", 120); B.hudBij(); await wait(180);
  if (B.g.s[e.doel].hp > 0) await naarPose(d, B.rustPose(e.doel), 220);
}

const KLEUR = { gif: ["#7ac943", "#3f7a2a", "#c8f08a"], brand: ["#ff8a2a", "#ffd84a", "#c8323c"], bloed: ["#c8323c", "#7a1e24", "#f07a6a"], vorst: ["#8ad0f0", "#ffffff", "#4a90c0"], vloek: ["#8a6ad0", "#2a1a4a", "#d8b8ff"] };
const ROEP = { gif: ["VERGIFTIGD!", "groen"], brand: ["IN BRAND!", "geel"], bloed: ["BLOEDT!", "rood"], vorst: ["BEVROREN!", "wit"], vloek: ["VERVLOEKT!", "rood"] };
export async function vergiftigd(B, e) {
  const f = B.F[e.wie];
  B.fx(f.x, GROND - 215, ...ROEP[e.soort]);
  B.vonken(f.x, GROND - 100, KLEUR[e.soort], 16, 0.8); await wait(300);
}
export async function gif(B, e) {
  const f = B.F[e.wie];
  B.vonken(f.x, GROND - 110, KLEUR[e.soort], 12, 0.7); B.fx(f.x, GROND - 185, `-${e.schade}`, "rood");
  f.flits = 0.6; tween(240, (t) => { f.flits = 0.6 * (1 - t); });
  await wait(320);
}
export async function los(B, e) {
  const f = B.F[e.wie];
  B.fx(f.x, GROND - 215, `HAKT ${B.g.s[e.doel].naam.toUpperCase()} LOS!`, "groen"); S.speel("snee", { vol: 0.8 });
  await naarPose(f, "klap", 160); await naarPose(f, B.rustPose(e.wie), 200);
}
