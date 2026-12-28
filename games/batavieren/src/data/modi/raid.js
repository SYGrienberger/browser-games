// Spelmodus raid in beeld: het gevecht komt van de server (schermen/raid.js → gevecht), hier
// alleen de titel en het eindscherm. De regels (beloning) staan in raid.regels.js. Ook het
// tweegevecht (id "duel") loopt zo: zelfde server, andere regels en een ander eindscherm.
import { bewaar } from "../../kern/opslag.js";
import { gaVerder } from "../../kern/tocht.js";
import { inKamp } from "../../spel/tocht.js";
import { itemVan } from "../../spel/inventaris.js";
import { esc } from "../../kern/dom.js";
import { erbijTekst, kistKnop, moveKnop } from "../gebied/kistregel.js";
import { ga } from "../../kern/schermen.js";
import { samen, isGolven } from "./samen.js";
import { tafelRegels } from "./raid.regels.js";

export function raid(G, n) {
  if (isGolven(n)) return samen(G, n);
  const R = tafelRegels(n.id), duel = n.id === "duel";
  return {
    ...R,
    titel: () => (duel ? "TWEEGEVECHT" : "RAID"),
    // weglopen uit een tweegevecht = verliezen (de server telt het ook zo)
    opgeven: duel ? (save) => { R.verwerk(save, { klaar: true, gewonnen: false }); bewaar(); } : undefined,
    uitslag(ctx, gewonnen) {
      const r = R.verwerk(ctx.save, ctx.uit); bewaar();
      ctx.verbinding?.weg();
      const terug = [[inKamp(ctx.save) ? "⛺ Naar het kamp" : "⚔ Terug op pad", gaVerder, true], ["🗺 Naar de kaart", () => ga("reis")]];
      if (duel) {
        const d = ctx.save.duel;
        return ctx.uitslag({
          titel: gewonnen ? "JIJ WINT HET TWEEGEVECHT!" : "VERLOREN",
          sub: `${gewonnen ? `+${r.goud} sestertii · ` : ""}tweegevechten: ${d.w} gewonnen, ${d.v} verloren`,
          feest: gewonnen ? 120 : 0,
          knoppen: [["🏆 Naar de ranglijst", () => ga("ranglijst", "kamp"), true], ...terug.map(([t, f]) => [t, f])],
        });
      }
      ctx.uitslag({
        titel: gewonnen ? "RAID GEWONNEN!" : "DE RAID IS MISLUKT",
        r, sub: gewonnen ? `${R.R.naam} · +${r.goud} sestertii${r.eerste ? "" : " (al eerder gewonnen: de helft)"}${r.item ? ` · LEGENDARISCH: ${esc(itemVan(r.item).naam)}!` : ""}${erbijTekst(r)}${r.week ? " · Baas van de week: nog een kist!" : ""}` : "Samen kom je terug, sterker.",
        feest: gewonnen ? 120 : 0,
        knoppen: [...terug, r.item ? ["🎒 Bekijk je buit", () => ga("uitrusting", G.id)] : null, kistKnop(r, G.id), moveKnop(r, G.id)],
      });
    },
  };
}
