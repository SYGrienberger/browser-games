// Hoe een andere speler eruitziet, uit zijn kaart van de server (worker/kaart.js).
import { save } from "../../kern/opslag.js";
import { lookVan, lookSpeler } from "../../kern/podium.js";
import { uitrustingLook, vulAan, verfVan } from "../../spel/winkel.js";
import { STANDAARD_AAN, basisVan } from "../../spel/inventaris.js";
import { uiterlijkGeldig } from "../../spel/uiterlijk.js";
import { nieuwKarakter } from "../maker.js";

const STANDAARD_VERF = verfVan(vulAan({}));
const plat = (o = {}, f) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, f(v)]));

// Zoals hij de laatste keer opsloeg. Klopt er iets niet (een kapsel dat niet meer bestaat …), dan een gewone Batavier in plaats van niets.
const CH = { ...nieuwKarakter(), kapsel: "knot", baard: "kort" };
export function lookVanSpeler(s, eigen = false) {
  if (eigen && save?.ch) return lookSpeler();
  const ch = { ...CH, ...s.ch }, uit = uitrustingLook({ ...STANDAARD_AAN, ...plat(s.aan, basisVan) }, { ...STANDAARD_VERF, ...s.verf });
  if (!uiterlijkGeldig(ch)) return lookVan({ ...CH, naam: s.naam }, uit);
  return lookVan(ch, uit);
}
