// Het grootboek: de delen van de save die de server zelf bijhoudt, omdat ze je sterker maken of
// op de ranglijst staan. De server past ze alleen aan met dezelfde code als het spel:
//   gevechten   worker/scheidsrechter.js (naspelen, beloning, ervaring)
//   handelingen spel/handelingen.js (kopen, verkopen, verven, aantrekken, punten verdelen, kiezen, reizen)
//   raids       worker/raid.js
// De rest van de save (naam en uiterlijk, waar je bent, wat je al zag) is van de speler zelf.
//
// Het spel past alles eerst zelf toe (dan hoef je nergens op te wachten) en neemt daarna de stand
// van de server over (kern/handel.js: neemOver). Wat je offline of met de hand verandert, telt
// dus niet: de server wint.
import { vulAan } from "./winkel.js";
import { beginMoves } from "./moves.js";
import { beginXp, beginSoul } from "./level.js";
import { beginTocht } from "./tocht.js";
import { leegPrikbord } from "./prikbord.js";
import { legeKoopman } from "./koopman.js";
import { legeBand } from "./band.js";
import { legePrestaties } from "./prestaties.js";

export const GROOTBOEK = [
  "winst", "verlies", "voortgang", "verhaal", "vlaggen", "overleven", "vrij", "duel", "raids",   // gevechten (raids: hoe vaak je elke raidbaas versloeg)
  "goud", "inventaris", "aan", "teller", "moves", "kisten", "pech", "gevonden",                                    // spullen en moves
  "ervaring", "punten", "soul",                                                         // je level (spel/level.js)
  "keuzes",                                                                             // het verhaal (data/keuzes.js)
  "band",                                                                               // je makkers: wat je zei, wie er meeloopt, je aandenkens (spel/makkers.js)
  "tocht",                                                                              // waar je bent, je wonden, je bed en drankjes (spel/tocht.js)
  "prikbord",                                                                           // de klussen van vandaag en de baas van de week (spel/prikbord.js)
  "koopman",                                                                            // hoeveel kisten je vandaag kocht (spel/koopman.js)
  "schroot",                                                                            // van gesloopte spullen (spel/slopen.js)
  "vete", "prestaties", "ronde",                                                        // wie je zoekt (spel/vete.js), je prestaties en je titel, nieuw spel+ (data/ronde.js)
  "clan",                                                                               // wat je clan je geeft (spel/clan.js)
];

const kopie = (x) => (x === undefined ? undefined : structuredClone(x));
export const grootboekVan = (save) => Object.fromEntries(GROOTBOEK.map((k) => [k, kopie(save[k])]));
// De save van de speler, met daarover wat de server zelf weet.
export function metGrootboek(data, boek) {
  const s = vulAan(structuredClone(data));
  for (const k of GROOTBOEK) if (boek?.[k] !== undefined) s[k] = kopie(boek[k]);
  s.voortgang ??= {}; s.vlaggen ??= {}; s.vrij ??= {};
  return vulAan(s);
}
// Velden die nooit uit de save komen, ook niet de eerste keer: die geeft alleen de server. Je level
// begint op wat het grootboek zelf aan verhaal heeft gezien.
const VAN_SERVER = { schroot: () => 0, koopman: () => legeKoopman(), moves: (boek) => beginMoves(boek.voortgang), raids: () => ({}), kisten: () => [], pech: () => ({}), gevonden: () => [], ervaring: (boek) => beginXp(boek.voortgang, boek.verhaal), punten: () => ({}), soul: () => beginSoul(), vete: () => null, prestaties: () => legePrestaties(), ronde: () => 0, clan: () => null, prikbord: leegPrikbord, keuzes: () => ({}), band: legeBand, tocht: (boek) => beginTocht(boek.voortgang) };
// Het allereerste grootboek van een speler: de save als beginstand, behalve wat alleen de server geeft.
export function eersteBoek(data) {
  const boek = grootboekVan(metGrootboek(data, {}));
  for (const [k, f] of Object.entries(VAN_SERVER)) boek[k] = f(boek);
  return boek;
}
// Een grootboek van vóór een nieuw veld: één keer aanvullen uit de save (de beginstand).
export function aangevuld(boek, data) {
  if (!data) return boek;
  const s = vulAan(structuredClone(data));
  let nieuw = false;
  for (const k of GROOTBOEK) if (boek[k] === undefined && s[k] !== undefined) { boek[k] = VAN_SERVER[k] ? VAN_SERVER[k](boek) : kopie(s[k]); nieuw = true; }
  return nieuw;
}
