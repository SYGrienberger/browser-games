import { el, klassen } from "../../../kern/dom.js";
import { bijVertrek } from "../../../kern/schermen.js";

const open = [];                                   // wat er nu open is, de bovenste achteraan

// De basis van alles wat over het beeld heen ligt en wat je weer wegdoet (venster, menu, paneel): Esc
// sluit alleen de bovenste, tikken gaan niet door naar wat eronder ligt, en bij een ander scherm is hij weg.
//   ouder    waar hij in komt      klas   de opmaak: hoe groot, hoe donker eronder
//   buiten   ook dicht bij een tik naast de inhoud
// Geeft { el, sluit, bijSluiten(f) }.
export function overlaag(ouder, { klas = "", buiten = false } = {}, ...inhoud) {
  const e = el("div", { className: klassen("overlaag", klas) }, ...inhoud), opruimen = [];
  const L = {
    el: e,
    sluit() { const i = open.indexOf(L); if (i < 0) return; open.splice(i, 1); e.remove(); for (const f of opruimen) f(); },
    bijSluiten: (f) => opruimen.push(f),
  };
  for (const t of ["click", "pointerdown"]) e.addEventListener(t, (ev) => ev.stopPropagation());
  if (buiten) e.addEventListener("click", (ev) => { if (ev.target === e) L.sluit(); });
  bijVertrek(L.sluit);
  ouder.append(e); open.push(L);
  return L;
}
// De bovenste die open is (null: geen). De sneltoetsen werken alleen daarin.
export const bovensteLaag = () => open.findLast((L) => L.el.isConnected)?.el ?? null;

addEventListener("keydown", (e) => {
  if (e.key !== "Escape") return;
  const L = open.findLast((x) => x.el.isConnected); if (!L) return;
  e.preventDefault(); e.stopImmediatePropagation(); L.sluit();
}, true);
