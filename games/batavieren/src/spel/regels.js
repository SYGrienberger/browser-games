// De bouwstenen van een gevecht: schadesoorten, wapens, pantser, aanvallen en hoe je een strijder
// maakt. Alleen data en kleine rekenregels, geen verloop: dat staat in strijd.js (de motor) en
// ai.js (hoe een computerstrijder kiest). Alles hier is los van de graphics (getest in scripts/check.js).
//
// Kaart van spel/:
//   regels.js    data + maakStrijder            strijd.js   de motor: beurten, acties, gebeurtenissen
//   ai.js        kiesActie (computerstrijders)  naspel.js   een gevecht naspelen uit seed + acties
//   toeval.js    voorspelbaar toeval (seed)     mods.js     eigenschappen van uitrusting (haken)
//   inventaris.js / winkel.js                   wat je hebt, en wat dat in een gevecht betekent
//
// De delen staan in regels/: wapens (met de schadesoorten), pantser, aanvallen, schieten
// (afstandswapens), strijder (maakStrijder).
export { SOORTEN, WAPENS, WAPENSOORTEN, vaardighedenVan } from "./regels/wapens.js";
export { ZONES, ZWAK, MANK, MAX_WEER, PANTSER, stuk, heel, tegenhoudt, vangtOp, raaktStuk, kiesZone, dekkingTegen, beschermingPerZone, bescherming } from "./regels/pantser.js";
export { BAAN, AANVALLEN, GRADEN, graadVan, REN, SCHOP } from "./regels/aanvallen.js";
export { SCHIET, AFSTANDSWAPENS, schietWaarden, munitieTekst } from "./regels/schieten.js";
export { maakStrijder, tegenStrijder } from "./regels/strijder.js";
