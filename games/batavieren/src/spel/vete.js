// De vete: wie jou in vrij spel of onderweg neerslaat, vergeet je niet. Na een paar reizen kan een hinderlaag hij zijn: met
// hetzelfde gezicht, en elke keer dat hij wint sterker. Win je, dan is het voorbij en krijg je meer dan van een gewone overvaller.
//   save.vete = { gebied, p, naam, keer, nr }   gebied en p: wie hij is (data/vrijspel.js: maakTegen); keer: hoe vaak hij won;
//                                               nr: de reis waarop je hem het laatst zag. null: er is niemand
// Zit je in zijn hinderlaag, dan is save.tocht.val.vete waar. De tegenstander zelf: data/hinderlaag.js.
import { REGELS } from "../data/gevechten.js";
import { vrijTegen, vrijStand } from "../data/vrijspel.js";
import { overvaller, wraakVan, ALS_OVERVALLER } from "../data/hinderlaag.js";

export const RUST = 3;                                   // zoveel reizen laat hij je met rust
export const veteWacht = (save) => !!save.vete && save.tocht.nr - save.vete.nr >= RUST;

// Na een gevecht, vóór naGevecht en verwerk (spel/tellers.js). Gewonnen van hem: dat regelt verwerk (modi/hinderlaag.regels.js).
export function kijkVete(save, gebied, n, uit) {
  const val = n?.modus === "hinderlaag" ? save.tocht.val : null, nr = save.tocht.nr;
  if (uit.gewonnen || (n !== "vrij" && !val)) return;
  if (val?.vete) { save.vete.keer++; save.vete.nr = nr; uit.vete = { ...save.vete }; return; }
  if (save.vete || (val && wraakVan(save, val.nr))) return;     // één tegelijk; wie om je kant komt, heeft al een reden
  const T = val ? overvaller(save, gebied) : vrijTegen(save, REGELS[gebied]);
  save.vete = { gebied, p: val ? ALS_OVERVALLER + val.nr : vrijStand(save, gebied).p, naam: T.naam, keer: 1, nr };
  uit.vete = { ...save.vete };
}
