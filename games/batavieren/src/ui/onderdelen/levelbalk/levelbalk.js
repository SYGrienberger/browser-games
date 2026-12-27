import { el } from "../../../kern/dom.js";
import { voortgang } from "../../../spel/level.js";
import { voortgangsbalk } from "../balk/balk.js";

const getal = (x) => Math.round(x).toLocaleString("nl-NL");

// De balk met je level en ervaring (bij training, en na een gevecht). erbij: wat je net kreeg; --van is dan waar de
// balk stond (bij een nieuw level: in je oude level), zodat hij vanaf daar vol kan lopen.
const stond = (save, erbij) => { const { heb, van } = voortgang({ ...save, ervaring: Math.max(0, (save.ervaring ?? 0) - erbij) }); return van ? Math.round((heb / van) * 100) : 100; };
export function levelBalk(save, erbij = 0) {
  const { L, heb, van } = voortgang(save), balk = voortgangsbalk(van ? heb / van : 1);
  if (erbij) balk.firstChild.style.setProperty("--van", `${stond(save, erbij)}%`);
  return el("div", { className: "levelbalk", title: van ? `Nog ${getal(van - heb)} ervaring tot level ${L + 1}` : "Het hoogste level" },
    el("b", { textContent: `LEVEL ${L}` }),
    balk,
    el("small", { textContent: van ? `${getal(heb)} / ${getal(van)}` : "maximaal" }));
}
