// Handelingen met je makkers in het kamp (spel/handelingen.js): praten, kiezen wie er meeloopt, en zijn aandenken dragen.
// De spelletjes staan in spel/kampspel.js.
//
//   praat     { wie, optie }   zijn vraag bij het vuur beantwoorden (één keer per gebied)
//   samen     { optie }        zeggen wie van de twee gelijk heeft (één keer per gebied)
//   mee       { wie }          wie er met je meeloopt en je één keer per gevecht helpt (spel/strijd/hulp.js), of null
//   aandenken { wie }          welk aandenken je draagt, of null
import { Nee } from "./nee.js";
import { inKamp } from "./tocht.js";
import { MAKKERS } from "../data/makkers.js";
import { banden, plekVan, bandMet } from "../data/mening.js";
import { vraagVan, samenAan } from "../data/gesprekken.js";
import { vuurOpen, samenOpen } from "../data/kampvuur.js";

const nee = (tekst) => { throw new Nee(tekst); };
export const inHetKamp = (save) => { if (!inKamp(save)) nee("Je bent niet in het kamp."); };
// Je makkers ken je als je Castellum achter je hebt.
export const makkersOpen = (save) => (save.voortgang?.castellum ?? 0) >= 4;
export function plekOf(save, wie) {
  const plek = makkersOpen(save) && typeof wie === "string" && Object.hasOwn(MAKKERS, wie) ? plekVan(save, wie) : null;
  return plek ?? nee("Die loopt niet met je mee.");
}
const AB = (optie) => { if (optie !== "a" && optie !== "b") nee("Dat kun je niet zeggen."); };

export const MAKKERHANDELINGEN = {
  praat(save, { wie, optie }) {
    inHetKamp(save); plekOf(save, wie); AB(optie);
    const g = save.tocht.gebied, sleutel = `${g}:${wie}`;
    if (!vuurOpen(save, g) || !vraagVan(wie, g)) nee("Het is nog geen avond.");
    if (save.band.praat[sleutel]) nee("Dat heb je hem al gezegd.");
    if (bandMet(save, wie) <= -3) nee("Hij wil niet met je praten.");
    const voor = banden(save);
    save.band.praat[sleutel] = optie;
    return { voor, na: banden(save) };
  },
  samen(save, { optie }) {
    inHetKamp(save); AB(optie);
    const g = save.tocht.gebied, T = samenOpen(save, g) ? samenAan(save, g) : null;
    if (!T) nee("Er praat nu niemand.");
    if (save.band.samen[g]) nee("Je hebt al gezegd wie er gelijk heeft.");
    save.band.samen[g] = { id: T.id, optie };
    return {};
  },
  mee(save, { wie }) {
    inHetKamp(save);
    if (wie == null) { save.band.mee = null; return {}; }
    const plek = plekOf(save, wie);
    if (banden(save)[plek] < 0) nee("Hij heeft geen zin om met jou mee te gaan.");
    save.band.mee = plek;
    return {};
  },
  aandenken(save, { wie }) {
    if (wie != null && !save.band.aandenken.includes(wie)) nee("Dat heb je niet.");
    save.band.draagt = wie ?? null;
    return {};
  },
};
