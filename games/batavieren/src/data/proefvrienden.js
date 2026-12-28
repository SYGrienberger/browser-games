// Voor het uitproberen (demo.js, scripts/check/makkers.js): zet de band met elke makker op n, of zo ver als het kan, met wat je
// ook in het spel zelf doet: goede antwoorden bij het vuur, en dan armpje drukken.
import { PLEKKEN, makkerOp, banden } from "./mening.js";
import { VRAGEN } from "./gesprekken.js";

export function maakVrienden(save, n) {
  for (const plek of PLEKKEN) {
    const id = makkerOp(save, plek), G = Object.entries(VRAGEN[id]);
    for (const [g, V] of G) if (banden(save)[plek] < n) save.band.praat[`${g}:${id}`] = V.opties.a.wie === "hij" ? "a" : "b";
    for (const [g] of G) if (banden(save)[plek] < n) save.band.arm[`${g}:${id}`] ??= { n: 1, won: true };
  }
  return save;
}
