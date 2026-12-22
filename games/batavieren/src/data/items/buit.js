// Alleen te vinden, niet te koop (missies, kisten in data/kisten.js). Hier horen de legendarische stukken.
export const BUIT = [
  // buit: niet te koop, alleen te vinden (missies, data/missies.js). Een mod (spel/mods.js) maakt hem bijzonder.
  { id: "drakentand", slot: "wapen", tab: "zwaard", winkel: null, waar: [], buit: true, zeldzaam: "legendarisch", naam: "Drakentand", prijs: 300, look: { id: "seax" }, tekst: "Een tand uit de bek van Nidhögg, zo lang als een zwaard. Hij gloeit nog na." },
  { id: "donarhamer", slot: "wapen", tab: "knots", winkel: null, waar: [], buit: true, zeldzaam: "legendarisch", naam: "Hamer van Donar", prijs: 280, eis: { kracht: 2 }, look: { id: "hamer", stof: "runen" }, bonus: { kracht: 1 }, tekst: "Hij lag in een holle eik waar de bliksem insloeg. Als je hem optilt, gaan je haren overeind staan." },
  { id: "ruitermasker", slot: "helm", tab: "helm", winkel: null, waar: [], buit: true, zeldzaam: "legendarisch", naam: "Masker uit de Waal", prijs: 320, eis: { verdediging: 2 }, look: { id: "galea", stof: "zilver" }, bonus: { hp: 6, charisma: 2 }, tekst: "De zilveren helm van een Bataafse ruiter. Wie hem draagt, kijkt nooit weg." },
];
