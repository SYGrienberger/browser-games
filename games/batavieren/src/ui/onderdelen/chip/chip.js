import { el } from "../../../kern/dom.js";

// Een klein label met een kleur: chip("Kapot: kap", "rood")
export const chip = (tekst, kleur = "", titel = "") => el("span", { className: `chip ${kleur}`, textContent: tekst, title: titel });
// Chips naast elkaar; past het niet, dan op de volgende regel.
export const chips = (...k) => el("div", { className: "dchips" }, ...k);
