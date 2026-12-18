// Spelmodus overleven: golf na golf, zonder tussendoor te genezen (je krijgt een kwart van je leven
// terug). Elke golf is sterker; elke vierde golf komen er twee tegelijk. Hoe ver je komt, blijft
// staan als record. save.overleven = { beste, run: { golf, hp } | null }.
import { golfVijanden, GOLF_BELONING, HERSTEL } from "./golven.js";
import { bewaar } from "../../kern/opslag.js";
import { ga } from "../../kern/schermen.js";

export function overleven(G) {
  const stand = (save) => (save.overleven ??= { beste: 0, run: null });
  const golf = (save) => stand(save).run?.golf ?? 1;
  return {
    tegen: (save) => golfVijanden(G, golf(save))[0],
    ploeg: (save) => ({ vijanden: golfVijanden(G, golf(save)), speler: stand(save).run?.hp != null ? { hp: stand(save).run.hp } : {} }),
    titel: (save) => `OVERLEVEN · GOLF ${golf(save)}`,
    async intro(ctx) {
      const { save } = ctx, k = golf(save);
      await Promise.all(Object.keys(ctx.F).map((id) => ctx.loop(ctx.F[id], ctx.plek(id), 1200)));
      await ctx.aankondiging(`GOLF ${k}`, k % 4 === 0 ? "Twee tegelijk!" : stand(save).beste ? `Record: golf ${stand(save).beste}` : "Hoe lang hou jij het vol?", 1200, 10);
    },
    opgeven: (save) => { const S = stand(save); S.beste = Math.max(S.beste, golf(save) - 1); S.run = null; },
    uitslag(ctx, gewonnen) {
      const { save, g } = ctx, S = stand(save), k = golf(save), ik = g.s.a;
      if (gewonnen) {
        save.winst++; save.goud += GOLF_BELONING * k;
        S.run = { golf: k + 1, hp: Math.min(ik.maxHp, ik.hp + Math.round(ik.maxHp * HERSTEL)) };
        S.beste = Math.max(S.beste, k); bewaar();
        return ctx.uitslag({
          titel: `GOLF ${k} OVERLEEFD`, sub: `+${GOLF_BELONING * k} sestertii · je leven: ${S.run.hp}/${ik.maxHp}`, feest: 30,
          knoppen: [["⚔ Volgende golf", () => ga("gevecht", G.id, { modus: "overleven" }), true], ["⛺ Stoppen", () => { S.run = null; bewaar(); ga("kamp", G.id); }]],
        });
      }
      save.verlies++; S.run = null; S.beste = Math.max(S.beste, k - 1); bewaar();
      ctx.uitslag({
        titel: "GEVALLEN", sub: `Je haalde golf ${k} · record: golf ${S.beste}`,
        knoppen: [["⚔ Opnieuw", () => ga("gevecht", G.id, { modus: "overleven" }), true], ["⛺ Naar het kamp", () => ga("kamp", G.id)]],
      });
    },
  };
}
