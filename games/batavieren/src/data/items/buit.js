// Alleen te vinden, niet te koop (missies, kisten in data/kisten.js). Hier horen de legendarische stukken.
import { wapenWaarden } from "./reeks.js";
import { VERSTOPT, RAIDBUIT, EINDBUIT } from "./legendes.js";

export const BUIT = [
  // buit: niet te koop, alleen te vinden (missies, data/missies.js). Een mod (spel/mods.js) maakt hem bijzonder.
  { id: "drakentand", slot: "wapen", tab: "zwaard", winkel: null, waar: [], tier: 2, buit: true, zeldzaam: "legendarisch", naam: "Drakentand", prijs: 300, look: { id: "seax" }, tekst: "Een tand uit de bek van Smeul, zo lang als een zwaard. Hij gloeit nog na." },
  { id: "donarhamer", slot: "wapen", tab: "knots", winkel: null, waar: [], tier: 1, buit: true, zeldzaam: "legendarisch", naam: "Hamer van Donar", prijs: 280, eis: { kracht: 2 }, look: { id: "hamer", stof: "runen" }, bonus: { kracht: 1 }, tekst: "Hij lag in een holle eik waar de bliksem insloeg. Als je hem optilt, gaan je haren overeind staan." },
  { id: "ruitermasker", slot: "helm", tab: "helm", winkel: null, waar: [], tier: 2, buit: true, zeldzaam: "legendarisch", naam: "Masker uit de Waal", prijs: 320, eis: { verdediging: 2 }, look: { id: "galea", stof: "zilver" }, bonus: { hp: 6, charisma: 2 }, tekst: "De zilveren helm van een Bataafse ruiter. Wie hem draagt, kijkt nooit weg." },
  // de getallen zijn die van een Legioensgladius (tier 3), een tikje scherper; te verdienen met de missie "De laatste wacht"
  { id: "wachtzwaard", slot: "wapen", tab: "zwaard", winkel: null, waar: [], tier: 3, buit: true, uniek: true, zeldzaam: "legendarisch", naam: "Zwaard van de Laatste Wacht", prijs: 600, eis: { aanval: 5 }, look: { id: "gladius", stof: "zilver" }, bonus: { beh: 1 }, wapen: { ...wapenWaarden("zwaard", "A", 4, "Zwaard van de Laatste Wacht"), door: 0.3 }, tekst: "Een jaar lang in weer en wind, en geen vlekje roest. Wie het draagt, gaat niet weg voordat hij wordt afgelost." },
  ...VERSTOPT, ...RAIDBUIT, ...EINDBUIT,
];
