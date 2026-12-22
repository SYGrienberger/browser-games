import { overlaag, bovensteLaag } from "./overlaag.js";
import { knop } from "../knop/knop.js";
import { hint } from "../tekst/tekst.js";

export default {
  toon: ({ scherm }) => [knop("Open een laag", () => {
    const L = overlaag(scherm, { klas: "pauze", buiten: true }, hint("Esc of een tik ernaast sluit dit."));
    L.bijSluiten(() => console.log("dicht", bovensteLaag()));
  })],
};
