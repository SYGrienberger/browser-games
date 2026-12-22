import { lijstrij } from "./lijstrij.js";
import { chip } from "../chip/chip.js";
import { icoon } from "../../pixel.js";

export default {
  toon: ({ niks, LANG }) => [
    lijstrij({ voor: icoon("rol", 2), tekst: "Uitleg", sub: "Hoe werkt een gevecht?", na: "›", onclick: niks }),
    lijstrij({ tekst: LANG, sub: "zonder knop", na: chip("jij", "goud") }),
  ],
};
