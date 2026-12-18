// Gebied 2: Noviomagus. De arena opent als de baas van het woud verslagen is. Het verhaal: Titus,
// Gaius, Marcus en de kampioen Ursus de Beer (data/verhaal.js, STAD). Je kamp is een hoek van de
// drukke markt, vlak bij de arena. Al na Titus kun je hier eindeloos vrij spelen.
import { STAD, STADEINDE, RONSELAAR, AANKOMST } from "../verhaal.js";
import { vrijTegen } from "../vrijspel.js";
import { verhaalLadder, zegNa, vrijIntro, vrijUitslag } from "./gemeen.js";
import { bewaar } from "../../kern/opslag.js";
import { ga } from "../../kern/schermen.js";
import { esc } from "../../kern/dom.js";
import { naarPose, loop_ } from "../../kern/podium.js";

const v = (save) => save.voortgang.noviomagus;     // aantal verhaalgevechten gewonnen (STAD.length = kampioen)

export default {
  id: "noviomagus",
  thema: "vaandel", sfeer: "arena", publiek: "PUBLIEK", echtPubliek: true, baasTitel: "DE KAMPIOEN", baasNaam: "De kampioen van de arena",
  // je kamp: een hoek van de markt, tussen de smid en de kleermaker
  kamp: {
    bg: "/bg/stad1.webp", sfeer: "arena", x: 420,
    naam: () => "NOVIOMAGUS · DE MARKT", kop: "WELKOM IN NOVIOMAGUS",
    borden: { smid: [104, 150], training: [312, 140], kleermaker: [548, 118], restaurant: [412, 116] },
  },
  verhaal: STAD, stand: v,
  open: (save) => save.voortgang.woud >= 4,
  slot: "Versla eerst de baas van het woud.",
  klaar: (save) => v(save) >= STAD.length,
  // vrij spel: gladiatoren ongeveer zo sterk als Gerulf Wolfshoofd, de baas van het woud
  vrij: { niveau: { hp: 72, sta: 60, kracht: 4, beh: 4, pantser: 1, charisma: 4 }, beloning: 36 },
  vrijOpen: (save) => v(save) >= 1,
  // de arena wordt groter naarmate je verder komt
  baan: (save, n) => (n === "vrij" ? 11 : [9, 11, 11, 13][n] ?? 11),
  bg: (n) => (n === 3 ? "/bg/arena2.webp" : "/bg/arena1.webp"),
  tegen(save, n) { return n === "vrij" ? vrijTegen(save, this) : STAD[n]; },
  volgende: (save) => (v(save) < STAD.length ? v(save) : null),
  ladder(save) { return verhaalLadder(this, save); },

  // de eerste keer in de stad: je loopt met de ronselaar de markt op (kamp.js speelt dit af)
  async aankomst({ V, f, figuur, wijs, loop }) {
    const r = figuur(RONSELAAR, -150, 28);
    await Promise.all([V.zeg(AANKOMST.poort), loop(f, 300, 2600), loop(r, 180, 2600)]);
    await V.zeg(AANKOMST.markt);
    r.yaw = 40; f.yaw = -28;
    naarPose(r, "borst", 300); await V.zeg(AANKOMST.r1); naarPose(r, "staan", 300);
    r.yaw = -50; wijs(["smid", "kleermaker"]); await V.zeg(AANKOMST.r2);
    r.yaw = 10; wijs([]); naarPose(r, "juich", 300); await V.zeg(AANKOMST.r3); naarPose(r, "staan", 300);
    wijs([]); r.yaw = 62; await Promise.all([V.zeg(AANKOMST.weg), loop(r, 760, 2400)]);
    r.canvas.remove(); r.schaduw.remove();
    await loop(f, this.kamp.x, 900); f.yaw = 28;
  },

  async intro(ctx) {
    const { save, T, F, g, vakX } = ctx;
    if (ctx.n === "vrij") { ctx.roep("Het publiek van Noviomagus joelt!"); return vrijIntro(ctx); }
    if (ctx.n === v(save) || T.baas) return ctx.standaardIntro();     // eerste keer (of de kampioen): het verhaal
    ctx.groot(`${esc(save.ch.naam.toUpperCase())}<small>tegen</small>${esc(T.naam.toUpperCase())}<small>${esc(T.titel)}</small>`, "14px");
    await Promise.all([ctx.loop(F.a, vakX(g.a.x, "a"), 1300), ctx.loop(F.b, vakX(g.b.x, "b"), 1300)]);
    await ctx.wacht(700);
    ctx.roep("Het publiek van Noviomagus joelt!");
    await ctx.aankondiging("VECHT!", "", 800, 30);
  },

  async uitslag(ctx, gewonnen) {
    const { save, T, g, n } = ctx;
    const bonus = gewonnen ? Math.max(0, Math.round(g.publiek / 10)) : 0;
    if (n === "vrij") return vrijUitslag(ctx, gewonnen, bonus);
    const eerste = n === v(save);
    if (gewonnen && T.baas && eerste) return kampioen(ctx, bonus);
    if (gewonnen && eerste) await zegNa(ctx);
    const buit = gewonnen ? (eerste ? T.beloning : Math.round(T.beloning / 2)) + bonus : 5;
    save.goud += buit;
    if (gewonnen) { save.winst++; if (eerste) save.voortgang.noviomagus++; } else save.verlies++;
    bewaar();
    const verder = this.volgende(save);
    ctx.uitslag({
      titel: gewonnen ? "OVERWINNING!" : "VERSLAGEN",
      sub: gewonnen ? `+${buit - bonus} sestertii${bonus ? ` · +${bonus} van het publiek` : ""}` : "Het publiek heeft medelijden: +5 sestertii",
      feest: gewonnen ? 80 : 0,
      knoppen: [
        gewonnen && eerste && verder != null ? [`⚔ Volgende: ${STAD[verder].naam}`, () => ga("gevecht", "noviomagus", verder), true] : null,
        !gewonnen || !eerste ? ["⚔ Nog een keer", () => ga("gevecht", "noviomagus", n), true] : null,
        ["⛺ Naar het kamp", () => ga("kamp", "noviomagus")],
        ["🗺 Naar de kaart", () => ga("reis")],
      ],
    });
  },
};

// ---- de kampioen valt; de ronselaar komt de arena in
async function kampioen(ctx, bonus) {
  const { save, F, V, T } = ctx;
  V.vlug = false; ctx.verberg();
  naarPose(F.a, "staan", 500);
  await V.zeg(STADEINDE.val);
  await V.zeg(STADEINDE.stil);
  F.b.adem = true;
  await V.zeg(STADEINDE.ursus);
  const c = ctx.figuur(RONSELAAR, -80, 62);
  const cx = Math.max(80, F.a.x - 130);
  await Promise.all([V.zeg(STADEINDE.ronselaar1), loop_(c, cx, 1600)]);
  c.x = cx;
  naarPose(c, "juich", 300); naarPose(F.a, "juich", 300);
  await V.zeg(STADEINDE.ronselaar2);
  V.stop(); V.weg(); ctx.overslaan.remove();
  save.goud += T.beloning + bonus; save.winst++; save.voortgang.noviomagus = STAD.length; bewaar();
  ctx.uitslag({
    titel: "KAMPIOEN!", sub: `Noviomagus ligt aan je voeten · +${T.beloning + bonus} sestertii`, feest: 120,
    knoppen: [["⛺ Naar het kamp", () => ga("kamp", "noviomagus"), true], ["🗺 Naar de kaart", () => ga("reis")]],
  });
}
