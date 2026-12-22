// Wie van zijn plek komt: lopen, schoppen, weggeduwd worden, voor iemand springen, overeind helpen.
import { wait, tween, ease } from "../../../kern/dom.js";
import { tril } from "../../../kern/instellingen.js";
import { naarPose, loop_, GROND } from "../../../kern/podium.js";
import { POSES, blendPose } from "../../../spel/figuur.js";
import { richting } from "../../../spel/strijd.js";
import { auw } from "../effecten.js";
import * as S from "../../../kern/geluid.js";

export async function lopen(B, e) {
  const f = B.F[e.wie], vakken = Math.abs(e.naar - e.van);
  if (e.ren) { S.speel("zwaai", { vol: 0.3, toon: 0.7 }); B.vonken(f.x, GROND - 4, ["#c9a77a", "#a8875a"], 6, 0.6); }
  await loop_(f, B.plek(e.wie, e.naar), e.ren ? 150 + vakken * 170 : 380 * Math.max(1, vakken)); f.x = B.plek(e.wie, e.naar);
}

// schop: de ander vliegt een paar vakken naar achteren (en misschien tegen de muur)
export async function schop(B, e) {
  const f = B.F[e.wie], dw = e.doel, d = B.F[dw], dir = richting(B.g.s[e.wie]), x0 = f.x;
  f.canvas.style.zIndex = 3; d.canvas.style.zIndex = 2;
  await tween(180, (t) => { f.pose = blendPose(POSES[B.rustPose(e.wie)], POSES.schop, ease(t)); f.x = x0 + dir * 14 * t; });
  if (e.raak) {
    S.speel("vuist", { vol: 1, toon: 0.75 });
    if (B.benIk(dw)) { wait(90).then(() => S.speel(auw(), { vol: 0.9 })); tril(e.muur ? 120 : 70); } else wait(90).then(() => S.speel("grom", { vol: 0.9, toon: 0.9 }));
    d.flits = 1; tween(260, (t) => { d.flits = 1 - t; });
    B.vonken(d.x - dir * 10, GROND - 70, ["#fff", "#ffd84a"], 10, 1);
    B.fx(d.x, GROND - 185, `-${e.schade}`, "rood");
    const dx0 = d.x, naar = B.plek(dw, e.naar);
    naarPose(d, "raak", 90);
    await tween(320 + Math.abs(naar - dx0) * 1.5, (t) => { d.x = dx0 + (naar - dx0) * ease(t); d.dy = Math.sin(t * Math.PI) * 0.12; });
    d.x = naar; d.dy = 0;
    B.vonken(d.x, GROND - 4, ["#c9a77a", "#a8875a"], 10, 0.8);
    if (e.muur) { B.schud(); S.speel("blok", { vol: 1, toon: 0.6 }); B.fx(d.x, GROND - 210, "TEGEN DE MUUR!", "geel"); }
  } else { B.fx(d.x, GROND - 185, "MIS", "grijs"); if (e.focus) B.fx(f.x, GROND - 205, `WOEDE ${e.focus}`, "geel"); }
  B.hudBij();
  await tween(220, (t) => { f.x = x0 + dir * 14 * (1 - t); f.pose = blendPose(POSES.schop, POSES[B.rustPose(e.wie)], ease(t)); });
  f.x = x0;
  if (B.g.s[dw].hp > 0) await naarPose(d, B.rustPose(dw), 240);
}

// weggeduwd (staartzwaai): zoals een schop, maar los van wie het doet
export async function duw(B, e) {
  const d = B.F[e.wie], naar = B.plek(e.wie, e.naar), dx0 = d.x;
  await tween(300 + Math.abs(naar - dx0) * 1.5, (t) => { d.x = dx0 + (naar - dx0) * ease(t); d.dy = Math.sin(t * Math.PI) * 0.12; });
  d.x = naar; d.dy = 0;
  B.vonken(d.x, GROND - 4, ["#c9a77a", "#a8875a"], 8, 0.7);
  if (e.muur) { B.schud(); B.fx(d.x, GROND - 210, "TEGEN DE MUUR!", "geel"); }
  if (B.g.s[e.wie].hp > 0) await naarPose(d, B.rustPose(e.wie), 200);
}

// een bondgenoot vangt de klap op: hij springt ervoor (na de klap staat hij weer op zijn plek)
export async function opgevangen(B, e) {
  const f = B.F[e.wie], d = B.F[e.doel], x0 = f.x, naar = d.x + richting(B.g.s[e.wie]) * 26;
  B.fx(f.x, GROND - 230, "OPGEVANGEN!", "geel");
  f.canvas.style.zIndex = 3; d.canvas.style.zIndex = 1;
  await tween(200, (t) => { f.x = x0 + (naar - x0) * ease(t); f.dy = Math.sin(t * Math.PI) * 0.12; });
  f.dy = 0;
  B.terugNa.push([f, x0]);
}

// overeind: wie neerlag, staat weer op naast wie hem helpt
export async function help(B, e) {
  const f = B.F[e.wie], d = B.F[e.doel];
  await naarPose(f, "borst", 220);
  S.speel(B.echt ? "juich" : "ritsel", { vol: 0.9 });
  B.vonken(d.x, GROND - 20, ["#7ee07a", "#fff", "#ffd84a"], 18, 1.1);
  d.adem = true; d.pose = structuredClone(POSES.uitpuffen);
  const x0 = d.x, naar = B.plek(e.doel, e.naar);
  await tween(700, (t) => { d.val = 1 - ease(t); d.x = x0 + (naar - x0) * ease(t); });
  d.val = 0; d.x = naar;
  B.fx(d.x, GROND - 195, `+${e.hp} ♥`, "groen"); B.fx(d.x, GROND - 225, "STAAT WEER OP!", "geel");
  if (e.doel === B.IK) tril([40, 40, 80]);
  const mijn = B.plek(e.wie); if (Math.abs(mijn - f.x) > 4) await loop_(f, mijn, 260);
  f.x = mijn;
  await Promise.all([naarPose(f, B.rustPose(e.wie), 240), naarPose(d, B.rustPose(e.doel), 300)]);
}
