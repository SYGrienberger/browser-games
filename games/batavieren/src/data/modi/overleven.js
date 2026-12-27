// Spelmodus overleven: golf na golf, zonder tussendoor te genezen (je krijgt een kwart van je leven
// terug). Elke golf is sterker; elke vierde golf komen er twee tegelijk. Hoe ver je komt, blijft
// staan als record. De regels (wie, wat het oplevert) staan in overleven.regels.js; hier het beeld.
import { overlevenRegels, overleefStand as stand, golfVan as golf } from "./overleven.regels.js";
import { bewaar } from "../../kern/opslag.js";
import { erbijTekst, kistKnop, moveKnop } from "../gebied/kistregel.js";
import { verder, uitslagDood } from "../gebied/afloop.js";
import { levenNu } from "../../spel/reizen.js";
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
      const { save } = ctx, S = stand(save);
      const r = R.verwerk(save, ctx.uit); bewaar();
      if (gewonnen) {
        const { hp, max } = levenNu(save);
        return ctx.uitslag({
          titel: `GOLF ${r.golf} OVERLEEFD`, r, sub: `+${r.buit} sestertii · je leven: ${hp}/${max}${erbijTekst(r)}`, feest: 30,
          // weglopen is stoppen: op reis naar een andere plek begint het opnieuw (spel/reizen.js: kom)
          knoppen: [["⚔ Kies een kracht en vecht door", () => ga("ontmoeting", G.id, { modus: "overleven" }), true], verder(false), kistKnop(r, G.id), moveKnop(r, G.id)],
        });
      }
      uitslagDood(ctx, `Je haalde golf ${r.golf} (record: golf ${S.beste}). `);
    },
  };
}
