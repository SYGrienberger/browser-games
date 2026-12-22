import { keuzes, tabs, stalen } from "./keuzes.js";

export default {
  toon: ({ niks }) => [
    tabs([["a", "Lichaam"], ["b", "Haar en baard"]], "a", niks),
    keuzes([["a", "Kort"], ["b", "Lang"], { id: "c", tekst: "Kaal", titel: "Uitleg bij hover" }, { id: "d", tekst: "Krans", dicht: true, titel: "Versla Vulcanus" }], "b", niks),
    stalen(["#b8323a", "#2f5d8a", "#4f9a3e"], 1, niks),
  ],
};
