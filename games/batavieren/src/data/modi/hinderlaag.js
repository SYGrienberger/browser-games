// Spelmodus hinderlaag in beeld: onderweg overvallen. De regels staan in hinderlaag.regels.js, de overvallers
// in data/hinderlaag.js; het verhaal en de keuze (vechten of vluchten) zijn dan al geweest (ontmoeting).
import { bewaar } from "../../kern/opslag.js";
import { esc } from "../../kern/dom.js";
import { erbijTekst, kistKnop } from "../gebied/kistregel.js";
import { uitslagDood, verder } from "../gebied/afloop.js";
import { hinderlaagRegels } from "./hinderlaag.regels.js";

export function hinderlaag(G) {
  const R = hinderlaagRegels(G);
  return {
    ...R,
    titel: () => "HINDERLAAG", bg: () => G.bg("vrij"),
    uitslag(ctx, gewonnen) {
      const r = R.verwerk(ctx.save, ctx.uit); bewaar();
      if (!gewonnen) return uitslagDood(ctx);
      ctx.uitslag({ titel: r.vete ? "DE VETE IS VOORBIJ" : "ONTSNAPT!", r, sub: `${r.vete ? `${esc(r.vete)} komt niet meer terug.` : "Hij rent het bos in."} +${r.buit} sestertii${erbijTekst(r)}`, feest: 30, knoppen: [kistKnop(r, G.id), verder(!r.kist)].filter(Boolean) });
    },
  };
}
