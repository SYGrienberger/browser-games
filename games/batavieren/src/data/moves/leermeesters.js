// Wie je een move leert: een paar mensen uit het verhaal, één of twee per gebied. Je leert hem alleen als hij hem in dat gevecht
// tegen je gebruikte én je won (spel/moves.js: leerVan). Liet hij hem niet zien, dan vecht je later nog eens tegen hem.
// Alle andere moves verkoopt soms een reiziger, in een willekeurig kamp (spel/reiziger.js).
//   LEERMEESTERS[gebied][n] = move       n: de hoeveelste van het verhaal; hij moet hem zelf kunnen (VERHAAL in ../vijandmoves.js)
export const LEERMEESTERS = {
  woud: { 2: "schildstoot", 3: "berserkergang" },
  noviomagus: { 3: "aardbeving" },
  castellum: { 1: "bloedhaal", 3: "stormram" },
  venen: { 2: "gifkus", 3: "wortelstrik" },
  dorp: { 1: "huilebalk", 3: "magneet" },
  kust: { 1: "harpoen", 3: "bliksemschicht" },
  hoogland: { 1: "wintergreep", 3: "rotsblok" },
  rijn: { 1: "runeketen", 2: "grafkou" },
  colonia: { 1: "jupiter", 3: "vlammentong" },
  vetera: { 1: "wolvenbeet", 4: "tempelvloek" },
};
