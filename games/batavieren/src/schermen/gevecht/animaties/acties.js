// Wat een strijder doet of voelt zonder te slaan: verdedigen, rusten, uitdagen, dekken, verdoofd zijn … en het publiek.
import { wait, tween, rnd } from "../../../kern/dom.js";
import { naarPose, lookTegen, loop_, GROND } from "../../../kern/podium.js";
import { MAKKERS } from "../../../data/makkers.js";
import { HULP } from "../../../spel/strijd/hulp.js";
import { POSES, blendPose } from "../../../spel/figuur.js";
import * as S from "../../../kern/geluid.js";

const ROEP = ["Kom maar op!", "Voor de Bataven!", "Is dat alles, Romein?", "Hoor ze juichen!", "Noviomagus kijkt mee!"];

export async function uitdagen(B, e) {
  const f = B.F[e.wie]; B.fx(f.x, GROND - 190, `"${ROEP[rnd(ROEP.length)]}"`, "geel");
  S.speel(B.echt ? "ooh" : "ritsel", { vol: B.echt ? 0.6 : 0.5 });
  await naarPose(f, Math.random() < 0.5 ? "juich" : "borst", 260);
  for (let i = 0; i < 2; i++) { await tween(160, (t) => { f.dy = Math.sin(t * Math.PI) * 0.07; }); }
  await wait(200); await naarPose(f, B.rustPose(e.wie), 260);
}

export async function verdedig(B, e) {
  const f = B.F[e.wie];
  await naarPose(f, "verdedig", 240);
  B.vonken(f.x + Math.sign(f.yaw) * 24, GROND - 110, ["#fff", "#e8e8f0"], 5, 0.4);
  B.fx(f.x, GROND - 175, "VERDEDIGT", "grijs");
}

export async function rust(B, e) {
  const f = B.F[e.wie];
  await naarPose(f, "uitpuffen", 300);
  B.fx(f.x, GROND - 170, `+${e.erbij} ⚡`, "groen");
  await wait(350);
  await naarPose(f, B.rustPose(e.wie), 300);
}

export function publiek(B, e) {
  publiekGeluid(B, e);
  B.roep(B.G.publiekTekst?.() ?? e.tekst);
  if (Math.abs(e.delta) >= 10 || e.tekst.includes("Kritieke")) B.confetti(Math.min(60, 10 + Math.abs(e.delta) * 2));
}

export async function vaardigheid(B, e) {
  B.beurt = { wie: e.wie, id: e.id, keer: 0 };   // zo weet klap.js welke beweging, en de hoeveelste klap
  const f = B.F[e.wie];
  B.fx(f.x, GROND - 230, `${e.naam.toUpperCase()}!`, "geel");
  B.vonken(f.x, GROND - 120, ["#ffd84a", "#fff"], 10, 0.8);
  await naarPose(f, "borst", 200);
}

export async function herstel(B, e) {
  const f = B.F[e.wie];
  await naarPose(f, "uitpuffen", 260);
  if (e.sta) B.fx(f.x, GROND - 170, `+${e.sta} ⚡`, "groen");
  if (e.hp) B.fx(f.x, GROND - 195, `+${e.hp} ♥`, "groen");
  B.vonken(f.x, GROND - 110, ["#bfe8ff", "#fff"], 8, 0.5);
  await wait(350);
  await naarPose(f, B.rustPose(e.wie), 300);
}

// eigen leven gegeven voor een move
export async function offer(B, e) {
  const f = B.F[e.wie];
  B.fx(f.x, GROND - 185, `-${e.schade} ♥`, "rood"); f.flits = 0.7;
  await tween(260, (t) => { f.flits = 0.7 * (1 - t); });
}

export async function drink(B, e) {
  const f = B.F[e.wie];
  await naarPose(f, "borst", 220); S.speel("winst", { vol: 0.35, toon: 1.4 });
  B.fx(f.x, GROND - 195, `+${e.hp} ♥`, "groen");
  B.vonken(f.x, GROND - 120, ["#5fbf5a", "#d8343c", "#fff"], 16, 0.8);
  await wait(400);
  await naarPose(f, B.rustPose(e.wie), 300);
}

// je makker schiet te hulp: hij rent van de kant het beeld in en weer weg
export async function hulp(B, e) {
  const f = B.F[e.wie], hij = B.F[e.doel], x0 = f.x + (f.yaw > 0 ? -150 : 150), bij = ["felix", "tammo", "gerulf"].includes(e.id) && hij, x1 = bij ? hij.x + (f.x < hij.x ? -44 : 44) : f.x + (f.yaw > 0 ? -46 : 46);
  const m = B.figuur(lookTegen(MAKKERS[e.id]), x0, f.yaw); m.z = (f.z ?? 0) - 0.6; m.naar_z = bij ? (hij.z ?? 0) - 0.5 : m.z; S.speel("zwaai", { vol: 0.5 });
  await loop_(m, x1, 420);
  if (e.schade) { await naarPose(m, "borst", 140); S.speel("inslag", { vol: 0.8 }); B.vonken(hij.x, GROND - 110, ["#fff", "#d8343c", "#c9cfd8"], 14, 0.9); B.fx(hij.x, GROND - 190, `-${e.schade}`, "rood"); hij.flits = 0.8; await tween(260, (t) => { hij.flits = 0.8 * (1 - t); }); }
  else { B.fx(m.x, GROND - 205, `${HULP[e.id].naam.toUpperCase()}!`, "geel"); await wait(350); }
  m.yaw = -m.yaw; await loop_(m, x0, 420);
  B.figs.splice(B.figs.indexOf(m), 1); m.schaduw.remove();
}

export async function moe(B, e) {
  const f = B.F[e.wie];
  B.fx(f.x, GROND - 190, `-${e.schade} ⚡`, "grijs");
  await naarPose(f, "uitpuffen", 200);
  await naarPose(f, B.rustPose(e.wie), 200);
}

export async function tegenaanval(B, e) {
  const f = B.F[e.wie];
  B.fx(f.x, GROND - 230, "TEGENAANVAL!", "geel");
  B.vonken(f.x, GROND - 120, ["#fff", "#ffd84a"], 8, 0.6);
  S.speel("blok", { vol: 0.7, toon: 1.3 });
  await wait(200);
}

export async function dek(B, e) {
  const f = B.F[e.wie];
  S.speel("blok", { vol: 0.5, toon: 1.2 });
  await naarPose(f, "verdedig", 240);
  B.fx(f.x, GROND - 175, `DEKT ${B.g.s[e.doel].naam.toUpperCase()}`, "geel");
  B.vonken(B.F[e.doel].x, GROND - 110, ["#bfe8ff", "#fff"], 8, 0.6);
  await wait(250);
}

export async function verzwakt(B, e) {
  const f = B.F[e.wie];
  B.fx(f.x, GROND - 205, { zwak: "ZWAK!", mank: "MANK!", stil: "STIL!", versterkt: { focus: "FOCUS!", combo: "COMBO!", lading: "KRACHT!" }[e.wat] }[e.type], e.type === "versterkt" ? "geel" : "grijs");
  await wait(200);
}

// een bijzondere eigenschap van zijn uitrusting (spel/mods/bijzonder.js)
export async function mod(B, e) {
  const f = B.F[e.wie];
  B.fx(f.x, GROND - 225, e.tekst.toUpperCase(), "geel"); B.vonken(f.x, GROND - 110, ["#b66ae8", "#ffd84a", "#fff"], 14, 0.7);
  await wait(220);
}

export async function verdoofd(B, e) {
  const f = B.F[e.wie];
  B.fx(f.x, GROND - 215, e.vast ? "ZIT VAST!" : "VERDOOFD!", "geel");
  B.sterretjes(f);
  await wait(250);
}

export async function suf(B, e) {
  const f = B.F[e.wie];
  B.sterretjes(f);
  B.fx(f.x, GROND - 190, "SLAAT EEN BEURT OVER", "grijs");
  await tween(700, (t) => { f.pose = blendPose(POSES.staan, POSES.uitpuffen, Math.sin(t * Math.PI)); f.dy = 0; });
  await naarPose(f, B.rustPose(e.wie), 200);
}

function publiekGeluid(B, e) {
  if (!B.echt) { if (Math.random() < 0.5) S.speel("ritsel", { vol: 0.45 }); return; }
  const sterk = Math.min(1, 0.35 + Math.abs(e.delta) / 25);
  const voorMij = B.ik.team === "a" ? e.delta : -e.delta;
  if (e.tekst.includes("Kritieke") || voorMij > 0) S.speel("juich", { vol: sterk });
  else if (voorMij < 0) S.speel(Math.random() < 0.5 ? "boe" : "ooh", { vol: sterk * 0.8 });
}
