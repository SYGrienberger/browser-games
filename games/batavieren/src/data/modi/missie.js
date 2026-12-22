// Spelmodus missie: een eenmalig gevecht van het missiebord (data/missies.js). Gewonnen = een vlag
// in de save (spel/vlaggen.js) en de beloning; daarna staat hij als gedaan op het bord.
import { itemVan } from "../../spel/inventaris.js";
import { bewaar } from "../../kern/opslag.js";
import { erbijTekst, kistKnop } from "../gebied/kistregel.js";
import { ga } from "../../kern/schermen.js";
import { esc } from "../../kern/dom.js";
import { missieRegels } from "./missie.regels.js";

export { missieVlag, missieGedaan } from "./missie.regels.js";

export function missie(G, n) {
  const R = missieRegels(G, n), { M } = R, { id } = n;
  return {
    ...R,
    titel: () => `MISSIE`,
    async uitslag(ctx, gewonnen) {
      const { save } = ctx;
      if (!gewonnen) {
        R.verwerk(save, ctx.uit); bewaar();
        return ctx.uitslag({ titel: "MISLUKT", sub: "De missie blijft op het bord staan.", knoppen: [["⚔ Nog een keer", () => ga("gevecht", G.id, { modus: "missie", id }), true], ["⛺ Naar het kamp", () => ga("kamp", G.id)]] });
      }
      const r = R.verwerk(save, ctx.uit), { eerste, item } = r, B = M.beloning ?? {};
      const buit = item ? ` · ${itemVan(item).naam}` : "";
      bewaar();
      if (eerste && M.klaarTekst) { ctx.V.vlug = false; ctx.verberg(); await ctx.V.zeg(M.klaarTekst); ctx.V.stop(); ctx.V.weg(); ctx.overslaan.remove(); }
      ctx.uitslag({
        titel: "MISSIE VOLBRACHT", sub: eerste ? `${esc(M.naam)} · +${B.goud ?? 0} sestertii${esc(buit)}${erbijTekst(r)}` : "Al eerder gedaan: geen beloning meer", feest: 80,
        knoppen: [["⛺ Naar het kamp", () => ga("kamp", G.id), true], B.item && eerste ? ["🎒 Bekijk je buit", () => ga("uitrusting", G.id)] : null, kistKnop(r, G.id), ["🗺 Naar de kaart", () => ga("reis")]],
      });
    },
  };
}
