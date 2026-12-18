// Spelmodus raid in beeld: het gevecht komt van de server (schermen/raid.js → gevecht), hier
// alleen de titel en het eindscherm. De regels (beloning) staan in raid.regels.js.
import { bewaar } from "../../kern/opslag.js";
import { ga } from "../../kern/schermen.js";
import { raidRegels } from "./raid.regels.js";

export function raid(G, n) {
  const R = raidRegels(G, n);
  return {
    ...R,
    titel: () => "RAID",
    uitslag(ctx, gewonnen) {
      const r = R.verwerk(ctx.save, ctx.uit); bewaar();
      ctx.verbinding?.weg();
      ctx.uitslag({
        titel: gewonnen ? "RAID GEWONNEN!" : "DE RAID IS MISLUKT",
        sub: gewonnen ? `${R.R.naam} · +${r.goud} sestertii${r.eerste ? "" : " (al eerder gewonnen: de helft)"}` : "Samen kom je terug, sterker.",
        feest: gewonnen ? 120 : 0,
        knoppen: [["⛺ Naar het kamp", () => ga("kamp", G.id), true], ["🗺 Naar de kaart", () => ga("reis")]],
      });
    },
  };
}
