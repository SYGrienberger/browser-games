// Elk scherm op het podium gebruikt dit: de galerij zelf ook (het titelbord, de rail, het paneel).
import { indeling, zet, alleenStaand } from "./indeling.js";
import { el } from "../../../kern/dom.js";
import { knop } from "../knop/knop.js";

export default {
  toon({ niks }) {
    const vak = el("div", { style: "position:relative;height:9em;container-type:size" }), Z = indeling(vak);
    zet(Z.links, knop("Links", niks)); zet(Z.rechts, knop("Rechts", niks), null, false, alleenStaand(knop("Staand", niks)));
    return [vak];
  },
};
