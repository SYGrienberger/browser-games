// Een klap in beeld: uithalen en slaan (wat hij doet: treffer.js). En vuur.
import { wait, tween, ease } from "../../../kern/dom.js";
import { tril } from "../../../kern/instellingen.js";
import { naarPose, GROND } from "../../../kern/podium.js";
import { richting } from "../../../spel/strijd.js";
import { gevolg, gered } from "./treffer.js";
import { schiet } from "./schot.js";
import { aanvalVan } from "../../../spel/aanvallen.js";
import { maakSlag } from "../../../kern/slag.js";
import { auw } from "../effecten.js";
import * as S from "../../../kern/geluid.js";
import { deuk } from "./toestand.js";

// bijRaak: wat een move (move/) erbij tekent op het moment dat de klap aankomt
export async function aanval(B, e, { bijRaak = null } = {}) {
  const f = B.F[e.wie], d = B.F[e.doel], dir = richting(B.g.s[e.wie]);
  const snel = { snel: 0.6, normaal: 1, zwaar: 1.6, vuur: 1.3 }[e.soort] ?? 1;
  if (e.soort === "vuur") return vuur(B, e);
  if (e.schot) return schiet(B, e);
  f.canvas.style.zIndex = 3; d.canvas.style.zIndex = 2;
  // welke beweging: spel/aanvallen.js, naar wapen, aanval, waar hij op mikt en de hoeveelste klap van een vaardigheid
  const wie = B.g.s[e.wie], zone = e.zone ?? (B.benIk(e.wie) && !e.tegen ? B.mik : "romp"), speciaal = !e.tegen && B.beurt?.wie === e.wie ? B.beurt : null;
  const beweging = aanvalVan({ cat: wie.W.cat, wapen: wie.wapen, soort: e.soort, zone, vaardigheid: speciaal?.id, keer: speciaal ? speciaal.keer++ : 0, schild: (f.look.schild?.id ?? "geen") !== "geen" });
  const { raak, duur } = beweging, uithaal = beweging.k.filter(([t]) => t < raak).at(-1)[0];
  const slag = maakSlag(f, beweging, dir, d.x - dir * ((B.g.s[e.doel].grootte ?? 1) - 1) * 30);
  const x0 = slag.x0;
  f.adem = false;
  wait(uithaal * 1000).then(() => S.speel("zwaai", { vol: 0.5, toon: 1.25 / snel ** 0.4 }));
  // eerst zakt hij in elkaar, in de zwaai rekt hij uit (veer.js)
  B.veer.naar(f, 0.92);
  await tween(raak * 1000, (t) => { slag.zet(t * raak); if (t * raak > uithaal * 0.85) B.veer.naar(f, 1.08); });
  B.veer.naar(f, 1); bijRaak?.();
  const uitslag = tween((duur - raak) * 1000, (t) => slag.zet(raak + t * (duur - raak)));
  await gevolg(B, e, { dir, zone, klank: B.g.s[e.wie].wapen === "geen" ? "vuist" : "snee" });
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
    gered(B, e); if (e.deuk) deuk(B, e.doel, e);
    await naarPose(d, "raak", 120);
  } else { B.fx(d.x, GROND - 185, "ONTWIJKT", "grijs"); if (e.focus) B.fx(f.x, GROND - 205, `WOEDE ${e.focus}`, "geel"); }
  B.hudBij();
  await Promise.all([naarPose(f, B.rustPose(e.wie), 300), B.g.s[e.doel].hp > 0 ? naarPose(d, B.rustPose(e.doel), 300) : null]);
}
