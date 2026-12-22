import { kader, plakvoet } from "./kader.js";
import { labelrij } from "../instelrij/instelrij.js";
import { stalen } from "../keuzes/keuzes.js";
import { uitlegregel } from "../tekst/tekst.js";
import { knop } from "../knop/knop.js";

export default { toon: ({ niks, LANG }) => [
  kader(LANG, labelrij("Kleur", stalen(["#b8323a", "#5f8f3a"], "#b8323a", niks, (c) => c))),
  plakvoet([uitlegregel("Dit is een respec: je verdeelt je punten opnieuw.")], knop("Herstel", niks), knop("Bevestig", niks, { hoofd: true, sub: "2 Soulpoints" }))] };
