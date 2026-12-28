// Wat een aanval met de ander doet: raak, geblokt of mis. Voor klappen (klap.js) en schoten (schot.js).
import { wait, tween } from "../../../kern/dom.js";
import { tril } from "../../../kern/instellingen.js";
import { naarPose, GROND } from "../../../kern/podium.js";
import { POSES, blendPose, pakAfstand } from "../../../spel/figuur.js";
import { auw } from "../effecten.js";
import * as S from "../../../kern/geluid.js";
import { deuk } from "./toestand.js";

// Waar een aanval op deze zone aankomt, in podiumpixels boven de grond.
export const hoogte = (zone) => ({ hoofd: 148, benen: 48 }[zone] ?? 112);
// Meteen (zonder beweging) zijn gewone wapen en schild weer in de hand.
export const neerAfstand = (f) => { if (f.rig.schiet?.inHand) pakAfstand(f.rig, false); };

// klank: het geluid van een treffer; ontwijk: de houding als hij mist, stap: hoe ver hij dan opzij gaat.
// Wat je pantser tegenhield (e.gered): het getal onder de schade, met vonken van metaal. Hoe meer het scheelt, hoe harder het klinkt.
export function gered(B, e) {
  if (!(e.gered >= 3) || !B.F[e.doel]) return;
  const x = B.F[e.doel].x, deel = e.gered / (e.gered + e.schade);
  B.fx(x, GROND - 160, `PANTSER ${e.gered}`, B.benIk(e.doel) ? "groen" : "grijs");
  B.vonken(x, GROND - hoogte(e.zone), ["#fff", "#c3cbd4", "#7d8794"], Math.round(4 + 12 * deel), 1);
  if (deel > 0.35) S.speel("inslag", { vol: 0.25 + 0.5 * deel, toon: 1.5 });
}

export async function gevolg(B, e, { dir, zone, klank = "snee", ontwijk = "raak", stap = 18 }) {
  const f = B.F[e.wie], d = B.F[e.doel], hx = d.x - dir * 14, hy = GROND - hoogte(zone);
  B.nadruk.klap(e);
  if (e.raak && !e.geblokt) {
    d.flits = 1; tween(200, (t) => { d.flits = 1 - t; }, { echt: true });
    const schampt = e.graad === "schampt", vol = e.graad === "voltreffer";
    S.speel(klank, { vol: e.crit || vol || e.soort === "zwaar" ? 1 : schampt ? 0.55 : 0.8, toon: schampt ? 1.2 : e.soort === "zwaar" ? 0.85 : 1 });
    // auw als jij geraakt wordt, een grom als de tegenstander geraakt wordt
    wait(90).then(() => S.speel(B.benIk(e.doel) ? auw() : "grom", { vol: 0.9, toon: B.benIk(e.doel) ? 1 : 0.9 + Math.random() * 0.25 }));
    if (B.benIk(e.doel)) tril(e.crit || vol || e.soort === "zwaar" ? 120 : schampt ? 30 : 60);
    B.fx(d.x, GROND - 185, `-${e.schade}`, e.crit || vol ? "geel" : "rood");
    if (e.crit) B.fx(d.x, GROND - 215, "KRITIEK!", "geel");
    if (e.combo) B.fx(f.x, GROND - 230, "COMBO!", "geel");
    if (e.samen) B.fx(f.x, GROND - (e.combo ? 250 : 230), "SAMENSPEL!", "groen");
    if (vol) B.fx(d.x, GROND - (e.crit ? 240 : 215), "VOLTREFFER!", "geel");
    else if (e.open && !e.crit) B.fx(d.x, GROND - 215, "IN DE OPENING!", "geel");
    if (schampt) B.fx(d.x, GROND - 205, "SCHAMPT", "grijs");
    B.vonken(hx, hy, schampt ? ["#fff", "#c3cbd4"] : ["#fff", "#ffd84a", "#ff8a4a"], e.crit ? 22 : vol ? 18 : schampt ? 6 : 12, e.crit ? 1.6 : vol ? 1.3 : schampt ? 0.7 : 1);
    const spoor = !e.schot && f.look.wapen?.spoor; if (spoor && !schampt) B.vonken(hx, hy, [spoor, "#fff"], 9, 1.3);   // een zeldzaam wapen vonkt in zijn kleur
    if (e.soort === "zwaar" || e.crit || vol) B.schud();
    gered(B, e); if (e.deuk) deuk(B, e.doel, e);
    const dx0 = d.x;
    naarPose(d, "raak", 90);
    await tween(160, (t) => { d.x = dx0 + dir * 14 * Math.sin(t * Math.PI * 0.5); });
    await wait(120);
    tween(220, (t) => { d.x = dx0 + dir * 14 * (1 - t); });
  } else if (e.geblokt) {
    neerAfstand(d); naarPose(d, "verdedig", 80);
    S.speel("blok", { vol: 0.9 });
    if (B.benIk(e.doel)) tril(30);
    B.vonken(hx, hy, ["#fff", "#c3cbd4", "#ffd84a"], 10, 0.8);
    B.fx(d.x, GROND - 185, `-${e.schade}`, "rood"); B.fx(d.x, GROND - 205, "GEBLOKT", "grijs");
    gered(B, e); if (e.deuk) deuk(B, e.doel, e);
    await wait(200);
  } else {
    B.fx(d.x, GROND - 185, "MIS", "grijs");
    if (e.focus) B.fx(f.x, GROND - 205, `WOEDE ${e.focus}`, "geel");
    const dx0 = d.x;
    await tween(140, (t) => { d.x = dx0 + dir * stap * Math.sin(t * Math.PI * 0.5); d.pose = blendPose(POSES[B.rustPose(e.doel)], POSES[ontwijk], (ontwijk === "raak" ? 0.4 : 1) * t); });
    tween(240, (t) => { d.x = dx0 + dir * stap * (1 - t); });
  }
}
