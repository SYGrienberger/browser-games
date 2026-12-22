import { el, klassen } from "../../../kern/dom.js";

// Een regel uitleg in een paneel, en een hint als er niets te zien is.
export const uitlegregel = (tekst, klas = "") => el("p", { className: klassen("itekst", klas), textContent: tekst });
export const hint = (tekst) => el("p", { className: "hint", textContent: tekst });
// Een kopje boven een groep; groot: boven een heel deel van het paneel.
export const kopje = (tekst, groot = false) => el("h3", { className: groot ? "movekop" : "skillgroep", textContent: tekst });
// De naam van een ding, in een kaartje of een rij.
export const naamregel = (tekst, soort = "div") => el(soort, { className: "inaam", textContent: tekst });
