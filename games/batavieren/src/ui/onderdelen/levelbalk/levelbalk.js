import { el } from "../../../kern/dom.js";
import { voortgang } from "../../../spel/level.js";
import { voortgangsbalk } from "../balk/balk.js";

const getal = (x) => Math.round(x).toLocaleString("nl-NL");

// De balk met je level en ervaring (bij training, en na een gevecht). erbij: wat je net kreeg; --van is dan waar de
// balk stond (na een nieuw level: nul), zodat hij vanaf daar vol kan lopen.
export function levelBalk(save, erbij = 0) {
  const { L, heb, van } = voortgang(save), balk = voortgangsbalk(van ? heb / van : 1);
  if (erbij) balk.firstChild.style.setProperty("--van", `${van ? Math.round((Math.max(0, heb - erbij) / van) * 100) : 100}%`);
  return el("div", { className: "levelbalk", title: van ? `Nog ${getal(van - heb)} ervaring tot level ${L + 1}` : "Het hoogste level" },
    el("b", { textContent: `LEVEL ${L}` }),
    balk,
    el("small", { textContent: van ? `${getal(heb)} / ${getal(van)}` : "maximaal" }));
}
