// Spelmodus overleven: golf na golf, zonder tussendoor te genezen (je krijgt een kwart van je leven
// terug). Elke golf is sterker; elke vierde golf komen er twee tegelijk. Hoe ver je komt, blijft
// staan als record. De regels (wie, wat het oplevert) staan in overleven.regels.js; hier het beeld.
import { overlevenRegels, overleefStand as stand, golfVan as golf } from "./overleven.regels.js";
import { bewaar } from "../../kern/opslag.js";
import { erbijTekst, kistKnop } from "../gebied/kistregel.js";
import { ga } from "../../kern/schermen.js";

export function overleven(G) {
  const R = overlevenRegels(G);
  return {
    ...R,
    titel: (save) => `OVERLEVEN · GOLF ${golf(save)}`,
    async intro(ctx) {
      const { save } = ctx, k = golf(save);
      await Promise.all(Object.keys(ctx.F).map((id) => ctx.loop(ctx.F[id], ctx.plek(id), 1200)));
      await ctx.aankondiging(`GOLF ${k}`, k % 4 === 0 ? "Twee tegelijk!" : stand(save).beste ? `Record: golf ${stand(save).beste}` : "Hoe lang hou jij het vol?", 1200, 10);
    },
    uitslag(ctx, gewonnen) {
      const { save, g } = ctx, S = stand(save), ik = g.s.a;
      const r = R.verwerk(save, ctx.uit); bewaar();
      if (gewonnen) {
        return ctx.uitslag({
          titel: `GOLF ${r.golf} OVERLEEFD`, sub: `+${r.buit} sestertii · je leven: ${S.run.hp}/${ik.maxHp}${erbijTekst(r)}`, feest: 30,
          knoppen: [["⚔ Volgende golf", () => ga("gevecht", G.id, { modus: "overleven" }), true], ["⛺ Stoppen", () => { S.run = null; bewaar(); ga("kamp", G.id); }], kistKnop(r, G.id)],
        });
      }
      ctx.uitslag({
        titel: "GEVALLEN", sub: `Je haalde golf ${r.golf} · record: golf ${S.beste}`,
        knoppen: [["⚔ Opnieuw", () => ga("gevecht", G.id, { modus: "overleven" }), true], ["⛺ Naar het kamp", () => ga("kamp", G.id)]],
      });
    },
  };
}
