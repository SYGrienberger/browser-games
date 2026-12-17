// Gebied 2: Noviomagus. De arena opent als de baas van het woud verslagen is. Er komt steeds een
// volgende tegenstander (data/tegenstanders.js); na de laatste komen ze sterker terug.
import { tegenstander } from "../tegenstanders.js";
import { bewaar } from "../../kern/opslag.js";
import { ga } from "../../kern/schermen.js";
import { esc } from "../../kern/dom.js";

const v = (save) => save.voortgang.noviomagus;

export default {
  id: "noviomagus",
  thema: "vaandel", sfeer: "arena", publiek: "PUBLIEK", echtPubliek: true,
  open: (save) => save.voortgang.woud >= 4,
  slot: "Versla eerst de baas van het woud.",
  klaar: () => false,                      // de arena gaat altijd door
  bg: () => "/bg/arena1.webp",
  // de arena wordt groter naarmate je verder komt: 9, 11 en dan 13 vakken
  baan: (save, n) => [9, 11, 13][Math.min(n, 2)],
  tegen: (save, n) => tegenstander(n),
  volgende: (save) => v(save),
  ladder(save) {
    const t = tegenstander(v(save));
    return [{ n: v(save), naam: `${t.naam} · ${t.beloning} sestertii`, status: "nu", knop: "⚔ De arena in", groot: true }];
  },

  async intro(ctx) {
    const { save, T, F, g, vakX } = ctx;
    ctx.groot(`${esc(save.ch.naam.toUpperCase())}<small>tegen</small>${esc(T.naam.toUpperCase())}<small>${esc(T.titel)}</small>`, "14px");
    await Promise.all([ctx.loop(F.a, vakX(g.a.x, "a"), 1300), ctx.loop(F.b, vakX(g.b.x, "b"), 1300)]);
    await ctx.wacht(900);
    ctx.roep("Het publiek van Noviomagus joelt!");
    await ctx.aankondiging("VECHT!", "", 800, 30);
  },

  async uitslag(ctx, gewonnen) {
    const { save, T, g } = ctx;
    const bonus = Math.max(0, Math.round(g.publiek / 10));
    const buit = gewonnen ? T.beloning + bonus : 5;
    save.goud += buit;
    if (gewonnen) { save.winst++; save.voortgang.noviomagus++; } else save.verlies++;
    bewaar();
    ctx.uitslag({
      titel: gewonnen ? "OVERWINNING!" : "VERSLAGEN",
      sub: gewonnen ? `+${T.beloning} sestertii${bonus ? ` · +${bonus} van het publiek` : ""}` : "Het publiek heeft medelijden: +5 sestertii",
      feest: gewonnen ? 80 : 0,
      knoppen: [
        [gewonnen ? "⚔ Volgende tegenstander" : "⚔ Nog een keer", () => ga("gevecht", "noviomagus", v(save)), true],
        ["🗺 Naar de kaart", () => ga("reis")],
        ["Naar het kamp", () => ga("kamp")],
      ],
    });
  },
};
