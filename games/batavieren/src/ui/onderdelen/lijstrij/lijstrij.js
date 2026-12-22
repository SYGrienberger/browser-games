import { el, klassen } from "../../../kern/dom.js";
import { drukknop } from "../knop/knop.js";

// Een rij in een lijst (meer-scherm, ranglijst …): iets ervoor (icoon, plaatje), een titel met een
// regel eronder en iets erachter (pijl, schakelaar, tijd). Met onclick is het een knop.
//   lijstrij({ voor: icoon("rol"), tekst: "Uitleg", sub: "Hoe werkt het?", na: "›", onclick })
export function lijstrij({ voor = null, tekst, sub = null, na = null, onclick = null, klas = "", titel = "", toets = null }) {
  const kids = [voor ? el("span", { className: "voor" }, voor) : null, el("span", { className: "tx" }, el("b", { textContent: tekst }), sub ? el("small", { textContent: sub }) : null), na != null ? el("span", { className: "na" }, na) : null];
  const k = klassen("lijstrij", klas);
  return onclick ? drukknop({ klas: k, titel, onclick, toets }, ...kids) : el("div", { className: k, title: titel }, ...kids);
}
