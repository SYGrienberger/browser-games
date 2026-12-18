// Gebied 1: het woud. Eerst de proloog (naakt tegen de kale man), dan tegenstanders na elkaar
// en als laatste de baas, Gerulf Wolfshoofd. Wie hem verslaat, gaat met de ronselaar mee naar
// Noviomagus (gebied 2). Alle teksten staan in data/verhaal.js. Het kamp van je stam ligt hier
// aan de rivier; vrij spel kan na de proloog.
import { BOS, BAAS, WOUD, bosman, RONSELAAR } from "../verhaal.js";
import { lookUitrusting } from "../../spel/winkel.js";
import { POSES } from "../../spel/figuur.js";
import { bewaar } from "../../kern/opslag.js";
import { ga } from "../../kern/schermen.js";
import { el, wait, tween, ease } from "../../kern/dom.js";
import { verhaalLadder, zegNa, vrijIntro, vrijUitslag } from "./gemeen.js";
import { vrijTegen } from "../vrijspel.js";
import { naarPose, loop_, lookTegen, lookSpeler, wisselLook } from "../../kern/podium.js";

const v = (save) => save.voortgang.woud;      // volgende gevecht; WOUD.length = baas verslagen

export default {
  id: "woud",
  thema: "hout", sfeer: "bos", publiek: "???", echtPubliek: false, baasTitel: "DE BAAS VAN HET WOUD", baasNaam: "De baas van het woud",
  // het kamp van je stam, aan de rivier
  kamp: {
    bg: "/bg/kamp1.webp", sfeer: "bos", x: 262,
    naam: (save) => `KAMP VAN ${save.ch.naam.toUpperCase()}`, kop: "WELKOM IN HET KAMP",
    borden: { smid: [118, 176], training: [452, 196], kleermaker: [540, 150], restaurant: [345, 146] },
    // staand: welk stukje van het kamp de tegel van een plek toont (anders rond het bordje)
    beeld: { training: [80, 200] },
  },
  verhaal: WOUD, herhaal: 1,                          // de proloog (0) speel je niet opnieuw
  stand: v,
  open: () => true,
  klaar: (save) => v(save) >= WOUD.length,
  // vrij spel: vechters uit het woud, ongeveer zo sterk als Ansgar en Lucius
  vrij: { niveau: { hp: 54, sta: 55, kracht: 4, beh: 5, pantser: 0, charisma: 2 }, beloning: 12 },
  vrijOpen: (save) => v(save) >= 1,
  baan: (save, n) => (n === "vrij" ? 11 : WOUD[n]?.baas ? 11 : 9),       // de baas vecht op een grote open plek
  bg: (n) => (n === 2 || n === 0 ? "/bg/bos2.webp" : "/bg/bos1.webp"),
  tegen(save, n) {
    if (n === "vrij") return vrijTegen(save, this);
    return n === 0 ? { ...bosman(save, (aan) => lookUitrusting(save, aan)), naakt: true, vakken: { a: 2, b: 6 } } : WOUD[n];
  },
  volgende: (save) => (v(save) < WOUD.length ? v(save) : null),
  ladder(save) { return verhaalLadder(this, save); },
  // het woud zegt de struiken wat als het "publiek" reageert
  publiekTekst: () => BOS.struiken[Math.floor(Math.random() * BOS.struiken.length)],

  async intro(ctx) {
    if (ctx.n === 0) return prolooggevecht(ctx);
    if (ctx.n === "vrij") return vrijIntro(ctx);
    return ctx.standaardIntro();
  },

  async uitslag(ctx, gewonnen) {
    const { save, n, T } = ctx;
    if (n === 0) return bosEinde(ctx, gewonnen);
    if (n === "vrij") return vrijUitslag(ctx, gewonnen);
    const eerste = n === v(save);
    if (gewonnen && T.baas && eerste) return baasEinde(ctx);
    if (gewonnen && eerste) await zegNa(ctx);
    const buit = gewonnen ? (eerste ? T.beloning : Math.round(T.beloning / 2)) : 3;
    save.goud += buit;
    if (gewonnen) { save.winst++; if (eerste) save.voortgang.woud++; } else save.verlies++;
    bewaar();
    const verder = this.volgende(save);
    ctx.uitslag({
      titel: gewonnen ? "OVERWINNING!" : "VERSLAGEN", sub: gewonnen ? `+${buit} sestertii` : "Je kruipt terug naar het kamp: +3 sestertii", feest: gewonnen ? 50 : 0,
      knoppen: [
        gewonnen && eerste && verder != null ? ["⚔ Verder het woud in", () => ga("gevecht", "woud", verder), true] : null,
        // verloren, of een gevecht (bv. de baas) dat je al eerder won: meteen nog een keer
        !gewonnen || !eerste ? ["⚔ Nog een keer", () => ga("gevecht", "woud", n), true] : null,
        ["🗺 Naar de kaart", () => ga("reis")],
        ["⛺ Naar het kamp", () => ga("kamp", "woud")],
      ],
    });
  },
};

// ---- de proloog: wakker in het bos, de kale man komt eraan in jouw kleren
async function prolooggevecht(ctx) {
  const { F, g, V, vakX } = ctx;
  ctx.verberg();
  F.a.x = vakX(g.a.x, "a"); F.a.val = 1; F.a.adem = false;
  await wait(500);
  await V.zeg(BOS.opstaan);
  await Promise.all([tween(900, (t) => { F.a.val = 1 - ease(t); }), naarPose(F.a, "uitpuffen", 600)]);
  F.a.adem = true; naarPose(F.a, "staan", 500);
  await Promise.all([V.zeg(BOS.kaleman), loop_(F.b, vakX(g.b.x, "b"), 1800)]);
  F.b.x = vakX(g.b.x, "b");
  await V.zeg(BOS.tuniek); await V.zeg(BOS.sandalen);
  naarPose(F.b, "borst", 300); await V.zeg(BOS.roep); naarPose(F.b, "staan", 300);
  await V.zeg(BOS.vechten);
  ctx.toon();
  F.a.x = vakX(g.a.x, "a"); F.a.val = 0; F.a.adem = true; F.b.x = vakX(g.b.x, "b"); F.a.pose = structuredClone(POSES.staan); F.b.pose = structuredClone(POSES.staan);
  await ctx.aankondiging("VECHT!", "met je blote vuisten", 1100);
}

// ---- na het gevecht in het bos: kleren terug, of opnieuw wakker worden
async function bosEinde(ctx, gewonnen) {
  const { save, F, V, T, stage } = ctx;
  V.vlug = false; ctx.verberg();
  if (!gewonnen) {
    await V.zeg(BOS.zwart);
    const zwart = el("div", { className: "zwart" }); zwart.style.opacity = 0; stage.append(zwart);
    await wait(50); zwart.style.opacity = 1; await wait(1300);
    await V.zeg(BOS.opnieuw);
    V.stop(); ctx.overslaan.remove();
    return ctx.uitslag({ knoppen: [["⚔ Nog een keer", () => ga("gevecht", "woud", 0), true]] });
  }
  const b = F.b; b.adem = true;
  naarPose(F.a, "staan", 500);
  await V.zeg(BOS.vlucht);
  await tween(700, (t) => { b.val = 1 - ease(t); }); b.pose = structuredClone(POSES.staan);
  wisselLook(b, lookTegen({ ...T, uitrusting: {} }));
  ctx.vonken(b.x, 218, ["#3f8f46", "#d9b44a", "#e4dcc6"], 18, 1.2);
  await wait(400);
  b.yaw = 62;
  await Promise.all([V.zeg(BOS.weg), loop_(b, ctx.breed + 120, 1300)]);
  wisselLook(F.a, lookSpeler());
  ctx.vonken(F.a.x, 218, ["#3f8f46", "#d9b44a", "#fff"], 18, 1.2);
  naarPose(F.a, "juich", 300);
  await V.zeg(BOS.kleren);
  naarPose(F.a, "staan", 400);
  await V.zeg(BOS.kamp);
  await V.zeg(BOS.dreiging);
  V.stop(); V.weg(); ctx.overslaan.remove();
  save.goud += T.beloning; save.verhaal = "klaar"; save.voortgang.woud = Math.max(v(save), 1); bewaar();
  ctx.uitslag({ titel: "HOOFDSTUK I", sub: `Het woud · +${T.beloning} sestertii`, knoppen: [["Naar het kamp", () => ga("kamp", "woud"), true]] });
}

// ---- de baas is dood; de toeschouwer in de struiken blijkt een ronselaar
async function baasEinde(ctx) {
  const { save, F, V, T } = ctx;
  V.vlug = false; ctx.verberg();
  naarPose(F.a, "staan", 500);
  await V.zeg(BAAS.dood);
  await V.zeg(BAAS.stil);
  const c = ctx.figuur(RONSELAAR, ctx.breed + 80, -62);
  await V.zeg(BAAS.applaus);
  const cx = Math.min(ctx.breed - 80, F.a.x + 150);
  await Promise.all([V.zeg(BAAS.ronselaar), loop_(c, cx, 1700)]);
  c.x = cx;
  naarPose(c, "juich", 300); await V.zeg(BAAS.bod1); naarPose(c, "staan", 300);
  await V.zeg(BAAS.bod2);
  V.stop(); V.weg(); ctx.overslaan.remove();
  save.goud += T.beloning; save.winst++; save.voortgang.woud = WOUD.length; save.plek = "woud"; bewaar();
  ctx.uitslag({
    titel: "HOOFDSTUK II", sub: `De arena van Noviomagus · +${T.beloning} sestertii`, feest: 60,
    knoppen: [["Volg de ronselaar naar Noviomagus", () => ga("reis", "noviomagus"), true]],
  });
}
