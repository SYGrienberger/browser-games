import { el } from "../../../kern/dom.js";

// Zwevende tekst op het podium (-12, KRITIEK!, +1 KRACHT …).
export function zweef(stage, x, y, tekst, kleur = "geel", ms = 1000) {
  const e = el("div", { className: `fx ${kleur}`, textContent: tekst }); e.style.left = `${x}px`; e.style.top = `${y}px`;
  stage.append(e); setTimeout(() => e.remove(), ms);
  return e;
}
