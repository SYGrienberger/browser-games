// Wat een gewonnen of verloren gevecht oplevert, zonder beeld of geluid: hetzelfde in het spel en op
// de server (worker/scheidsrechter.js), zodat de server een gevecht kan naspelen en de beloning zelf
// kan uitrekenen. Een verwerk-functie past de save aan en geeft terug wat er in beeld moet.
import { vrijTegen, vrijStand } from "../vrijspel.js";
import { metClan } from "../../spel/clan.js";
import { verdienKist, kistVan, KIST_PER } from "../../spel/buit.js";

// Een verhaalgevecht n in gebied G. De eerste keer: de volle beloning en een stap verder in het
// verhaal (van een baas ook een kist); een herhaling: de helft. Verloren: niets (en je gaat dood: spel/tocht.js). bonus: van het publiek.
// Het geld van je clan (clan) en wat je leerde (les: uit.moves, spel/moves.js) komen in het resultaat.
export const verhaalVerwerk = (G, save, n, gewonnen, o) => ({ ...metClan(save, () => verhaal(G, save, n, gewonnen, o)), les: o.uit?.moves ?? null });
function verhaal(G, save, n, gewonnen, { bonus = 0 }) {
  const T = G.tegen(save, n), eerste = n === G.stand(save);
  const buit = gewonnen ? (eerste ? T.beloning : Math.round(T.beloning / 2)) + bonus : 0;
  save.goud += buit;
  if (gewonnen) { save.winst++; if (eerste) save.voortgang[G.id] = G.stand(save) + 1; } else save.verlies++;
  const baas = !!T.baas && eerste && gewonnen;
  return { buit, bonus, eerste, baas, kist: baas ? verdienKist(save, kistVan(G.id)) : null };
}

// Vrij spel: de beloning van de tegenstander (en het publiek), en elke vijfde
// overwinning in dit gebied een kist. Verloren: niets.
export const vrijVerwerk = (G, save, ...rest) => metClan(save, () => vrij(G, save, ...rest));
function vrij(G, save, gewonnen, bonus = 0) {
  const T = vrijTegen(save, G), stand = vrijStand(save, G.id);
  const buit = gewonnen ? T.beloning + bonus : 0;
  save.goud += buit; stand.p++;
  if (gewonnen) { save.winst++; stand.w++; } else save.verlies++;
  const kist = gewonnen && stand.w % KIST_PER === 0 ? verdienKist(save, kistVan(G.id)) : null;
  return { buit, bonus, stand, kist };
}

// Het publiek geeft een bonus: een tiende van de meter (alleen als je wint en het publiek echt is).
export const publiekBonus = (uit) => (uit.gewonnen ? Math.max(0, Math.round((uit.publiek ?? 0) / 10)) : 0);
