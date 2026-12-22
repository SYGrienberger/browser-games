import { el, vulMet, opmaak } from "../../../kern/dom.js";

// De teksten van het gevecht over het podium: boven de tikker (iets wat net gebeurde, verdwijnt vanzelf),
// onderin de regel (wie er aan zet is) en in het midden groot (VECHT!, een baas die verandert).
//   roep(tekst)                 de tikker
//   regel(tekst, haast)         de regel; haast: rood en knipperend (je tijd is bijna om)
//   groot(html, grootte)        groot; "" haalt hem weg. html gaat door opmaak(): namen eerst door esc()
export function omroep(stage) {
  const tikker = el("div", { className: "ticker" }), onder = el("div", { className: "banner" }), midden = el("div", { className: "groot" });
  stage.append(tikker, onder, midden);
  let t = 0;
  return {
    roep(tekst) { tikker.textContent = tekst; tikker.classList.add("aan"); clearTimeout(t); t = setTimeout(() => tikker.classList.remove("aan"), 1800); },
    regel(tekst, haast = false) { if (onder.textContent !== tekst) onder.textContent = tekst; onder.classList.toggle("haast", haast); },
    groot(html, grootte = "") { vulMet(midden, opmaak(html)); midden.style.fontSize = grootte; },
  };
}
