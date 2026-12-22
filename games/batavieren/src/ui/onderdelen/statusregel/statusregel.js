import { el } from "../../../kern/dom.js";

// Eén regel die zegt of iets lukte: groen, of rood bij een fout. Begint leeg. Geeft { el, meld(tekst, fout) }.
export function statusregel() {
  const e = el("div", { className: "melding", role: "status" });
  return { el: e, meld(tekst, fout = false) { e.textContent = tekst; e.classList.toggle("fout", fout); } };
}
