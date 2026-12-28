// Alle stijlen per laag. figuur.js legt ze naast de gewone modellen; welke bij welk gebied hoort staat in data/stijlen.js.
import { SPEREN } from "./speren.js";
import { ZWAARDEN } from "./zwaarden.js";
import { KNOTSEN } from "./knotsen.js";
import { BIJLEN } from "./bijlen.js";
import { SCHILDEN } from "./schilden.js";
import { SCHILDEN_OOST } from "./schilden-oost.js";
import { HELMEN } from "./helmen.js";
import { HELMEN_OOST } from "./helmen-oost.js";
import { BORST } from "./borst.js";
import { KURAS } from "./kuras.js";
import { ARMEN } from "./armen.js";
import { BENEN } from "./benen.js";
import { BOVEN } from "./boven.js";
import { ONDER } from "./onder.js";
import { SCHOENEN } from "./schoenen.js";
import { MANTELS } from "./mantels.js";
import { SIERADEN } from "./sieraden.js";
import { KAPPEN } from "./kappen.js";
import { SCHIETERS } from "./schieters.js";

export const STIJLEN = {
  wapen: { ...SPEREN, ...ZWAARDEN, ...KNOTSEN, ...BIJLEN }, schild: { ...SCHILDEN, ...SCHILDEN_OOST }, helm: { ...HELMEN, ...HELMEN_OOST, ...KAPPEN }, pantser: { ...BORST, ...KURAS }, armen: ARMEN, benen: BENEN,
  boven: BOVEN, onder: ONDER, schoenen: SCHOENEN, mantel: MANTELS, sieraad: SIERADEN, afstand: SCHIETERS,
};
