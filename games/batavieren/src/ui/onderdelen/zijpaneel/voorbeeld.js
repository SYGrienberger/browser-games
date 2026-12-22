// De galerij staat zelf in een zijpaneel; dit is er nog een, zonder ✕ en met een knop in de kop.
import { zijpaneel } from "./zijpaneel.js";
import { el } from "../../../kern/dom.js";
import { knop } from "../knop/knop.js";
import { hint } from "../tekst/tekst.js";

export default {
  toon({ niks, LANG }) {
    const vak = el("div", { style: "height:9em" }), P = zijpaneel(vak, { kant: "links" });
    P.kop(LANG, knop("Extra", niks)); P.vul(hint("De inhoud scrollt als hij niet past."), hint("Nog een regel."), null);
    return [vak];
  },
};
