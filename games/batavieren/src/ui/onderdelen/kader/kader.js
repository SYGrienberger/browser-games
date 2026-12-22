import { el } from "../../../kern/dom.js";

// Een kader met een kop om dingen die bij elkaar horen (de kleuren van één kledingstuk).
export const kader = (titel, ...k) => el("div", { className: "verf" }, titel ? el("b", { textContent: titel }) : null, ...k);
// Een kader met een gouden rand dat onderaan het paneel blijft plakken, met de knoppen naast elkaar:
// voor iets wat je nog moet bevestigen. inhoud: regels uitleg erboven.
export const plakvoet = (inhoud, ...knoppen) => el("div", { className: "trainvoet" }, inhoud, el("div", { className: "trainknoppen" }, ...knoppen));
