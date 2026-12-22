import { el, klassen } from "../../../kern/dom.js";

// Een bericht in een gesprek: een wolkje, van jou rechts en van de ander links, met eronder hoe laat. van: zijn naam erboven (als er meer mensen praten).
export const tekstwolk = ({ tekst, tijd = null, mijn = false, van = null }) => el("div", { className: klassen("tekstwolk", mijn && "mijn") }, van ? el("b", { textContent: van }) : null, el("p", { textContent: tekst }), tijd ? el("small", { textContent: tijd }) : null);
// Een gesprek: de wolkjes onder elkaar.
export const wolken = (...k) => el("div", { className: "wolken" }, ...k);
