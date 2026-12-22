import { el } from "../../../kern/dom.js";

// Een zwart doek over het podium, voor een overgang in het verhaal. donker: begint hij zwart?
// Geeft { el, dicht(), open() }: langzaam zwart, of langzaam weer weg.
export function doek(stage, donker = true) {
  const e = el("div", { className: "zwart" }), zet = (v) => { e.style.opacity = v; };
  zet(donker ? 1 : 0); stage.append(e);
  return { el: e, dicht: () => { void e.offsetWidth; zet(1); }, open: () => zet(0) };
}
