// Samen overleven in beeld: na een golf de uitslag, en dan door naar het kiezen van een kracht (schermen/raid/tussen.js).
// De regels staan in samen.regels.js; hij loopt over de raidserver, dus modi/raid.js roept dit aan.
import { bewaar } from "../../kern/opslag.js";
import { gaVerder } from "../../kern/tocht.js";
import { ga, hier, bijVertrek } from "../../kern/schermen.js";
import { nieuwGevecht } from "../../kern/raid.js";
import { erbijTekst } from "../gebied/kistregel.js";
import { GOLVEN_ID, golvenRegels, samenRecord } from "./samen.regels.js";

export const isGolven = (n) => n?.id === GOLVEN_ID;

export function samen(G, n) {
  const R = golvenRegels();
  return {
    ...R,
    titel: () => `SAMEN · GOLF ${n.golf}`,
    async intro(ctx) {
      await Promise.all(Object.keys(ctx.F).map((id) => ctx.loop(ctx.F[id], ctx.plek(id), 1200)));
      await ctx.aankondiging(`GOLF ${n.golf}`, n.golf % 4 === 0 ? "Eentje extra!" : samenRecord(ctx.save) ? `Je record samen: golf ${samenRecord(ctx.save)}` : "Hoe ver komen jullie?", 1200, 10);
    },
    uitslag(ctx, gewonnen) {
      const V = ctx.verbinding, oud = samenRecord(ctx.save), r = R.verwerk(ctx.save, ctx.uit); bewaar();
      const actief = hier(), klaar = (f) => () => { V.weg(); f(); };
      if (!gewonnen) {
        V.weg();
        return ctx.uitslag({ titel: "JULLIE GAAN NEER", sub: r.golf > 1 ? `Jullie haalden golf ${r.golf - 1}. Je record samen: golf ${samenRecord(ctx.save)}.` : "De eerste golf was te veel.", knoppen: [["⛺ Verder", gaVerder, true]] });
      }
      // koos de rest al (of was de tijd om), dan is de volgende golf al begonnen
      let door = false;
      const verder = () => { door = true; if (!nieuwGevecht(V)) ga("raid", V.lobby, G.id, V); };
      if ((V.begin?.tafel.golf ?? 0) > n.golf) return verder();
      V.bij = (m) => { if (actief() && m.type === "start" && m.tafel.golf > n.golf) verder(); };
      bijVertrek(() => { if (!door) V.weg(); });
      ctx.uitslag({ titel: `GOLF ${r.golf} OVERLEEFD`, r, sub: `+${r.goud} sestertii${r.golf > oud ? " · nieuw record!" : ""}${erbijTekst(r)}`, feest: 40,
        knoppen: [["⚔ Kies een kracht", verder, true], ["Stoppen", klaar(gaVerder)]] });
    },
  };
}
