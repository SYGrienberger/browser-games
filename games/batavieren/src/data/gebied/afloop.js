// Wat er na een gevecht op je tocht in het eindscherm staat: weer op pad, of doodgegaan.
import { gaVerder } from "../../kern/tocht.js";
import { esc } from "../../kern/dom.js";

export const verder = (hoofd = true) => ["🗺 Verder op de kaart", gaVerder, hoofd];
// Wat doodgaan kostte. dood: uit naGevecht() (spel/tocht.js).
export const doodTekst = (dood) => (dood?.soul ? "Dat kost je een Soulpoint." : dood?.goud ? `Je had geen Soulpoints meer: je bent ${dood.goud} sestertii kwijt.` : "");
export const uitslagDood = (ctx, extra = "") => ctx.uitslag({
  titel: "JE GAAT NEER", sub: `${extra}${ctx.uit.vete ? `${esc(ctx.uit.vete.naam)} onthoudt je gezicht. ` : ""}Iemand sleept je naar het kamp. ${doodTekst(ctx.uit.dood)}`,
  knoppen: [["⛺ Word wakker in het kamp", gaVerder, true]],
});
