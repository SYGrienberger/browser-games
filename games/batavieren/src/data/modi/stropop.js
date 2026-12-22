// Spelmodus stropop in beeld: oefenen in je kamp. Een teller houdt bij wat je klappen doen
// (ui/hud/schadeteller.js). Je stopt wanneer je wilt; er valt niets te winnen of te verliezen.
import { ga } from "../../kern/schermen.js";
import { maakSchadeteller } from "../../ui/hud/schadeteller.js";
import { stropopRegels } from "./stropop.regels.js";

export function stropop(G, n) {
  let teller = null;
  const klaar = () => ga("kamp", G.id, "oefenpop");
  return {
    ...stropopRegels(G, n),
    oefenen: true,
    titel: () => "OEFENPOP", bg: () => G.kamp.bg, stop: klaar,
    async intro(ctx) {
      teller = maakSchadeteller(ctx.stage, klaar);
      ctx.F.b.x = ctx.plek("b");
      await ctx.loop(ctx.F.a, ctx.plek("a"), 900);
    },
    bijElke(B, e) { if (["aanval", "schop"].includes(e.type) && e.wie === B.IK) teller?.tel(e.raak ? e.schade : 0, e.raak); },
    uitslag(ctx) { ctx.uitslag({ titel: "STRO OVERAL", sub: "Je hebt de pop helemaal uit elkaar geslagen. Ze maken wel een nieuwe.", knoppen: [["⛺ Naar het kamp", klaar, true]] }); },
  };
}
