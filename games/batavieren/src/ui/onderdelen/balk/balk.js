import { el, klassen } from "../../../kern/dom.js";

// Een kale voortgangsbalk (ervaring, punten): v van 0 tot 1.
export const voortgangsbalk = (v, { klas = "", titel = "" } = {}) => {
  const i = el("i"); i.style.width = `${Math.round(Math.max(0, Math.min(1, v)) * 100)}%`;
  return el("div", { className: klassen("xpbalk", klas), title: titel }, i);
};

// Een rij met een balkje: label, waarde 0..1 voor de balk, tekst erachter, uitleg bij hover.
export const balk = (label, v, tekst, uitleg) => el("div", { className: "srij", title: uitleg ?? "" },
  el("span", { textContent: label }), el("i", {}, el("b", { style: `width:${Math.round(Math.max(0, Math.min(1, v)) * 100)}%` })), el("em", { textContent: tekst }));
