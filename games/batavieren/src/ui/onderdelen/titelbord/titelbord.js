import { el, vulMet } from "../../../kern/dom.js";

// Het titelbord linksboven (houten plank met gouden letters).
// Een tekst als "NOVIOMAGUS · DE MARKT": in de smalle balk (staand) zie je alleen het eerste deel.
// bij(tekst, sub) zet er iets anders op.
export const titelbord = (tekst, sub = null) => {
  const e = el("div", { className: "titelbord" });
  e.bij = (tekst, sub = null) => bordtekst(e, tekst, sub);
  return e.bij(tekst, sub);
};
function bordtekst(e, tekst, sub) {
  const [kop, ...rest] = String(tekst).split(" · ");
  e.style.setProperty("--woord", Math.max(...kop.split(" ").map((w) => w.length)));
  return vulMet(e, el("b", {}, kop, rest.length ? el("span", { className: "tbrest", textContent: ` · ${rest.join(" · ")}` }) : null), sub ? el("small", { textContent: sub }) : null);
}
