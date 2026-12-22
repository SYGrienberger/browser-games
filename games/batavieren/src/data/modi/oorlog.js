// Spelmodus oorlog in beeld: de titel en het eindscherm met je sterren. De regels staan in oorlog.regels.js.
import { bewaar } from "../../kern/opslag.js";
import { melding } from "../../ui/onderdelen.js";
import { ga } from "../../kern/schermen.js";
import { MAX_STERREN } from "../clanoorlog.js";
import { oorlogRegels } from "./oorlog.regels.js";

const ZEGT = ["Geen ster", "Eén ster: bijna", "Twee sterren", "Drie sterren!"];
export function oorlog(G, n) {
  const R = oorlogRegels(G, n);
  return {
    ...R,
    titel: () => "CLANOORLOG",
    // de server liet het gevecht niet beginnen (geen beurten meer, de oorlog is voorbij, geen verbinding)
    gaatNiet(waarom) {
      ga("clan", "kamp", "oorlog");
      melding({ tekst: waarom, knoppen: [["Oké", null, { hoofd: true, toets: "enter" }]] });
    },
    uitslag(ctx, gewonnen) {
      const r = R.verwerk(ctx.save, ctx.uit); bewaar();
      ctx.uitslag({
        titel: gewonnen ? "GEWONNEN!" : "VERSLAGEN",
        sub: `${"★".repeat(r.sterren)}${"☆".repeat(MAX_STERREN - r.sterren)} · ${ZEGT[r.sterren]}${r.goud ? ` · +${r.goud + (r.clan?.goud ?? 0)} sestertii` : ""}`,
        feest: r.sterren * 40,
        knoppen: [["🛡 Naar de oorlog", () => ga("clan", "kamp", "oorlog"), true], ["⛺ Naar het kamp", () => ga("kamp", G.id)]],
      });
    },
  };
}
