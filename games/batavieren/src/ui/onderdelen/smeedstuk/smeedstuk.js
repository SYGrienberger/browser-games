import { el, vulMet } from "../../../kern/dom.js";
import { icoon } from "../../pixel.js";
import { vonken } from "../deeltjes/deeltjes.js";

// Een ding dat onder handen genomen wordt: groot in beeld, met gereedschap dat erop slaat, en daarna wat er beter werd.
//   smeedstuk({ beeld, gereedschap: icoon, naam, kleur }) → { el, slag(kleuren, i), koos(tekst), af({ beeld, kleur, van, naar, regels, extra }) }
//     slag    één klap, met vonken (i: de hoeveelste; elke klap is harder)
//     koos    de extra die je koos, onder de regels
//     af      het nieuwe beeld in een gloed, van → naar, en regels: [[naam, van, naar], …]
export function smeedstuk({ beeld, gereedschap, naam = "", kleur = "" }) {
  const tuig = el("span", { className: "smeedtuig" }, icoon(gereedschap, 6)), plek = el("div", { className: "smeedplek" }, beeld, tuig), onder = el("div", { className: "smeedonder" });
  const e = el("div", { className: "smeedstuk" }, plek, el("b", { className: "smeednaam", textContent: naam, style: `color:${kleur}` }), onder);
  return {
    el: e,
    slag(kleuren, i = 0) {
      tuig.animate([{ transform: "rotate(-55deg)" }, { transform: "rotate(18deg)", offset: 0.35 }, { transform: "rotate(-55deg)" }], { duration: 280, easing: "ease-in" });
      plek.firstChild.animate([{ transform: "none" }, { transform: `translateY(${3 + i * 2}px) scale(1.06, 0.9)`, offset: 0.4 }, { transform: "none" }], { duration: 280 });
      vonken(plek, plek.clientWidth / 2, plek.clientHeight * 0.55, kleuren, 12 + i * 8, 1.4 + i * 0.5);
    },
    koos: (tekst) => onder.append(el("p", { className: "smeedextra koos", textContent: tekst })),
    af({ beeld: nieuw, kleur: gloed, van, naar, regels, extra = null }) {
      e.classList.add("af"); e.style.setProperty("--gloed", gloed);
      vulMet(plek, nieuw);
      vulMet(onder, el("div", { className: "smeedlevel" }, el("s", { textContent: van }), el("b", { textContent: naar })),
        extra ? el("p", { className: "smeedextra", textContent: extra }) : null,
        el("div", { className: "smeedregels" }, regels.map(([wat, a, b]) => el("div", { className: "smeedregel" }, el("small", { textContent: wat }), el("s", { textContent: a }), el("b", { textContent: b })))));
    },
  };
}
