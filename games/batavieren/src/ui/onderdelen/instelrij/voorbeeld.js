import { instelrij, labelrij } from "./instelrij.js";
import { schakelaar } from "../schakelaar/schakelaar.js";
import { stalen } from "../keuzes/keuzes.js";

export default { toon: ({ niks, LANG }) => [instelrij("Geluid", schakelaar(() => true, niks)), instelrij(LANG, schakelaar(() => false, niks)),
  labelrij("Kleur", stalen(["#b8323a", "#5f8f3a", "#e8b830"], "#b8323a", niks, (c) => c))] };
