// Spelmodus missie: een eenmalig gevecht op een plek op de kaart (data/missies.js, data/plaatsen.js). Gewonnen = een vlag
// in de save (spel/vlaggen.js) en de beloning; daarna staat hij als gedaan op de kaart.
import { itemVan } from "../../spel/inventaris.js";
import { bewaar } from "../../kern/opslag.js";
import { erbijTekst, kistKnop, moveKnop } from "../gebied/kistregel.js";
import { verder, uitslagDood } from "../gebied/afloop.js";
import { ga } from "../../kern/schermen.js";
import { esc } from "../../kern/dom.js";
import { lees } from "../missies.js";
import { missieRegels } from "./missie.regels.js";

export { missieVlag, missieGedaan } from "./missie.regels.js";

export function missie(G, n) {
  const R = missieRegels(G, n), { M } = R;
  return {
    ...R,
    titel: () => `MISSIE`,
    async uitslag(ctx, gewonnen) {
      const { save } = ctx;
      if (!gewonnen) {
        R.verwerk(save, ctx.uit); bewaar();
        return uitslagDood(ctx, "De missie is mislukt. ");
      }
      const r = R.verwerk(save, ctx.uit), { eerste, item } = r, B = M.beloning ?? {};
      const buit = item ? ` · ${itemVan(item).naam}` : "";
      bewaar();
      if (eerste && M.klaarTekst) { ctx.V.vlug = false; ctx.verberg(); await ctx.V.zeg(lees(M.klaarTekst, save)); ctx.V.stop(); ctx.V.weg(); ctx.overslaan.remove(); }
      ctx.uitslag({
        titel: "MISSIE VOLBRACHT", r, sub: eerste ? `${esc(M.naam)} · +${B.goud ?? 0} sestertii${esc(buit)}${erbijTekst(r)}` : "Al eerder gedaan: geen beloning meer", feest: 80,
        knoppen: [verder(), B.item && eerste ? ["🎒 Bekijk je buit", () => ga("uitrusting", G.id)] : null, kistKnop(r, G.id), moveKnop(r, G.id)],
      });
    },
  };
}
