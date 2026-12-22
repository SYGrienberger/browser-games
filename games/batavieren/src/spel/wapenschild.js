// Het schild van een clan: twee kleuren en een patroon, zoals een geverfd schild. Puur; het onderdeel
// wapenschild (ui/onderdelen/) tekent het, de server keurt het.
import { PATTERNS } from "./kleuren.js";

export const WAPENKLEUREN = ["#a8323a", "#c8622a", "#d8a83a", "#e8dcc0", "#4f8a3a", "#2f6a62", "#3a5fa8", "#6a4a8a", "#6e4622", "#2e2624"];
export const BEGIN_WAPEN = { kleur: 0, kleur2: 3, patroon: "half" };

const kleur = (v) => Number.isInteger(v) && v >= 0 && v < WAPENKLEUREN.length;
// Een schild zoals iemand het instuurt: alleen de velden die we kennen, of null als het niet klopt.
export const geldigWapen = (w) => (kleur(w?.kleur) && kleur(w?.kleur2) && PATTERNS.includes(w?.patroon) ? { kleur: w.kleur, kleur2: w.kleur2, patroon: w.patroon } : null);
