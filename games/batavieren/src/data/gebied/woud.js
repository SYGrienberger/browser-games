// Gebied 1: het woud. Eerst de proloog (naakt tegen de kale man), dan tegenstanders na elkaar
// en als laatste de baas, Gerulf Wolfshoofd. Wie hem verslaat, gaat met de ronselaar mee naar
// Noviomagus (gebied 2). Alle teksten staan in data/verhaal.js, wat je na elk gevecht kiest in
// data/keuzes.js. Je kamp is een dorpje aan de rivier; vrij spel kan na de proloog.
import { BOS, BAAS, RONSELAAR } from "../verhaal.js";
import regels from "./woud.regels.js";
import { POSES } from "../../spel/figuur.js";
import { bewaar } from "../../kern/opslag.js";
import { ga } from "../../kern/schermen.js";
import { wait, tween, ease } from "../../kern/dom.js";
import { doek } from "../../ui/onderdelen.js";
import { erbijTekst, kistKnop } from "./kistregel.js";
import { verhaalLadder, zegNa, maakKeuze, vrijIntro, vrijUitslag } from "./gemeen.js";
import { naarPose, loop_, lookTegen, lookSpeler, wisselLook } from "../../kern/podium.js";


// wie je tegenkomt en wat het oplevert staat in woud.regels.js (ook voor de server); hier het beeld
export default {
  ...regels,
  thema: "hout", sfeer: "bos", publiek: "???", echtPubliek: false, baasTitel: "DE BAAS VAN HET WOUD", baasNaam: "De baas van het woud",
  // het dorpje aan de rivier, een halve dag lopen van Noviomagus
  kamp: {
    bg: "/bg/dorpje.webp", sfeer: "bos", x: 345,
    naam: () => "HET DORPJE · AAN DE RIVIER", kop: "WELKOM IN HET DORPJE",
    borden: { smid: [84, 146], training: [465, 140], kleermaker: [578, 128], restaurant: [263, 150] },
    // staand: welk stukje van het kamp de tegel van een plek toont (anders rond het bordje)
    beeld: { smid: [70, 180], training: [462, 185], kleermaker: [590, 170], restaurant: [263, 195] },
  },
  // bij elk gevecht de plek waar het verhaal is: bosrand, stropersplek, kamp van de deserteur, rovershol
  bg: (n) => `/bg/${["bosrand", "stroper", "deserteur", "rovershol"][n] ?? "bos1"}.webp`,
  ladder(save) { return verhaalLadder(this, save); },
  // het woud zegt de struiken wat als het "publiek" reageert
  publiekTekst: () => BOS.struiken[Math.floor(Math.random() * BOS.struiken.length)],

  async intro(ctx) {
    if (ctx.n === 0) return prolooggevecht(ctx);
    if (ctx.n === "vrij") return vrijIntro(ctx);
    return ctx.standaardIntro();
  },

  async uitslag(ctx, gewonnen) {
    const { save, n } = ctx;
    if (n === 0) return bosEinde(ctx, gewonnen);
    if (n === "vrij") return vrijUitslag(ctx, gewonnen);
    const r = this.verwerk(save, n, ctx.uit);
    if (r.baas) return baasEinde(ctx, r);
    bewaar();
    const schuif = gewonnen && r.eerste ? await zegNa(ctx) : "";
    const verder = this.volgende(save);
    ctx.uitslag({
      titel: gewonnen ? "OVERWINNING!" : "VERSLAGEN", sub: gewonnen ? `+${r.buit} sestertii${erbijTekst(r)}${achter(schuif)}` : "Je kruipt terug naar het kamp: +3 sestertii", feest: gewonnen ? 50 : 0,
      knoppen: [
        gewonnen && r.eerste && verder != null ? ["⚔ Verder het woud in", () => ga("gevecht", "woud", verder), true] : null,
        // verloren, of een gevecht (bv. de baas) dat je al eerder won: meteen nog een keer
        !gewonnen || !r.eerste ? ["⚔ Nog een keer", () => ga("gevecht", "woud", n), true] : null,
        ["🗺 Naar de kaart", () => ga("reis")],
        ["⛺ Naar het kamp", () => ga("kamp", "woud")],
      ],
    });
  },
};

const achter = (schuif) => (schuif ? ` · ${schuif}` : "");      // wat je keuze met de meter deed
const LOMPEN = { boven: { id: "mouwloos", kleur: "#7a6a52", trim: "#5a4a3a" }, onder: { id: "lendendoek", kleur: "#6a5a42" } };

// ---- de proloog: wakker in het bos, de kale man komt eraan in jouw kleren
async function prolooggevecht(ctx) {
  const { F, V, plek } = ctx;
  ctx.verberg();
  F.a.x = plek("a"); F.a.val = 1; F.a.adem = false;
  await wait(500);
  await V.zeg(BOS.opstaan);
  await Promise.all([tween(900, (t) => { F.a.val = 1 - ease(t); }), naarPose(F.a, "uitpuffen", 600)]);
  F.a.adem = true; naarPose(F.a, "staan", 500);
  await Promise.all([V.zeg(BOS.kaleman), loop_(F.b, plek("b"), 1800)]);
  F.b.x = plek("b");
  await V.zeg(BOS.tuniek); await V.zeg(BOS.sandalen);
  naarPose(F.b, "borst", 300); await V.zeg(BOS.roep); naarPose(F.b, "staan", 300);
  await V.zeg(BOS.vechten);
  ctx.toon();
  F.a.x = plek("a"); F.a.val = 0; F.a.adem = true; F.b.x = plek("b"); F.a.pose = structuredClone(POSES.staan); F.b.pose = structuredClone(POSES.staan);
  await ctx.aankondiging("VECHT!", "met je blote vuisten", 1100);
}

// ---- na het gevecht in het bos: kleren terug, of opnieuw wakker worden
async function bosEinde(ctx, gewonnen) {
  const { save, F, V, T, stage } = ctx;
  V.vlug = false; ctx.verberg();
  const r = regels.verwerk(save, 0, ctx.uit); bewaar();
  if (!gewonnen) {
    await V.zeg(BOS.zwart);
    doek(stage, false).dicht(); await wait(1350);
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
  await V.zeg(BOS.regel);
  await V.zeg(BOS.lompen);
  // met of zonder lompen: hij rent hoe dan ook het bos in
  const schuif = await maakKeuze(ctx, "hrodulf", async (optie) => {
    if (optie === "lompen") { wisselLook(b, lookTegen({ ...T, uitrusting: LOMPEN })); await wait(V.vlug ? 300 : 2600); }
    b.yaw = 62; await loop_(b, ctx.breed + 120, 1300);
  });
  wisselLook(F.a, lookSpeler());
  ctx.vonken(F.a.x, 218, ["#3f8f46", "#d9b44a", "#fff"], 18, 1.2);
  naarPose(F.a, "juich", 300);
  await V.zeg(BOS.kleren);
  naarPose(F.a, "staan", 400);
  await V.zeg(BOS.kamp);
  await V.zeg(BOS.dreiging);
  V.stop(); V.weg(); ctx.overslaan.remove();
  ctx.uitslag({ titel: "HOOFDSTUK I", sub: `Het woud · +${r.buit} sestertii${achter(schuif)}`, knoppen: [["Naar het dorpje", () => ga("kamp", "woud"), true]] });
}

// ---- de baas is verslagen: jij beslist over hem; de toeschouwer in de struiken blijkt een ronselaar
async function baasEinde(ctx, r) {
  const { save, F, V, T } = ctx;
  save.plek = "woud"; bewaar();      // de beloning is al verwerkt (regels.verwerk)
  V.vlug = false; ctx.verberg();
  naarPose(F.a, "staan", 500);
  await V.zeg(BAAS.val);
  F.b.adem = true; await V.zeg(BAAS.gerulf); F.b.adem = false;
  const schuif = await maakKeuze(ctx, "gerulf");
  await V.zeg(BAAS.stil);
  const c = ctx.figuur(RONSELAAR, ctx.breed + 80, -62);
  await V.zeg(BAAS.applaus);
  const cx = Math.min(ctx.breed - 80, F.a.x + 150);
  await Promise.all([V.zeg(BAAS.ronselaar), loop_(c, cx, 1700)]);
  c.x = cx;
  const lucius = BAAS.lucius[save.keuzes.lucius];     // (een oude save heeft die keuze nog niet)
  if (lucius) await V.zeg(lucius);
  await V.zeg(BAAS.naam);
  naarPose(c, "juich", 300); await V.zeg(BAAS.bod1); naarPose(c, "staan", 300);
  await V.zeg(BAAS.bod2);
  V.stop(); V.weg(); ctx.overslaan.remove();
  ctx.uitslag({
    titel: "HOOFDSTUK II", sub: `De arena van Noviomagus · +${T.beloning} sestertii${erbijTekst(r)}${achter(schuif)}`, feest: 60,
    knoppen: [["Volg de ronselaar naar Noviomagus", () => ga("reis", "noviomagus"), true], kistKnop(r, "woud")],
  });
}
