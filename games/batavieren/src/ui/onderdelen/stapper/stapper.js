import { el } from "../../../kern/dom.js";
import { knop } from "../knop/knop.js";
import { voortgangsbalk } from "../balk/balk.js";

// Een − en een + met een balkje ertussen: kies een getal van 0 tot max. min en plus zijn wat knop()
// aanneemt ({ titel, uit, hoofd }); zet(-1) of zet(1) bij een tik.
export const stapper = (n, max, zet, { min = {}, plus = {} } = {}) => el("div", { className: "stapper" },
  knop("−", () => zet(-1), { klas: "stapknop", ...min, uit: n <= 0 || !!min.uit }),
  voortgangsbalk(n / max, { klas: "puntbalk", titel: `${n} van ${max}` }),
  knop("+", () => zet(1), { klas: "stapknop plus", ...plus, uit: n >= max || !!plus.uit }));
