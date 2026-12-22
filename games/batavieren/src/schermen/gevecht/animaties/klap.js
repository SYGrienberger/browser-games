// Een klap in beeld: uithalen, raak, geblokt of mis. En vuur.
import { wait, tween, ease } from "../../../kern/dom.js";
import { tril } from "../../../kern/instellingen.js";
import { naarPose, GROND } from "../../../kern/podium.js";
import { POSES, blendPose } from "../../../spel/figuur.js";
import { richting } from "../../../spel/strijd.js";
import { aanvalVan } from "../../../spel/aanvallen.js";
import { maakSlag } from "../../../kern/slag.js";
import { auw } from "../effecten.js";
import * as S from "../../../kern/geluid.js";
import { deuk } from "./toestand.js";

export async function aanval(B, e) {
  const f = B.F[e.wie], d = B.F[e.doel], dir = richting(B.g.s[e.wie]);
  const snel = { snel: 0.6, normaal: 1, zwaar: 1.6, vuur: 1.3 }[e.soort] ?? 1;
  if (e.soort === "vuur") return vuur(B, e);
  f.canvas.style.zIndex = 3; d.canvas.style.zIndex = 2;
  // welke beweging: spel/aanvallen.js, naar wapen, aanval, waar hij op mikt en de hoeveelste klap van een vaardigheid
  const wie = B.g.s[e.wie], zone = e.zone ?? (B.benIk(e.wie) && !e.tegen ? B.mik : "romp"), speciaal = !e.tegen && B.beurt?.wie === e.wie ? B.beurt : null;
  const beweging = aanvalVan({ cat: wie.W.cat, wapen: wie.wapen, soort: e.soort, zone, vaardigheid: speciaal?.id, keer: speciaal ? speciaal.keer++ : 0, schild: (f.look.schild?.id ?? "geen") !== "geen" });
  const { raak, duur } = beweging, uithaal = beweging.k.filter(([t]) => t < raak).at(-1)[0];
  const slag = maakSlag(f, beweging, dir, d.x - dir * ((B.g.s[e.doel].grootte ?? 1) - 1) * 30);
  const x0 = slag.x0;
  f.adem = false;
  wait(uithaal * 1000).then(() => S.speel("zwaai", { vol: 0.5, toon: 1.25 / snel ** 0.4 }));
  await tween(raak * 1000, (t) => slag.zet(t * raak));
  const uitslag = tween((duur - raak) * 1000, (t) => slag.zet(raak + t * (duur - raak)));
  const hx = d.x - dir * 14, hy = GROND - ({ hoofd: 148, benen: 48 }[zone] ?? 112);
  if (e.raak && !e.geblokt) {
    d.flits = 1; tween(260, (t) => { d.flits = 1 - t; });
    const vuist = B.g.s[e.wie].wapen === "geen";
    const schampt = e.graad === "schampt", vol = e.graad === "voltreffer";
    S.speel(vuist ? "vuist" : "snee", { vol: e.crit || vol || e.soort === "zwaar" ? 1 : schampt ? 0.55 : 0.8, toon: schampt ? 1.2 : e.soort === "zwaar" ? 0.85 : 1 });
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
    if (e.soort === "zwaar" || e.crit || vol) B.schud();
    if (e.deuk) deuk(B, e.doel, e);
    const dx0 = d.x;
    naarPose(d, "raak", 90);
    await tween(160, (t) => { d.x = dx0 + dir * 14 * Math.sin(t * Math.PI * 0.5); });
    await wait(120);
    tween(220, (t) => { d.x = dx0 + dir * 14 * (1 - t); });
  } else if (e.geblokt) {
    naarPose(d, "verdedig", 80);
    S.speel("blok", { vol: 0.9 });
    if (B.benIk(e.doel)) tril(30);
    B.vonken(hx, hy, ["#fff", "#c3cbd4", "#ffd84a"], 10, 0.8);
    B.fx(d.x, GROND - 185, `-${e.schade}`, "rood"); B.fx(d.x, GROND - 205, "GEBLOKT", "grijs");
    if (e.deuk) deuk(B, e.doel, e);
    await wait(200);
  } else {
    B.fx(d.x, GROND - 185, "MIS", "grijs");
    if (e.focus) B.fx(f.x, GROND - 205, `WOEDE ${e.focus}`, "geel");
    const dx0 = d.x;
    await tween(140, (t) => { d.x = dx0 + dir * 18 * Math.sin(t * Math.PI * 0.5); d.pose = blendPose(POSES[B.rustPose(e.doel)], POSES.raak, 0.4 * t); });
    tween(240, (t) => { d.x = dx0 + dir * 18 * (1 - t); });
  }
  B.hudBij();
  await uitslag; slag.weg(); f.adem = true;
  const x1 = f.x;
  await Promise.all([tween(260, (t) => { f.x = x1 + (x0 - x1) * ease(t); }), naarPose(f, B.rustPose(e.wie), 260), B.g.s[e.doel].hp > 0 ? naarPose(d, B.rustPose(e.doel), 260) : null]);
  f.x = x0;
}

// vuur: de bek gaat open en er rolt een vlammenzee naar het doelwit
async function vuur(B, e) {
  const f = B.F[e.wie], d = B.F[e.doel], dir = richting(B.g.s[e.wie]);
  await naarPose(f, "stoot", 260);
  S.speel("zwaai", { vol: 0.7, toon: 0.5 });
  const x0 = f.x + dir * 120, y0 = GROND - 150;
  await tween(380, (t) => { if (Math.random() < 0.7) B.vonken(x0 + (d.x - x0) * t, y0 + (GROND - 110 - y0) * t, ["#ff8a2a", "#ffd84a", "#c8323c"], 3, 0.6); });
  if (e.raak) {
    d.flits = 1; tween(300, (t) => { d.flits = 1 - t; });
    B.vonken(d.x, GROND - 100, ["#ff8a2a", "#ffd84a", "#c8323c", "#fff"], 18, 1.3);
    B.fx(d.x, GROND - 185, `-${e.schade}`, e.crit ? "geel" : "rood");
    if (e.graad === "voltreffer") B.fx(d.x, GROND - 215, "VOLTREFFER!", "geel");
    else if (e.graad === "schampt") B.fx(d.x, GROND - 205, "SCHAMPT", "grijs");
    if (B.benIk(e.doel)) { S.speel(auw(), { vol: 0.9 }); tril(90); }
    if (e.deuk) deuk(B, e.doel, e);
    await naarPose(d, "raak", 120);
  } else { B.fx(d.x, GROND - 185, "ONTWIJKT", "grijs"); if (e.focus) B.fx(f.x, GROND - 205, `WOEDE ${e.focus}`, "geel"); }
  B.hudBij();
  await Promise.all([naarPose(f, B.rustPose(e.wie), 300), B.g.s[e.doel].hp > 0 ? naarPose(d, B.rustPose(e.doel), 300) : null]);
}
