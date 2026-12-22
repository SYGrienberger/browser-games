import { el, klassen } from "../../../kern/dom.js";
import { cijferToets } from "../../../kern/toetsen.js";
import { icoon } from "../../pixel.js";
import { drukknop } from "../knop/knop.js";

// De rail: afdelingen onder elkaar met een icoon en een korte naam, rechts in beeld. lijst: [{ id, kort, naam, icoon, tip }]
// (tip: een teken dat er iets op je wacht). Sneltoetsen 1, 2, 3 … in volgorde.
export const rail = (lijst, actief, kies) => el("nav", { className: "railknoppen" }, ...lijst.map((a, i) =>
  drukknop({ klas: klassen(a.id === actief && "on", a.tip && "tip"), titel: a.naam ?? a.kort, naam: a.naam ?? a.kort, onclick: () => kies(a.id), toets: cijferToets(i) }, icoon(a.icoon ?? a.id, 2), el("span", { textContent: a.kort ?? a.naam }))));
