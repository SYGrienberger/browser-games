import { el } from "../../../kern/dom.js";
import { cijferToets } from "../../../kern/toetsen.js";
import { icoon } from "../../pixel.js";
import { drukknop } from "../knop/knop.js";

// Filterknopjes (alleen een icoon, de naam in de tooltip): lijst [{ id, naam, icoon }]. Ook 1, 2, 3 …
export const filterknoppen = (lijst, actief, kies) => el("nav", { className: "filterknoppen" }, ...lijst.map((f, i) =>
  drukknop({ klas: f.id === actief ? "on" : "", titel: f.naam, naam: f.naam, onclick: () => kies(f.id), toets: cijferToets(i) }, icoon(f.icoon, 2))));
