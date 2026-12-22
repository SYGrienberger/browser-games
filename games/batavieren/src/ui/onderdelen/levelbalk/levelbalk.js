import { el } from "../../../kern/dom.js";
import { voortgang } from "../../../spel/level.js";
import { voortgangsbalk } from "../balk/balk.js";

const getal = (x) => Math.round(x).toLocaleString("nl-NL");

// De balk met je level en ervaring (bij training, en na een gevecht).
export function levelBalk(save) {
  const { L, heb, van } = voortgang(save);
  return el("div", { className: "levelbalk", title: van ? `Nog ${getal(van - heb)} ervaring tot level ${L + 1}` : "Het hoogste level" },
    el("b", { textContent: `LEVEL ${L}` }),
    voortgangsbalk(van ? heb / van : 1),
    el("small", { textContent: van ? `${getal(heb)} / ${getal(van)}` : "maximaal" }));
}
