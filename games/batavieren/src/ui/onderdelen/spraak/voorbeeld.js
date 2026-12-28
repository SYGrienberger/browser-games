import { knop } from "../knop/knop.js";
import { spraak, zwijg, praatgolf, leesMee } from "./spraak.js";

export default {
  "nog geen opname: dan staat het er": () => spraak("Dit heeft nog niemand ingesproken."),
  "er praat iemand": () => { const g = praatgolf(); g.classList.add("praat"); return g; },
  "stil": () => knop("Stil", () => zwijg()),
  "liever lezen": () => leesMee(),
};
