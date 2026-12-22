import { el } from "../../../kern/dom.js";

const kant = ({ beeld = null, naam, stand, sub = "" }, plek) => el("div", { className: `kmkant km${plek}` },
  beeld, el("b", { textContent: naam, title: naam }), el("strong", { textContent: stand }), el("small", { textContent: sub }));
// Twee partijen tegenover elkaar met hun stand. links en rechts: { beeld, naam, stand, sub }; midden: een regel eronder.
export const krachtmeting = (links, rechts, midden = "") => el("div", { className: "krachtmeting" },
  kant(links, "links"), el("em", { textContent: "tegen" }), kant(rechts, "rechts"), midden ? el("p", { textContent: midden }) : null);
