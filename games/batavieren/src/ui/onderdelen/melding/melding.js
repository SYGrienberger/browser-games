import { el } from "../../../kern/dom.js";
import { drukknop } from "../knop/knop.js";

// Een balkje boven elk scherm met iets waar je op kunt antwoorden (iemand daagt je uit). Het spel gaat
// eronder gewoon door; zijn sneltoetsen gaan voor. knoppen: [tekst, f, { hoofd, toets }]. Een knop
// sluit hem. Geeft { el, weg }.
export function melding({ naam = "", tekst, knoppen = [] }) {
  const weg = () => e.remove();
  const e = el("div", { className: "uitdaagpop voorrang" },
    el("div", { className: "uitdaagtekst" }, naam ? el("b", { textContent: naam }) : null, el("span", { textContent: naam ? ` ${tekst}` : tekst })),
    el("div", { className: "uitdaagknoppen" }, ...knoppen.map(([t, f, { hoofd = false, toets = null } = {}]) => drukknop({ klas: hoofd ? "hoofd" : "", toets, onclick: () => { weg(); f?.(); } }, t))));
  document.body.append(e);
  return { el: e, weg };
}
