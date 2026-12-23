// Honderden verzonnen spullen, om te kijken of alles het nog doet als er heel veel is. Ze zitten NIET in
// het spel: alleen de check (scripts/inhoud/groei.js) en de demo (?demo&veel, src/demo.js) gebruiken ze.
import { STOFFEN } from "../stoffen.js";
import { SPULLEN } from "../spullen.js";
import { ITEMS, ITEM } from "../items.js";
import { reeks } from "./reeks.js";

export function proefspullen() {
  const stof = Object.keys(STOFFEN), nieuw = [];
  for (let T = 1; T <= SPULLEN.zwaard.length; T++) for (let k = 0; k < 5; k++)
    for (const i of reeks({ gebied: "noviomagus", T, stof: stof[(T + k) % stof.length], prijs: 100 * T })) nieuw.push({ ...i, id: `proef${k}-${T}-${i.id.replace("noviomagus-", "")}`, zeldzaam: "gewoon", buit: false });
  return nieuw;
}
// Hang ze in het spel. Geeft een functie terug die ze er weer uit haalt.
export function hangErbij(nieuw) {
  const oud = ITEMS.length;
  for (const i of nieuw) { ITEMS.push(i); ITEM[i.id] = i; }
  return () => { ITEMS.length = oud; for (const i of nieuw) delete ITEM[i.id]; };
}
