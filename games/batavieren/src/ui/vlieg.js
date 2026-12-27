// Een plaatje vliegt van de ene plek naar de andere (een ding uit je tas naar je strijder). Alleen voor het oog:
// zonder beeld, of bij minder beweging, gebeurt er niets. scherm: de laag waar het overheen vliegt.
import { el } from "../kern/dom.js";

export function vlieg(scherm, bron, doel, ms = 420) {
  if (!bron?.width || !doel || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const S = scherm.getBoundingClientRect(), a = bron.getBoundingClientRect(), b = doel.getBoundingClientRect();
  if (!a.width || !b.width) return;
  const doek = el("canvas", { className: "vliegt", width: bron.width, height: bron.height });
  doek.getContext("2d").drawImage(bron, 0, 0);
  Object.assign(doek.style, { left: `${a.left - S.left}px`, top: `${a.top - S.top}px`, width: `${a.width}px`, height: `${a.height}px` });
  scherm.append(doek);
  const dx = b.left + b.width / 2 - a.left - a.width / 2, dy = b.top + b.height / 2 - a.top - a.height / 2;
  doek.animate([{ transform: "none" }, { transform: `translate(${dx * 0.5}px, ${dy * 0.5 - 40}px) scale(1.15) rotate(-14deg)`, offset: 0.5 }, { transform: `translate(${dx}px, ${dy}px) scale(0.45)`, opacity: 0.2 }], { duration: ms, easing: "ease-in" })
    .finished.catch(() => {}).then(() => doek.remove());
}
