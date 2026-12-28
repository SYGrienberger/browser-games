// Oud spul (spel/achterstand.js) in woorden. Alleen tekst, zonder scherm: ook de check leest dit.
import { PLEKKEN } from "../../data/kaart.js";
import { exemplaar, itemVan, isLeeg, waarden } from "../../spel/inventaris.js";
import { teltVoor, veroudert, gebiedNr } from "../../spel/achterstand.js";

const hier = (save) => save?.tocht?.gebied;
// Voor hoeveel dit ding meetelt waar je nu bent (1: helemaal, of het veroudert nooit).
export const deelNu = (x, save) => (!x || isLeeg(x.basis) || !veroudert(waarden(x)) ? 1 : teltVoor(x, itemVan(x), gebiedNr(hier(save))));
export function oudTekst(x, save) {
  const d = deelNu(x, save);
  return d >= 0.995 ? null : `Oud spul: telt hier nog voor ${Math.round(d * 100)}%`;
}
export const OUD_UITLEG = "Hoe verder je reist, hoe minder oude wapens en oud pantser doen. Koop nieuw spul, of laat het verbeteren: dan blijft het langer goed.";
// Alles wat je draagt samen, voor de ontmoeting met een tegenstander: null als het meevalt.
export function oudGedragen(save) {
  const l = Object.values(save.aan).map((ref) => exemplaar(save, ref)).filter((x) => x && !isLeeg(x.basis) && veroudert(waarden(x))).map((x) => deelNu(x, save));
  const gem = l.length ? l.reduce((a, b) => a + b, 0) / l.length : 1;
  return gem > 0.9 ? null : { tekst: "Je spullen zijn te oud", sub: `ze tellen in ${PLEKKEN[hier(save)].naam} nog voor ${Math.round(gem * 100)}%`, beter: false };
}
