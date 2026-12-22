import { el } from "../../../kern/dom.js";

// Een rij met links wat je instelt en rechts waarmee: een schakelaar, kleurstalen, keuzes.
export const instelrij = (label, ding) => el("div", { className: "pauzerij" }, el("span", { textContent: label }), ding);
// Hetzelfde met een smal label en het ding er direct achter (verven).
export const labelrij = (label, ding) => el("div", { className: "verfrij" }, el("span", { textContent: label }), ding);
