import { el, opmaak } from "../../../kern/dom.js";
import { drukknop } from "../knop/knop.js";

// Het eindscherm van een gevecht: een kaart midden op het podium met de titel, wat je kreeg (één
// regel per stukje, gescheiden door " · "), chips (bv. de xp) en de knoppen [tekst, actie, hoofd?, toets?, onder?]
// (onder: een functie die een regel voor onder de tekst maakt).
// Staand (telefoon) staan de knoppen in het pult eronder; CSS verbergt ze dan hier.
// vermijd: elementen op het podium (bv. de schaduwen van de strijders) waar de kaart niet overheen
// mag; hij kiest dan het midden, links of rechts, waar hij het minst bedekt.
export function uitslagpaneel(stage, { titel = "", sub = "", chips = null, knoppen = [], goed = true, vermijd = [] } = {}) {
  stage.querySelector(":scope > .uitslag")?.remove();
  const p = el("div", { className: `uitslag${goed ? "" : " slecht"}` },
    titel ? el("b", { className: "utitel", textContent: titel }) : null,
    sub ? el("p", { className: "usub" }, sub.split(" · ").map((s) => el("span", {}, opmaak(s)))) : null,
    chips,
    knoppen.length ? el("div", { className: "uknoppen" }, ...knoppen.map(([tekst, actie, hoofd, toets, onder]) =>
      drukknop({ klas: hoofd ? "hoofd" : "", onclick: actie, toets }, tekst, onder ? el("div", {}, onder()) : null))) : null);
  for (const t of ["click", "pointerdown"]) p.addEventListener(t, (e) => e.stopPropagation());
  stage.append(p);
  if (vermijd.length && !document.documentElement.classList.contains("staand")) {
    const S = stage.getBoundingClientRect(), k = S.width / 640 || 1, w = p.offsetWidth;
    // waar ze staan, in podiumpixels, met wat ruimte voor armen en wapens (of wie er languit ligt)
    const plekken = vermijd.map((e) => e.getBoundingClientRect()).filter((r) => r.width).map((r) => (r.left + r.width / 2 - S.left) / k);
    const bedekt = (l) => plekken.reduce((n, x) => n + Math.max(0, Math.min(l + w, x + 48) - Math.max(l, x - 48)), 0);
    const [beste] = [(640 - w) / 2, 8, 632 - w].map((l) => [l, bedekt(l)]).sort((a, b) => a[1] - b[1]);
    p.style.left = `${beste[0]}px`; p.classList.add("opzij");
  }
  return { el: p, weg: () => p.remove() };
}
// De ervaring die je kreeg, met de balk naar je volgende level eronder. Een level erbij: goud.
export const ervaringregel = ({ xp, level, erbij = 0 }, balk) => el("div", { className: `xpuit${erbij ? " metlevel" : ""}` },
  el("span", { textContent: `+${xp.toLocaleString("nl-NL")} ervaring` }),
  erbij ? el("span", { className: "op", style: "animation-delay:0.4s", textContent: `LEVEL ${level}! +${erbij} ${erbij === 1 ? "punt" : "punten"}`, title: "Verdeel je punten bij training in het kamp" }) : null,
  balk);
