import { el, vulMet } from "../../../kern/dom.js";
import { overlaag } from "../overlaag/overlaag.js";

// Een kaart midden in beeld met een vaandel erboven; het beeld eronder wordt donker. Een tik ernaast
// of Esc sluit hem. Geeft { el, sluit, bijSluiten(f), vul(...inhoud) }.
export function menukaart(ouder, titel, ...inhoud) {
  const kaart = el("div", { className: "pauzekaart" }), kop = el("div", { className: "pauzekop", textContent: titel });
  const L = overlaag(ouder, { klas: "pauze", buiten: true }, kaart);
  L.vul = (...k) => vulMet(kaart, kop, k);
  L.vul(...inhoud);
  return L;
}
// De knoppen onderaan de kaart, onder elkaar.
export const menuknoppen = (...k) => el("div", { className: "pauzeknoppen" }, ...k);
