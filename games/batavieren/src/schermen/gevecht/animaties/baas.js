// De grote aanvallen van een raidbaas: het hele beeld wordt even één 3D-toneel (kern/baastoneel.js), met de baas en
// wie hij pakt. De schade komt daarna, als het gewone beeld weer terug is. En gif, brand en losgehakt worden.
import { el, wait, tween, tempo } from "../../../kern/dom.js";
import { tril } from "../../../kern/instellingen.js";
import { naarPose, GROND } from "../../../kern/podium.js";
import { bijVertrek } from "../../../kern/schermen.js";
import { Baastoneel } from "../../../kern/baastoneel.js";
import { VAARDIGHEDEN } from "../../../spel/vaardigheden.js";
import { zweef } from "../../../ui/onderdelen.js";
import { auw } from "../effecten.js";
import { deuk } from "./toestand.js";
import * as S from "../../../kern/geluid.js";

const GELUID = { moerwortel: 0.6, wadworm: 0.8, nidhogg: 0.7, magusanus: 0.9 };
const DONKER = "brightness(.86)";

export async function baasaanval(B, e) {
  const baas = VAARDIGHEDEN[e.id].baas, doel = e.doel ?? B.IK;
  if (!B.toneel) { B.toneel = new Baastoneel(baas, B.lookNu(doel), B.bg); bijVertrek(() => B.toneel?.weg()); }
  const T = B.toneel; T.kleed(B.lookNu(doel));
  const doek = el("canvas", { className: "baasbeeld" });
  T.stap(0); T.teken(doek); doek.style.filter = DONKER; B.stage.append(doek);
  await tween(160, (t) => { doek.style.opacity = t; });
  S.speel("grom", { vol: 1, toon: GELUID[baas] });
  const naam = B.stage.clientWidth / 2, gezien = new Set(); let vorige = performance.now(), klapte = false;
  T.begin(e.id);
  await new Promise((klaar) => {
    const stap = (nu) => {
      if (!B.actief()) return klaar();
      // hoogstens een twintigste seconde per beeld: op een trage telefoon liever trager dan met sprongen
      const dt = Math.min(0.05, (nu - vorige) / 1000) * tempo(); vorige = nu; T.stap(dt); T.teken(doek);
      for (const r of T.roep) if (!gezien.has(r)) { gezien.add(r); const z = zweef(B.stage, naam, r.wie === "baas" ? 90 : 190, r.tekst, r.wie === "baas" ? "geel" : "rood", 1100); if (z) z.style.zIndex = 9; }
      if (T.schok > 0.5 && !klapte) { klapte = true; S.speel("vuist", { vol: 1, toon: 0.6 }); if (B.benIk(doel)) tril(140); } else if (T.schok < 0.2) klapte = false;
      if (T.bezig) requestAnimationFrame(stap); else klaar();
    };
    requestAnimationFrame(stap);
  });
  await tween(180, (t) => { doek.style.opacity = 1 - t; });
  doek.remove();
}

// De klap die bij zo'n aanval hoort: die zag je al, dus alleen nog het getal en hoe hij eraan toe is.
export async function baasklap(B, e) {
  const d = B.F[e.doel];
  if (!e.raak) { B.fx(d.x, GROND - 185, "ONTWEKEN", "grijs"); return wait(260); }
  d.flits = 1; tween(260, (t) => { d.flits = 1 - t; });
  if (B.benIk(e.doel)) { S.speel(auw(), { vol: 0.9 }); tril(80); } else S.speel("grom", { vol: 0.6 });
  B.fx(d.x, GROND - 185, `-${e.schade}`, e.crit || e.graad === "voltreffer" ? "geel" : "rood");
  if (e.geblokt) B.fx(d.x, GROND - 205, "GEBLOKT", "grijs");
  if (e.deuk) deuk(B, e.doel, e);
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
