// De baan, de aanvallen en hoe goed een klap raakt.
// De bouwstenen van een gevecht: schadesoorten, wapens, pantser, aanvallen en hoe je een strijder
// maakt. Alleen data en kleine rekenregels, geen verloop: dat staat in strijd.js (de motor) en
// ai.js (hoe een computerstrijder kiest). Alles hier is los van de graphics (getest in scripts/check.js).
//
// Kaart van spel/:
//   regels.js    data + maakStrijder            strijd.js   de motor: beurten, acties, gebeurtenissen
//   ai.js        kiesActie (computerstrijders)  naspel.js   een gevecht naspelen uit seed + acties
//   toeval.js    voorspelbaar toeval (seed)     mods.js     eigenschappen van uitrusting (haken)
//   inventaris.js / winkel.js                   wat je hebt, en wat dat in een gevecht betekent

export const BAAN = 9;

export const AANVALLEN = {
  snel: { naam: "Snel", kans: 0.85, maal: 0.6, kost: 8 },
  normaal: { naam: "Normaal", kans: 0.7, maal: 1, kost: 14 },
  zwaar: { naam: "Zwaar", kans: 0.5, maal: 1.7, kost: 24 },
};
// Hoe goed een klap raakt hangt af van hoe ver de worp onder de trefkans blijft (worp r, trefkans k):
//   r ≥ k                    mis
//   net onder k (bovenste deel van de trefkans)   schampt: de klap glijdt af, minder schade, geen
//                            kritiek of verdoving, het pantser slijt minder
//   ver onder k (onderste deel)                   voltreffer: tussen de naden door, het pantserstuk
//                            vangt maar een deel op en de klap komt harder aan
//   daartussen               gewoon raak
// De trefkans zelf (wat de knoppen tonen) blijft de kans om iets te raken, schampen meegerekend.
// deel: welk deel van de trefkans; maal: × de schade na pantser; pantser: × wat het stuk tegenhoudt.
export const GRADEN = {
  schampt: { deel: 0.25, maal: 0.5, pantser: 1, slijt: 0.5 },
  voltreffer: { deel: 0.2, maal: 1.3, pantser: 0.5, slijt: 1.25 },
};
export function graadVan(worp, kans) {
  if (worp >= kans) return "mis";
  if (worp >= kans * (1 - GRADEN.schampt.deel)) return "schampt";
  if (worp < kans * GRADEN.voltreffer.deel) return "voltreffer";
  return "raak";
}
export const REN = { vakken: 3, kost: 12 };
export const SCHOP = { kost: 14, kans: 0.65, duw: 2, schade: [2, 4] };
