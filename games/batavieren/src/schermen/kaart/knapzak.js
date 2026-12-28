// Eten onderweg: een knop die er alleen staat als je iets bij je hebt, en de kaart waarop je kiest wat je eet.
//   knapzakKnop(scherm, klaar)      klaar(): je at iets, teken je leven opnieuw
import { save } from "../../kern/opslag.js";
import { handel, Nee } from "../../kern/handel.js";
import { ETEN, GANGEN } from "../../data/eten.js";
import { knapzak, inKnapzak, smaakt } from "../../spel/proviand.js";
import { levenNu } from "../../spel/reizen.js";
import { knop, menukaart, menuknoppen, uitlegregel } from "../../ui/onderdelen.js";
import * as S from "../../kern/geluid.js";

// wat het doet, in getallen voor jou
export function eetTekst(save, id) {
  const G = GANGEN[ETEN[id].gang], { max } = levenNu(save);
  return `+${Math.round(max * G.deel)} leven, en +${Math.round(max * G.vol)} extra in je volgende gevecht.`;
}
export function openKnapzak(scherm, klaar) {
  const { hp, max } = levenNu(save);
  const eet = (id) => { try { handel("eet", { id }); S.speel("ritsel", { vol: 0.5 }); } catch (e) { if (!(e instanceof Nee)) throw e; } L.sluit(); klaar(); if (inKnapzak(save)) openKnapzak(scherm, klaar); };
  const L = menukaart(scherm, "JE KNAPZAK", uitlegregel(`Je leven: ${hp} van de ${max}.${save.tocht.maag ? ` Volle maag: +${Math.round(max * save.tocht.maag)} in je volgende gevecht.` : ""}`),
    menuknoppen(...Object.entries(knapzak(save)).map(([id, n], i) => knop(`${ETEN[id].naam}${n > 1 ? ` (${n}×)` : ""}`, () => eet(id), { icoon: ETEN[id].icoon, klas: "vol", uit: !smaakt(save, id), sub: smaakt(save, id) ? eetTekst(save, id) : "Je zit vol", toets: String(i + 1) })),
      knop("Klaar", () => L.sluit(), { hoofd: true, toets: "enter" })));
}
export const knapzakKnop = (scherm, klaar) => (inKnapzak(save) ? knop("Eten", () => openKnapzak(scherm, klaar), { icoon: "bout", stapel: true, titel: "Eten: wat er in je knapzak zit", toets: "e" }) : null);
