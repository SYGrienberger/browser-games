// Spelmodus missie: een eenmalig gevecht van het missiebord (data/missies.js). Gewonnen = een vlag
// in de save (spel/vlaggen.js) en de beloning; daarna staat hij als gedaan op het bord.
import { MISSIES } from "../missies.js";
import { heeftVlag, zetVlag } from "../../spel/vlaggen.js";
import { geef, itemVan } from "../../spel/inventaris.js";
import { bewaar } from "../../kern/opslag.js";
import { ga } from "../../kern/schermen.js";
import { esc } from "../../kern/dom.js";

export const missieVlag = (id) => `missie:${id}`;
export const missieGedaan = (save, id) => heeftVlag(save, missieVlag(id));

export function missie(G, { id }) {
  const M = MISSIES[id];
  if (!M) throw new Error(`onbekende missie ${id}`);
  const ploeg = (save) => {
    const p = M.ploeg(save);
    // de verteller leest de intro van de missie (bij de eerste vijand)
    p.vijanden = p.vijanden.map((v, i) => (i === 0 ? { ...v, intro: M.intro } : v));
    return p;
  };
  return {
    tegen: (save) => ploeg(save).vijanden[0],
    ploeg,
    titel: () => `MISSIE`,
    baan: () => M.baan ?? 11,
    async uitslag(ctx, gewonnen) {
      const { save } = ctx;
      if (!gewonnen) {
        save.verlies++; bewaar();
        return ctx.uitslag({ titel: "MISLUKT", sub: "De missie blijft op het bord staan.", knoppen: [["⚔ Nog een keer", () => ga("gevecht", G.id, { modus: "missie", id }), true], ["⛺ Naar het kamp", () => ga("kamp", G.id)]] });
      }
      const eerste = !missieGedaan(save, id), B = M.beloning ?? {};
      let buit = "";
      if (eerste) {
        zetVlag(save, missieVlag(id));
        save.goud += B.goud ?? 0;
        if (B.item) { const x = geef(save, B.item.basis, B.item); buit = ` · ${itemVan(x).naam}`; }
      }
      save.winst++; bewaar();
      if (eerste && M.klaarTekst) { ctx.V.vlug = false; ctx.verberg(); await ctx.V.zeg(M.klaarTekst); ctx.V.stop(); ctx.V.weg(); ctx.overslaan.remove(); }
      ctx.uitslag({
        titel: "MISSIE VOLBRACHT", sub: eerste ? `${esc(M.naam)} · +${B.goud ?? 0} sestertii${esc(buit)}` : "Al eerder gedaan: geen beloning meer", feest: 80,
        knoppen: [["⛺ Naar het kamp", () => ga("kamp", G.id), true], B.item && eerste ? ["🎒 Bekijk je buit", () => ga("uitrusting", G.id)] : null, ["🗺 Naar de kaart", () => ga("reis")]],
      });
    },
  };
}
