// Gebied 3: Castellum, het legerkamp van het Tiende Legioen. Je bent rekruut. Servius, Wulfric, je makker
// Decimus en de drilmeester, optio Rufus Tertius (data/verhaal/castellum.js). Tussendoor de twee keuzes: de
// nacht met de dief (na Wulfric) en de nacht met Odo (na Decimus). Aan het eind leg je de eed af.
import { STAD } from "../verhaal.js";
import { LEGER, AANKOMST_LEGER, GESTOLEN, DIEF, ODO, EED, SOLDATEN } from "../verhaal/castellum.js";
import { MAKKERS, romein, germaan, dief } from "../makkers.js";
import regels from "./castellum.regels.js";
import { legionair } from "../missies.js";
import { erbijTekst, kistKnop, moveKnop } from "./kistregel.js";
import { verder, uitslagDood } from "./afloop.js";
import { zegNa, maakKeuze, anderToneel, vrijIntro, vrijUitslag } from "./gemeen.js";
import { bewaar } from "../../kern/opslag.js";
import { wait } from "../../kern/dom.js";
import { naarPose, loop_, lookTegen } from "../../kern/podium.js";

const NACHT = "/bg/castellum-nacht.webp";
const { helm, wapen, schild, ...KLEREN } = STAD[2].uitrusting, VARRO = { ...STAD[2], uitrusting: KLEREN };      // zonder helm en wapen
const zonder = (T) => { const { helm: _h, schild: _s, wapen: _w, ...rest } = T.uitrusting; return lookTegen({ ...T, uitrusting: rest }); };

export default {
  ...regels,
  thema: "vaandel", sfeer: "bos", publiek: "HET KAMP", echtPubliek: false, baasTitel: "DE DRILMEESTER",
  kamp: {
    bg: "/bg/castellum-kamp.webp", sfeer: "bos", x: 420, pop: [556, 302],
    naam: () => "CASTELLUM · HET LEGERKAMP", kop: "WELKOM IN CASTELLUM",
    borden: { smid: [104, 150], training: [312, 140], kleermaker: [548, 118], restaurant: [412, 116] },
  },
  slot: "Word eerst kampioen van Noviomagus.",
  bg: (n) => `/bg/castellum-${["oefenveld", "hulptroepen", "wal", "hoofdkwartier"][n] ?? "oefenveld"}.webp`,
  publiekTekst: () => SOLDATEN[Math.floor(Math.random() * SOLDATEN.length)],

  // de eerste keer in het kamp: Varro ontvangt je en je leert je makkers kennen (kamp.js speelt dit af)
  async aankomst({ V, f, save, figuur, wijs, loop }) {
    const A = AANKOMST_LEGER, weg = (x) => { x.canvas.remove(); x.schaduw.remove(); };
    const m = figuur(lookTegen(VARRO), 700, -40);
    await Promise.all([V.zeg(A.poort), loop(f, 230, 2600), loop(m, 380, 2600)]);
    f.yaw = 28; m.yaw = -40;
    const varro = A.varro[save.keuzes.varro]; if (varro) await V.zeg(varro);
    wijs(["smid"]); await V.zeg(A.ijzer); wijs([]);
    m.yaw = 40; await V.zeg(A.tent);
    await loop(m, 760, 1500); weg(m);
    const R = romein(save), D = dief(save), [r, g, d] = [R, D, "decimus"].map((id, i) => figuur(zonder(MAKKERS[id]), 720 + i * 60, -40));
    await Promise.all([loop(r, 330, 1500), loop(g, 430, 1700), loop(d, 530, 1900)]);
    for (const x of [r, g, d]) x.yaw = -35;
    naarPose(r, "juich", 300); await V.zeg(A.romein[R]); naarPose(r, "staan", 300);
    await V.zeg(A.ziet[D]); await V.zeg(A.germaan[D]);
    naarPose(d, "borst", 300); await V.zeg(A.decimus); naarPose(d, "staan", 300);
    await V.zeg(A.weg);
    for (const x of [r, g, d]) x.yaw = 62;
    await Promise.all([r, g, d].map((x) => loop(x, 760, 1500)));
    for (const x of [r, g, d]) weg(x);
    await loop(f, this.kamp.x, 900); f.yaw = 28;
  },

  async intro(ctx) { return ctx.n === "vrij" ? vrijIntro(ctx) : ctx.standaardIntro(); },

  async uitslag(ctx, gewonnen) {
    const { save, n } = ctx;
    if (n === "vrij") return vrijUitslag(ctx, gewonnen);
    const r = this.verwerk(save, n, ctx.uit); bewaar();
    if (r.baas) return eed(ctx, r);
    if (!gewonnen) return uitslagDood(ctx);
    if (r.eerste) await [() => zegNa(ctx, GESTOLEN), nachtDief, nachtOdo][n](ctx);
    ctx.uitslag({ titel: "OVERWINNING!", sub: `+${r.buit} sestertii${erbijTekst(r)}`, feest: 60, knoppen: [verder(), kistKnop(r, "castellum"), moveKnop(r, "castellum")] });
  },
};

// wat hij na het gevecht zegt, en dan wordt het nacht achter de tenten
async function naarDeNacht(ctx) {
  const { F, V, T } = ctx;
  V.vlug = false; ctx.verberg();
  F.b.adem = true; naarPose(F.a, "staan", 500);
  for (const z of T.na) await V.zeg(z);
  await anderToneel(ctx, NACHT, [F.b]);
  F.a.x = ctx.breed / 2 - 110; F.a.yaw = 62;
}
const klaar = (ctx) => { ctx.V.stop(); ctx.V.weg(); ctx.overslaan.remove(); };

// ---- na Wulfric: de dief is je eigen makker
async function nachtDief(ctx) {
  const { save, V } = ctx, D = dief(save), midden = ctx.breed / 2;
  await naarDeNacht(ctx);
  const d = ctx.figuur(zonder(MAKKERS[D]), midden + 90, 40);
  await V.zeg(DIEF.nacht); await V.zeg(DIEF.ziet[D]);
  d.yaw = -40; await V.zeg(DIEF.zegt[D]); await V.zeg(DIEF.lamp);
  await maakKeuze(ctx, "dief", async (optie) => {
    if (optie === "dekken") { await wait(V.vlug ? 200 : 2600); d.yaw = 62; return loop_(d, ctx.breed + 120, 1500); }
    const w = ctx.figuur(lookTegen(legionair("Wacht", "gladius")), ctx.breed + 90, -62);
    await loop_(w, midden + 150, 1200); await wait(V.vlug ? 200 : 2200);
    w.yaw = d.yaw = 62; await Promise.all([loop_(w, ctx.breed + 150, 1500), loop_(d, ctx.breed + 90, 1500)]);
  });
  klaar(ctx);
}

// ---- na Decimus: Odo wil weg, de nacht voor de eed
async function nachtOdo(ctx) {
  const { V } = ctx, midden = ctx.breed / 2;
  await naarDeNacht(ctx);
  const o = ctx.figuur(lookTegen(ODO.mens), midden + 90, 40);
  await V.zeg(ODO.poort); o.yaw = -40; await V.zeg(ODO.ziet); await V.zeg(ODO.zegt);
  await maakKeuze(ctx, "odo", async (optie) => {
    if (optie === "helpen") { await wait(V.vlug ? 200 : 2200); o.yaw = 62; return loop_(o, ctx.breed + 120, 900); }
    const r = ctx.figuur(lookTegen({ ...LEGER[3], uitrusting: { ...LEGER[3].uitrusting, helm: undefined, schild: undefined } }), ctx.breed + 90, -62);
    await wait(V.vlug ? 200 : 1800); await loop_(r, midden + 170, 1300);
    await wait(V.vlug ? 200 : 2200); r.yaw = o.yaw = 62; await Promise.all([loop_(r, ctx.breed + 150, 1500), loop_(o, ctx.breed + 90, 1500)]);
  });
  klaar(ctx);
}

// ---- de drilmeester knielt: je legt de eed af, met je makkers erbij
async function eed(ctx, r) {
  const { save, F, V } = ctx, K = save.keuzes, x = F.a.x;
  V.vlug = false; ctx.verberg(); naarPose(F.a, "staan", 500);
  await V.zeg(EED.val); F.b.adem = true; await V.zeg(EED.rufus);
  if (K.odo === "melden") { const o = ctx.figuur(lookTegen(ODO.mens), -80, 62); await Promise.all([V.zeg(EED.odo.melden), loop_(o, Math.max(50, x - 90), 1500)]); }
  else if (K.odo) await V.zeg(EED.odo[K.odo]);
  const m = ctx.figuur(lookTegen(VARRO), ctx.breed + 80, -62), mx = Math.min(ctx.breed - 60, x + 130);
  await Promise.all([V.zeg(EED.varro), loop_(m, mx, 1700)]); m.x = mx; F.a.yaw = 40;
  naarPose(m, "borst", 300); await V.zeg(EED.eed); naarPose(m, "staan", 300);
  naarPose(F.a, "borst", 300); await V.zeg(EED.jij); naarPose(F.a, "staan", 300);
  const d = ctx.figuur(lookTegen(MAKKERS.decimus), -80, 62), g = ctx.figuur(lookTegen(MAKKERS[germaan(save)]), -150, 62);
  await Promise.all([V.zeg(EED.decimus), loop_(d, Math.max(100, x - 45), 1500), loop_(g, Math.max(20, x - 140), 1700)]);
  await V.zeg(EED.venen);
  if (EED.slot[K.dief]) await V.zeg(EED.slot[K.dief]);
  klaar(ctx);
  ctx.uitslag({
    titel: "SOLDAAT VAN ROME", sub: `Hoofdstuk IV: De Venen · +${r.buit} sestertii${erbijTekst(r)}`, feest: 120,
    knoppen: [verder(), kistKnop(r, "castellum"), moveKnop(r, "castellum")],
  });
}
