import { venster } from "./venster.js";
import { knop } from "../knop/knop.js";
import { tabs } from "../keuzes/keuzes.js";
import { hint } from "../tekst/tekst.js";

export default {
  toon: ({ scherm, niks }) => [knop("Open een venster", () => venster(scherm, "EEN VENSTER", tabs([["a", "Getallen"], ["b", "Uitrusting"]], "a", niks), hint("Esc sluit dit.")))],
};
