// Alles wat meetelt na een gevecht, los van de beloning zelf: het prikbord, je moves, je vete, je prestaties en
// wat een latere ronde extra geeft. Het spel (schermen/gevecht.js), de
// scheidsrechter en de raids (worker/) roepen dit op dezelfde plek aan: na geefXp, vóór naGevecht en verwerk.
// Zet uit.moves (spel/moves.js: telMoves), uit.vete en uit.extra (data/ronde.js), zodat verwerk en het eindscherm het weten, en geeft wat het prikbord zegt.
import { telKlussen } from "./prikbord.js";
import { telMoves } from "./moves.js";
import { kijkVete } from "./vete.js";
import { telPrestaties } from "./prestaties.js";
import { rondeLoon } from "../data/ronde.js";

export function telGevecht(save, gebied, n, uit, nu) {
  if (n?.modus !== "stropop" && n?.id !== "duel") uit.moves = telMoves(save, gebied, n, uit);
  if (n?.modus !== "raid") {       // een raid telt in save.raids; de server weet daar niet meer dan gewonnen of verloren
    telPrestaties(save, gebied, n, uit);
    kijkVete(save, gebied, n, uit);
    uit.extra = rondeLoon(save, gebied, n, uit);
  }
  return telKlussen(save, gebied, n, uit, nu);
}
