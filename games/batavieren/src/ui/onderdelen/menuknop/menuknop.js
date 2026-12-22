import { el, klassen } from "../../../kern/dom.js";
import { drukknop } from "../knop/knop.js";

// De knop ☰ (kern/menu.js en de balk bovenin).
export const menuKnop = (onclick, { klas = "", label = null } = {}) => drukknop({ klas: klassen("menuknop", klas), titel: "Menu (Esc)", naam: "Menu", onclick, label, stil: true }, el("i"), el("i"), el("i"), el("small", { textContent: "Menu" }));
