// De reiziger: iemand die je niet kent, in een willekeurig kamp, met één move te koop. Elke DEEL reizen is het iemand anders, op
// een andere plek. Wie en waar volgt uit je tocht (worp), dus opnieuw laden helpt niet en de server komt op hetzelfde uit.
//   save.moves.reiziger = { deel, gebied, move, wie }   move: null als je hem kocht (of als er niets meer te leren is)
import { REGELS } from "../data/gevechten.js";
import { BRONNEN } from "../data/moves.js";
import { REIZIGERS } from "../data/moves/reizigers.js";
import { ALLE_MOVES, leer } from "./moves.js";
import { worp, inKamp } from "./tocht.js";
import { Nee } from "./nee.js";

export const DEEL = 7, PRIJS = 3;                         // zoveel reizen blijft hij; hij kost zoveel keer een vrij gevecht
const open = (save) => Object.values(REGELS).filter((G) => G.open(save));
export const reizigersOpen = (save) => (save.voortgang?.noviomagus ?? 0) >= 1;
export const prijsVan = (save) => Math.round((open(save).at(-1).vrij.beloning * PRIJS) / 5) * 5;

// Na elke reis (spel/reizen.js): is het tijd voor een ander?
export function kijkReiziger(save) {
  const M = save.moves, deel = Math.floor(save.tocht.nr / DEEL);
  if (!reizigersOpen(save) || M.reiziger?.deel === deel) return;
  const O = open(save), kan = ALLE_MOVES.filter((id) => BRONNEN[id].n === undefined && O.some((G) => G.id === BRONNEN[id].gebied) && !M.geleerd.includes(id));
  // de helft van de tijd in het nieuwste gebied, anders zomaar ergens
  const G = worp(save, "reiziger-nieuw") < 0.5 ? O.at(-1) : O[Math.floor(worp(save, "reiziger-waar") * O.length)];
  M.reiziger = { deel, gebied: G.id, move: kan[Math.floor(worp(save, "reiziger-wat") * kan.length)] ?? null, wie: Math.floor(worp(save, "reiziger-wie") * REIZIGERS.length) };
}
// De reiziger die er nu is: { ...REIZIGERS[wie], gebied, move, prijs }, of null. gebied: alleen als hij daar zit.
export function reizigerNu(save, gebied = null) {
  const r = save.moves?.reiziger; if (!r?.move || (gebied && r.gebied !== gebied)) return null;
  return { ...REIZIGERS[r.wie], gebied: r.gebied, move: r.move, prijs: prijsVan(save) };
}
export const REIZIGERHANDELING = {
  // { move }: een move kopen van de reiziger in het kamp waar je bent
  leer(save, { move }) {
    const r = reizigerNu(save, save.tocht.gebied);
    if (!inKamp(save) || !r || r.move !== move) throw new Nee("Die verkoopt hier niemand.");
    if (save.goud < r.prijs) throw new Nee("Te duur.");
    if (!leer(save, move)) throw new Nee("Die ken je al.");
    save.goud -= r.prijs; save.moves.reiziger.move = null;
    return { prijs: r.prijs };
  },
};
