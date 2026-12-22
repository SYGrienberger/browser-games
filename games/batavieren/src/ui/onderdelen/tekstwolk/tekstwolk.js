import { el, klassen } from "../../../kern/dom.js";

// Een bericht in een gesprek: een wolkje, van jou rechts en van de ander links, met eronder hoe laat.
export const tekstwolk = ({ tekst, tijd = null, mijn = false }) => el("div", { className: klassen("tekstwolk", mijn && "mijn") }, el("p", { textContent: tekst }), tijd ? el("small", { textContent: tijd }) : null);
// Een gesprek: de wolkjes onder elkaar.
export const wolken = (...k) => el("div", { className: "wolken" }, ...k);
