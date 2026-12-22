import { el } from "../../../kern/dom.js";
import { overlaag } from "../overlaag/overlaag.js";
import { knop } from "../knop/knop.js";

// Een venster over het hele beeld (bv. je strijder), met een kop en ✕. Geeft { el, sluit, bijSluiten(f) }.
export function venster(scherm, titel, ...kids) {
  const L = overlaag(scherm, { klas: "venster" },
    el("div", { className: "zpkop" }, el("b", { textContent: titel }), knop("", () => L.sluit(), { icoon: "sluit", titel: "Sluiten", klas: "zpsluit" })), ...kids);
  return L;
}
