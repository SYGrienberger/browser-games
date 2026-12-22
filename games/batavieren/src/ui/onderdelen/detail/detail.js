import { el, klassen } from "../../../kern/dom.js";
import { chips as rijChips } from "../chip/chip.js";

// Het gekozen ding, uitgelicht: naam in zijn kleur, chips, knoppen, en daaronder wat je meegeeft (de
// getallen, het verschil …). Met een beeld erbij wordt het de grote versie (de tas).
//   detail({ naam, kleur, chips: [chip(…)], knoppen: [knop(…)] }, itemStats(x, save))
export const detail = ({ naam, kleur, titel = "", sub = null, beeld = null, chips = [], knoppen = [] }, ...inhoud) => {
  const b = el("b", { textContent: naam, title: titel, style: `color:${kleur}` });
  const e = el("div", { className: klassen("detail", beeld && "kistdetail") },
    el("div", { className: "dkop" }, beeld,
      el("div", { className: "dnaam" }, b, sub ? el("small", { textContent: sub }) : null, beeld ? rijChips(...chips) : chips),
      el("div", { className: "dknoppen" }, ...knoppen)),
    ...inhoud);
  e.style.setProperty("--z", kleur);
  return e;
};
// Een stukje tekst in zo'n uitlichting.
export const detailtekst = (tekst) => el("p", { className: "dtekst", textContent: tekst });
