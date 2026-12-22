import { el, klassen } from "../../../kern/dom.js";
import { drukknop } from "../knop/knop.js";

// Iets dat te koop ligt: plaatje, naam en een regel eronder (de prijs, "van jou" …).
export const waar = (naam, onclick, { beeld, sub = "", kleur = null, aan = false, gekozen = false, duur = false } = {}) =>
  drukknop({ klas: klassen("waar", aan && "aan", gekozen && "gekozen", duur && "duur"), titel: naam, onclick, stijl: { "--z": kleur } },
    beeld, el("span", { className: "tnaam", textContent: naam }), el("small", { textContent: sub }));
// Het raster waar de waren (of tegels) in liggen.
export const waren = (...k) => el("div", { className: "tegels" }, ...k);
