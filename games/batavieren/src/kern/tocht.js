// Waar je op je tocht bent (spel/tocht.js), voor de schermen: naar het scherm dat daarbij hoort, en welk
// stuk verhaal je al hoorde.
//   gaVerder()   een hinderlaag → ontmoeting; in het kamp → kamp; anders → de kaart van het gebied
//   opnieuw(t)   de kaart waar je op kijkt opnieuw, met t erbij: een reis die niet kon, of een stand die veranderde
//   leven()      "34/60"
import { ga, scherm } from "./schermen.js";
import { save, bewaar } from "./opslag.js";
import { inKamp } from "../spel/tocht.js";
import { levenNu } from "../spel/reizen.js";

export const HINDER = { modus: "hinderlaag" };
export function gaVerder() {
  const t = save.tocht;
  if (t.val) return ga("ontmoeting", t.gebied, HINDER);
  return inKamp(save) ? ga("kamp", t.gebied) : ga("gebied");
}
export const opnieuw = (tekst) => (save.tocht.val ? gaVerder() : scherm() === "reis" ? ga("reis", null, tekst) : ga("gebied", tekst));
// Iets wat je in het kamp te horen krijgt (hoe je daar kwam): zetBericht(tekst, dood), pakBericht() haalt het op.
export const OPGEGEVEN = "Je liet je wapen vallen. Dat werd geen genade.", WEGGELOPEN = "Je ging weg midden in een gevecht. Dat heb je verloren.";
let bericht = null;
export const zetBericht = (tekst, dood = null) => { bericht = { tekst, dood }; };
export const pakBericht = () => { const b = bericht; bericht = null; return b; };
export const leven = () => { const { hp, max } = levenNu(save); return `${hp}/${max}`; };

// Het verhaal van een tegenstander hoor je één keer, bij de ontmoeting; het gevecht begint dan meteen.
const sleutel = (gebied, n) => `${gebied}:${typeof n === "object" ? `${n.modus}:${n.id ?? ""}` : n}`;
export const alVerteld = (gebied, n) => n?.modus === "hinderlaag" || !!save.gezien?.[sleutel(gebied, n)];
export function verteld(gebied, n) { (save.gezien ??= {})[sleutel(gebied, n)] = true; bewaar(); }
