import { el, klassen } from "../../../kern/dom.js";

// Eén duidelijk oordeel met de paar dingen die tellen. kleur: "groen", "goud" of "rood".
// punten: [{ tekst, sub, beter }]; beter: true (▲ in jouw voordeel), false (▼) of null (let op).
export const oordeel = ({ tekst, kleur = "goud", titel = "", punten = [] }) => el("div", { className: klassen("oordeel", kleur), title: titel },
  el("b", { textContent: tekst }),
  punten.length ? el("ul", {}, punten.map(({ tekst: t, sub = "", beter = null }) => el("li", { className: beter == null ? "letop" : beter ? "voor" : "tegen" },
    el("i", { textContent: beter == null ? "!" : beter ? "▲" : "▼" }), el("span", {}, t, sub ? el("small", { textContent: sub }) : null)))) : null);
