// Spelmodus makker in beeld: een missie uit de verhaallijn van een makker (data/verhaallijnen.js). De regels: makker.regels.js.
import { bewaar } from "../../kern/opslag.js";
import { erbijTekst, kistKnop, moveKnop } from "../gebied/kistregel.js";
import { verder, uitslagDood } from "../gebied/afloop.js";
import { ga } from "../../kern/schermen.js";
import { MAKKERS } from "../makkers.js";
import { makkerRegels } from "./makker.regels.js";

export function makker(G, n) {
  const R = makkerRegels(G, n), { D, L, wie, deel } = R.M, naam = MAKKERS[wie].naam;
  return {
    ...R,
    titel: () => `SAMEN MET ${naam.toUpperCase()}`,
    async uitslag(ctx, gewonnen) {
      const r = R.verwerk(ctx.save, ctx.uit); bewaar();
      if (!gewonnen) return uitslagDood(ctx, `${naam} wacht op je, voor als je het nog eens wilt proberen. `);
      ctx.V.vlug = false; ctx.verberg();
      for (const t of D.klaar) await ctx.V.zeg(t);
      ctx.V.stop(); ctx.V.weg(); ctx.overslaan.remove();
      ctx.uitslag({
        titel: r.aandenken ? "HET VERHAAL IS ROND" : "SAMEN GEDAAN", feest: 80,
        r, sub: `${D.naam} · +${r.goud} sestertii${erbijTekst(r)}${r.aandenken ? ` · AANDENKEN: ${L.aandenken.naam} (${L.aandenken.doet})` : deel < 2 ? ` · Je band met ${naam} groeit` : ""}`,
        knoppen: [["⛺ Terug naar het kamp", () => ga("kamp", G.id, "makkers"), true], kistKnop(r, G.id), moveKnop(r, G.id)],
      });
    },
  };
}
