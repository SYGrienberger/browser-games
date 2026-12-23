// Een schot in beeld: het andere wapen pakken, spannen of zwaaien, de vlucht (kern/vlucht.js) en wat hij raakt.
import { wait, tween } from "../../../kern/dom.js";
import { naarPose, GROND } from "../../../kern/podium.js";
import { POSES, pakAfstand, zetMunitie, VLUCHT } from "../../../spel/figuur.js";
import { richting } from "../../../spel/strijd.js";
import { houdingOp } from "../../../spel/aanvallen.js";
import { schotVan } from "../../../spel/aanvallen/schieten.js";
import { plekOp, vlieg, blijfLiggen, steekIn } from "../../../kern/vlucht.js";
import * as S from "../../../kern/geluid.js";
import { gevolg, hoogte } from "./treffer.js";

const STAP = 24;                                        // zoveel podiumpixels is stap 1 van een schietbeweging
const VUUR = ["#ff8a2a", "#ffd84a", "#c8323c", "#fff"], STOF = ["#c9a77a", "#a8875a", "#d9b46a"];
// Hierbij heeft hij zijn gewone wapen of zijn schild nodig.
const MET_WAPEN = new Set(["aanval", "verdedig", "dek", "opgevangen", "vaardigheid", "tegenaanval", "uitdagen"]);

// Van wapen wisselen als dat moet: hij grijpt over zijn schouder en heeft het andere in zijn hand.
export async function wisselWapen(B, e) {
  const f = B.F[e.wie], R = f?.rig, aan = !!e.schot;
  if (B.beurt?.K && B.beurt.wie === e.wie && !e.tegen) return;             // een move pakt zelf wat hij nodig heeft (move/)
  if (!R?.schiet || R.schiet.inHand === aan || (!aan && !MET_WAPEN.has(e.type)) || B.g.s[e.wie].hp <= 0) return;
  const grijp = { ...POSES.staan, R: [-156, 24, -126, 0], lean: 0, draai: 14 };
  S.speel("ritsel", { vol: 0.35, toon: 1.5 });
  await naarPose(f, grijp, 130);
  pakAfstand(f.rig, aan); laadOp(B, e.wie, f);
  await naarPose(f, POSES.staan, aan ? 60 : 130);
}
// Wat er op ligt en in de koker zit, zoals het nu is.
function laadOp(B, id, f) {
  const x = B.g.s[id]; if (!f.rig.schiet || !x.schiet) return;
  f.rig.schiet.lading.visible = f.rig.schiet.inHand && x.schiet.cat === "kruisboog" && (f.munitie?.[0] ?? x.schiet.munitie) > 0;
}

export async function schiet(B, e) {
  const wie = B.g.s[e.wie], f = B.F[e.wie], d = B.F[e.doel], W = wie.schiet, look = f.look.afstand ?? { id: "boog" }, dir = richting(wie);
  const zone = e.zone ?? (B.benIk(e.wie) ? B.mik : "romp"), A = schotVan(look.id, W.cat, zone), M = A.momenten, V = VLUCHT[look.id];
  const rig = () => f.rig, van = f.pose, x0 = f.x, lading = (aan) => { if (rig().schiet) rig().schiet.lading.visible = aan; };
  f.canvas.style.zIndex = 3; d.canvas.style.zIndex = 2; f.adem = false;
  const zet = (t) => { f.pose = houdingOp(A, t, van); f.x = x0 + dir * (f.pose.stap ?? 0) * STAP; };
  // de geluiden van het spannen en zwaaien
  if (W.cat === "boog") wait(620).then(() => S.speel("pees", { vol: 0.35, toon: 0.45 }));
  A.zwiep.forEach((t, i) => wait(t * 1000).then(() => S.speel("zwaai", { vol: 0.3 + i * 0.1, toon: 0.9 + i * 0.18 })));
  await tween(M.los * 1000, (t) => { const s = t * M.los; zet(s); lading(s >= M.laad); if (V.val === "breekt" && s > M.laad && Math.random() < 0.25) { const p = plekOp(f, f.rig.schiet.lading); B.vonken(p.x, p.y - 12, VUUR, 1, 0.3); } });
  if (!B.actief()) return;
  // los: vanaf precies de plek waar hij nu ligt
  const begin = plekOp(f, f.rig.schiet?.lading ?? f.rig.R.hand); lading(false);
  f.munitie = [e.schot.over, W.munitie]; zetMunitie(f.rig, ...f.munitie);
  S.speel(W.cat === "boog" || W.cat === "kruisboog" ? "pees" : "zwaai", { vol: 0.9, toon: W.cat === "kruisboog" ? 0.7 : 1 });
  if (W.cat === "kruisboog") { S.speel("blok", { vol: 0.5, toon: 1.6 }); B.vonken(begin.x, begin.y, ["#e8e4d4", "#c3cbd4"], 5, 0.4); }
  // na het loslaten: natrillen, en een kruisboog meteen weer spannen als er nog bouten zijn
  const einde = M.opnieuw && !e.schot.over ? M.opnieuw : A.duur;
  if (M.geladen && einde > M.opnieuw) { wait((M.opnieuw - M.los + 0.45) * 1000).then(() => S.speel("klik", { vol: 0.8, toon: 0.7 })); wait((M.geladen - M.los) * 1000).then(() => { lading(true); S.speel("klik", { vol: 0.6, toon: 1.2 }); }); }
  const na = tween((einde - M.los) * 1000, (t) => zet(M.los + t * (einde - M.los)));
  await vluchtEnInslag(B, e, { f, d, dir, zone, look, V, begin });
  await na;
  f.adem = true;
  if (f.pose.vy) f.pose = { ...f.pose, vy: f.pose.vy % 360 };          // de slinger is een paar keer rond geweest
  if (!A.blijft) pakAfstand(f.rig, false);
  if (!e.schot.over) B.fx(f.x, GROND - 205, `${W.pijl[1].toUpperCase()} OP!`, "grijs");
  const x1 = f.x;
  await Promise.all([tween(220, (t) => { f.x = x1 + (x0 - x1) * t; }), naarPose(f, B.rustPose(e.wie), 220), B.g.s[e.doel].hp > 0 ? naarPose(d, B.rustPose(e.doel), 220) : null]);
  f.x = x0;
}

async function vluchtEnInslag(B, e, { f, d, dir, zone, look, V, begin }) {
  const groot = B.g.s[e.doel].grootte ?? 1, raak = e.raak, doel = { x: d.x - dir * (raak ? 12 + (groot - 1) * 30 : -10), y: GROND - hoogte(zone) - (raak ? 0 : zone === "benen" ? -30 : 44) };
  const hard = e.crit || e.graad === "voltreffer", o = { look, V, dir, hand: V.touw ? () => plekOp(f, f.rig.R.hand) : null };
  S.speel("zoef", { vol: 0.55, toon: V.snel > 1000 ? 1.25 : V.snel < 600 ? 0.75 : 1 });
  if (!raak) {
    // hij duikt net op tijd weg; het projectiel gaat over hem heen en komt achter hem neer
    const mis = wait((Math.abs(doel.x - begin.x) / V.snel) * 1000 - 240).then(() => { if (!B.actief()) return; B.hudBij(); return gevolg(B, e, { dir, zone, ontwijk: "duik", stap: 6 }); });
    const eind = { x: Math.max(20, Math.min(B.BREED - 20, d.x + dir * (90 + Math.random() * 60))), y: GROND - 2 };
    await vlieg(B, begin, eind, { ...o, via: doel });
    neer(B, eind, o); await mis; return;
  }
  // een kritieke treffer of voltreffer: het laatste stuk in slow motion
  await vlieg(B, begin, doel, { ...o, traag: hard });
  B.hudBij();                                            // pas nu gaat zijn leven omlaag
  if (hard) B.schud();
  const klank = V.val === "steekt" ? "inslag" : V.val === "breekt" ? "vlam" : "vuist", schampt = e.graad === "schampt";
  if (e.geblokt) { S.speel(klank, { vol: 0.7, toon: 1.2 }); }
  const gevolgd = gevolg(B, e, { dir, zone, klank });
  if (V.val === "breekt") brand(B, d, doel);
  else if (V.val === "steekt" && !schampt && (e.geblokt || zone !== "hoofd")) steekIn(d, { look, dir, zone, schild: e.geblokt });
  else afketsen(B, doel, o);
  await gevolgd;
}

// Neergekomen zonder iets te raken: een pijl steekt in de grond, een steen stuitert door, een pot breekt.
function neer(B, p, o) {
  if (o.V.val === "steekt") { S.speel("inslag", { vol: 0.4, toon: 0.8 }); B.vonken(p.x, p.y, STOF, 7, 0.6); return blijfLiggen(B, p, { ...o, hoek: 38 }); }
  if (o.V.val === "breekt") return brand(B, null, p);
  S.speel("vuist", { vol: 0.35, toon: 0.7 }); B.vonken(p.x, p.y, STOF, 8, 0.7);
  const e1 = { x: p.x + o.dir * 34, y: p.y };
  return vlieg(B, p, e1, { ...o, boog: 16, snel: 170 }).then(() => vlieg(B, e1, { x: e1.x + o.dir * 16, y: p.y }, { ...o, boog: 5, snel: 120 })).then(() => blijfLiggen(B, { x: e1.x + o.dir * 16, y: p.y - 3 }, { ...o, hoek: 0 }));
}
// Afgeketst: hij springt terug en valt voor zijn voeten.
function afketsen(B, p, o) {
  B.vonken(p.x, p.y, ["#fff", "#ffe6a0"], 6, 0.6);
  const eind = { x: p.x - o.dir * (26 + Math.random() * 20), y: GROND - 3 };
  return vlieg(B, p, eind, { ...o, boog: 34, snel: 210, tol: 2, spoor: false }).then(() => { S.speel("klik", { vol: 0.5, toon: 0.6 }); blijfLiggen(B, eind, { ...o, hoek: 4 }); });
}
// De pot breekt: scherven, een steekvlam, en het blijft nog even branden (om hem heen, of op de grond).
async function brand(B, d, p) {
  S.speel("vlam", { vol: 0.9 }); B.schud();
  B.vonken(p.x, p.y, ["#a8562e", "#8a4423", "#e0b060"], 10, 1.1); B.vonken(p.x, p.y, VUUR, 26, 1.5);
  B.vlammen(p.x, Math.min(p.y + 62, GROND + 4), { breed: 64, hoog: 130, ms: 480 }); B.vlammen(d?.x ?? p.x, GROND + 4, { breed: 92, hoog: d ? 130 : 90, ms: 1400 });
  for (let i = 0; i < 12 && B.actief(); i++) {
    const x = (d?.x ?? p.x) + (Math.random() - 0.5) * 44, y = GROND - 4 - (d ? Math.random() * 90 * (1 - i / 12) : 0);
    B.vonken(x, y - 12, i % 3 === 2 ? ["#6a6468", "#8a8488"] : VUUR, 4, 0.55); await wait(85);
  }
}
