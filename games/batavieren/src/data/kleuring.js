// De kleurfilter van elke plaat (color grading, zoals in een film): alles in beeld krijgt dezelfde tint, zodat elk gebied zijn
// eigen kleur heeft. De plaat zelf en het licht (data/licht.js) blijven zoals ze zijn; dit ligt er als laatste overheen.
//   diep, hoog   waar het donker en waar het licht is: maal rood, groen, blauw
//   fel          hoe fel de kleuren zijn (1 = gewoon);  hard: hoeveel verschil tussen licht en donker (1 = gewoon)
export const GEWOON = { diep: [1, 1, 1], hoog: [1, 1, 1], fel: 1, hard: 1 };
const FILTER = {
  woud: { diep: [0.86, 1.02, 0.94], hoog: [1.06, 1.04, 0.88], fel: 1.08, hard: 1.06 },         // groene schaduw, warm zonlicht
  zand: { diep: [1, 0.92, 0.96], hoog: [1.05, 1.01, 0.92], fel: 1.08, hard: 1.05 },            // zomers en stoffig
  goud: { diep: [0.98, 0.88, 0.98], hoog: [1.08, 1, 0.86], fel: 1.1, hard: 1.07 },             // Rome: goud op purper
  staal: { diep: [0.9, 0.95, 1.08], hoog: [1.02, 1, 0.96], fel: 0.94, hard: 1.07 },            // het leger: koel en strak
  gif: { diep: [0.78, 1.04, 0.92], hoog: [0.96, 1.08, 0.82], fel: 1.02, hard: 1.1 },           // de Venen: giftig groen
  zee: { diep: [0.84, 0.98, 1.1], hoog: [1.04, 1.02, 0.95], fel: 1.05, hard: 1.05 },           // blauwgroen en zilt
  maan: { diep: [0.9, 1, 1.2], hoog: [1.02, 1.02, 1.04], fel: 0.96, hard: 1.04 },            // nacht: blauw
  gloed: { diep: [0.98, 0.84, 1.04], hoog: [1.1, 0.98, 0.84], fel: 1.12, hard: 1.08 },         // schemer bij het vuur: oranje op paars
  brand: { diep: [1.06, 0.86, 0.92], hoog: [1.06, 0.98, 0.84], fel: 1.02, hard: 1.05 },        // het brandende dorp: dieprood
  ijs: { diep: [0.84, 0.96, 1.14], hoog: [1, 1.02, 1.05], fel: 0.95, hard: 1.08 },
  ruine: { diep: [0.92, 0.92, 1.04], hoog: [1.05, 0.98, 0.9], fel: 0.84, hard: 1.12 },         // oorlog: grauw
};
// Per plaat; staat hij er niet bij, dan die van zijn gebied (het eerste woord van zijn naam)
const PLAAT = {
  arena1: "zand", arena2: "zand", stad1: "goud", bos1: "woud", bos2: "woud", bosrand: "woud", stroper: "woud", deserteur: "gloed", rovershol: "gif", dorpje: "gloed", kamp1: "gloed", kamp2: "gloed", kamp3: "gloed",
  "castellum-nacht": "maan", "castellum-hulptroepen": "gloed", "castellum-kamp": "gloed", "castellum-oefenveld": "zand", "colonia-haven": "maan", "dorp-hek": "maan", "dorp-plein": "brand", "dorp-schuur": "gloed",
  "kust-wad": "maan", "kust-schip": "gloed", "rijn-toren": "brand", "rijn-voorde": "gloed", "rijn-hal": "goud", "hoogland-mijn": "brand", "hoogland-groeve": "staal", "venen-berken": "woud", "venen-kamp": "gloed",
  "vetera-heuvel": "gloed", "vetera-kamp": "gloed", "vetera-tempel": "goud", "vetera-tent": "maan", "vetera-triomf": "goud", "einde-dorp": "gloed", "einde-rome": "goud",
};
const GEBIED = { castellum: "staal", colonia: "goud", dorp: "gloed", venen: "gif", kust: "zee", rijn: "woud", hoogland: "ijs", vetera: "ruine" };
export const kleuringBij = (naam) => FILTER[PLAAT[naam] ?? GEBIED[naam.split("-")[0]]] ?? null;

// Hoe dichter bij de dood, hoe minder kleur er over is, en hoe roder het licht. nood: 0 (gezond) tot 1 (bijna neer).
export function metNood(k, nood) {
  if (nood <= 0.01) return k;
  const mix = (a, b) => a.map((v, i) => v * (1 + (b[i] - 1) * nood));
  return { diep: mix(k.diep, [1.02, 0.86, 0.9]), hoog: mix(k.hoog, [1.08, 0.94, 0.92]), fel: k.fel * (1 - 0.5 * nood), hard: k.hard * (1 + 0.06 * nood) };
}
