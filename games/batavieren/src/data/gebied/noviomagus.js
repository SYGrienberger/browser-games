// Gebied 2: Noviomagus. De arena opent als de baas van het woud verslagen is. Het verhaal: Titus,
// Gaius, Marcus en de kampioen Ursus de Beer (data/verhaal.js, STAD). Je kamp is een hoek van de
// drukke markt, vlak bij de arena. Al na Titus kun je hier eindeloos vrij spelen.
import { STAD, STADEINDE, PUBLIEKSMAN, RONSELAAR, AANKOMST } from "../verhaal.js";
import regels from "./noviomagus.regels.js";
import { erbijTekst, kistKnop } from "./kistregel.js";
import { verhaalLadder, zegNa, vrijIntro, vrijUitslag } from "./gemeen.js";
import { bewaar } from "../../kern/opslag.js";
import { ga } from "../../kern/schermen.js";
import { esc } from "../../kern/dom.js";
import { naarPose, loop_, lookTegen } from "../../kern/podium.js";


// wie je tegenkomt en wat het oplevert staat in noviomagus.regels.js (ook voor de server); hier het beeld
export default {
  ...regels,
  thema: "vaandel", sfeer: "arena", publiek: "PUBLIEK", echtPubliek: true, baasTitel: "DE KAMPIOEN", baasNaam: "De kampioen van de arena",
  // je kamp: een hoek van de markt, tussen de smid en de kleermaker
  kamp: {
    bg: "/bg/stad1.webp", sfeer: "arena", x: 420,
    naam: () => "NOVIOMAGUS · DE MARKT", kop: "WELKOM IN NOVIOMAGUS",
    borden: { smid: [104, 150], training: [312, 140], kleermaker: [548, 118], restaurant: [412, 116] },
  },
  slot: "Versla eerst de baas van het woud.",
  bg: (n) => (n === 3 ? "/bg/arena2.webp" : "/bg/arena1.webp"),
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
    const { save, T, F, plek } = ctx;
    if (ctx.n === "vrij") { ctx.roep("Het publiek van Noviomagus joelt!"); return vrijIntro(ctx); }
    if (ctx.n === this.stand(save) || T.baas) return ctx.standaardIntro();     // eerste keer (of de kampioen): het verhaal
    ctx.groot(`${esc(save.ch.naam.toUpperCase())}<small>tegen</small>${esc(T.naam.toUpperCase())}<small>${esc(T.titel)}</small>`, "14px");
    await Promise.all([ctx.loop(F.a, plek("a"), 1300), ctx.loop(F.b, plek("b"), 1300)]);
    await ctx.wacht(700);
    ctx.roep("Het publiek van Noviomagus joelt!");
    await ctx.aankondiging("VECHT!", "", 800, 30);
  },

  async uitslag(ctx, gewonnen) {
    const { save, n } = ctx;
    if (n === "vrij") return vrijUitslag(ctx, gewonnen);
    const r = this.verwerk(save, n, ctx.uit); bewaar();
    if (r.baas) return kampioen(ctx, r);
    if (gewonnen && r.eerste) await zegNa(ctx, n === 0 ? PUBLIEKSMAN : null);
    const verder = this.volgende(save);
    ctx.uitslag({
      titel: gewonnen ? "OVERWINNING!" : "VERSLAGEN",
      sub: gewonnen ? `+${r.buit - r.bonus} sestertii${r.bonus ? ` · +${r.bonus} van het publiek` : ""}${erbijTekst(r)}` : "Het publiek heeft medelijden: +5 sestertii",
      feest: gewonnen ? 80 : 0,
      knoppen: [
        gewonnen && r.eerste && verder != null ? [`⚔ Volgende: ${STAD[verder].naam}`, () => ga("gevecht", "noviomagus", verder), true] : null,
        !gewonnen || !r.eerste ? ["⚔ Nog een keer", () => ga("gevecht", "noviomagus", n), true] : null,
        ["⛺ Naar het kamp", () => ga("kamp", "noviomagus")],
        ["🗺 Naar de kaart", () => ga("reis")],
      ],
    });
  },
};

// ---- de kampioen valt; de ronselaar komt de arena in, met de centurio die je oproept voor het leger
async function kampioen(ctx, r) {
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
  await V.zeg(STADEINDE.ronselaar2); naarPose(c, "staan", 300); naarPose(F.a, "staan", 300);
  // Varro komt van de andere kant, zonder helm en wapen; Ursus ligt daar nog in het zand
  const { helm, wapen, schild, ...kleren } = STAD[2].uitrusting, m = ctx.figuur(lookTegen({ ...STAD[2], uitrusting: kleren }), ctx.breed + 80, -62);
  const mx = Math.min(ctx.breed - 70, F.a.x + 140);
  await Promise.all([V.zeg(STADEINDE.varro), loop_(m, mx, 1700)]);
  m.x = mx; F.a.yaw = 40; naarPose(m, "rust", 300);
  const op = STADEINDE.opVarro[save.keuzes.varro];     // (een oude save heeft die keuze nog niet)
  if (op) await V.zeg(op);
  await V.zeg(STADEINDE.oproep); await V.zeg(STADEINDE.ijzer);
  await V.zeg(STADEINDE.slot);
  V.stop(); V.weg(); ctx.overslaan.remove();
  ctx.uitslag({
    titel: "KAMPIOEN!", sub: `Hoofdstuk III, Castellum, volgt later · +${r.buit} sestertii${erbijTekst(r)}`, feest: 120,
    knoppen: [["⛺ Naar het kamp", () => ga("kamp", "noviomagus"), true], kistKnop(r, "noviomagus"), ["🗺 Naar de kaart", () => ga("reis")]],
  });
}
