import { el } from "../../../kern/dom.js";

// Iemand wordt voorgesteld: zijn naam groot in beeld, met eronder wie hij is. weg() haalt hem weer weg.
export function naamkaart(stage, naam, rol) {
  const e = el("div", { className: "naamkaart" }, el("b", { textContent: naam }), el("span", { textContent: rol }));
  stage.append(e);
  return { el: e, weg() { e.classList.add("weg"); setTimeout(() => e.remove(), 350); } };
}
