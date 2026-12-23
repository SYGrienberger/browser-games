// Het beeld van een verhaalgebied (vanaf gebied 4): de regels (sjabloon.regels.js) met hoe het eruitziet en de scènes
// uit data/verhaal/<id>.js, afgespeeld door scene.js.
//   V          { aankomst, na: { n: scène na je eerste overwinning }, eind (na de baas), kreten (het publiek) }
//   bg         [per gevecht een achtergrond], of (n, save) => achtergrond; vrijBg: die van het vrije spel
//   einde      (save) => { titel, sub } van het eindscherm na de baas
import { erbijTekst, kistKnop, moveKnop } from "./kistregel.js";
import { verder, uitslagDood } from "./afloop.js";
import { vrijIntro, vrijUitslag } from "./gemeen.js";
import { speel } from "./scene.js";
import { kiesTegen } from "./sjabloon.regels.js";
import { itemVan } from "../../spel/inventaris.js";
import { esc } from "../../kern/dom.js";
import { bewaar } from "../../kern/opslag.js";
import { naarPose } from "../../kern/podium.js";

export function maakGebied(regels, { V, bg, vrijBg = bg[0], einde, kamp, ...rest }) {
  return {
    ...regels, thema: "vaandel", echtPubliek: false, ...rest, kamp,
    bg: typeof bg === "function" ? bg : (n) => bg[n] ?? vrijBg,
    publiekTekst: () => V.kreten[Math.floor(Math.random() * V.kreten.length)],
    async aankomst(ctx) {
      await Promise.all([speel(ctx, V.aankomst.slice(0, 1)), ctx.loop(ctx.f, 210, 2600)]); ctx.f.yaw = 28;
      await speel(ctx, V.aankomst.slice(1));
      await ctx.loop(ctx.f, kamp.x, 900); ctx.f.yaw = 28;
    },
    async intro(ctx) { return ctx.n === "vrij" ? vrijIntro(ctx) : ctx.standaardIntro(); },
    async uitslag(ctx, gewonnen) {
      const { save, n, F } = ctx;
      if (n === "vrij") return vrijUitslag(ctx, gewonnen);
      const T = kiesTegen(regels.verhaal[n], save), r = this.verwerk(save, n, ctx.uit), laatste = n === regels.verhaal.length - 1; bewaar();
      if (!gewonnen) return uitslagDood(ctx);
      const scene = r.eerste || r.einde ? [...(T.na ?? []), ...((laatste ? V.eind : V.na?.[n]) ?? [])] : [];
      if (scene.length) {
        ctx.V.vlug = false; ctx.verberg(); F.b.adem = true; naarPose(F.a, "staan", 500);
        await speel(ctx, scene);
        ctx.V.stop(); ctx.V.weg(); ctx.overslaan.remove();
      }
      const E = laatste && (r.eerste || r.einde) ? einde(save) : { titel: "OVERWINNING!" };
      ctx.uitslag({ titel: E.titel, sub: `${E.sub ? `${E.sub} · ` : ""}+${r.buit} sestertii${r.einde ? ` · LEGENDARISCH: ${esc(itemVan(r.einde).naam)}` : ""}${erbijTekst(r)}`, feest: r.baas ? 120 : 60, knoppen: [verder(), kistKnop(r, regels.id), moveKnop(r, regels.id)] });
    },
  };
}
