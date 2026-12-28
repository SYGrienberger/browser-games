// Wat een gewonnen of verloren gevecht oplevert, zonder beeld of geluid: hetzelfde in het spel en op
// de server (worker/scheidsrechter.js), zodat de server een gevecht kan naspelen en de beloning zelf
// kan uitrekenen. Een verwerk-functie past de save aan en geeft terug wat er in beeld moet.
import { vrijTegen, vrijStand } from "../vrijspel.js";
import { metClan } from "../../spel/clan.js";
import { verdienKist, kistVan, KIST_PER } from "../../spel/buit.js";
import { gooitGeld } from "../publiek.js";

// Een verhaalgevecht n in gebied G. De eerste keer: de volle beloning en een stap verder in het
// verhaal (van een baas ook een kist); een herhaling: de helft. Verloren: niets (en je gaat dood: spel/tocht.js). uit: de uitkomst; bonus: wat het publiek erbij gooit.
// Het geld van je clan (clan) en wat je leerde (les: uit.moves, spel/moves.js) komen in het resultaat.
export const verhaalVerwerk = (G, save, n, gewonnen, o) => ({ ...metClan(save, () => verhaal(G, save, n, gewonnen, o)), les: o.uit?.moves ?? null });
function verhaal(G, save, n, gewonnen, { uit = null }) {
  const T = G.tegen(save, n), eerste = n === G.stand(save);
  const loon = gewonnen ? (eerste ? T.beloning : Math.round(T.beloning / 2)) : 0, bonus = publiekBonus(G, n, T, uit, loon), buit = loon + bonus;
  save.goud += buit;
  if (gewonnen) { save.winst++; if (eerste) save.voortgang[G.id] = G.stand(save) + 1; } else save.verlies++;
  const baas = !!T.baas && eerste && gewonnen;
  return { buit, bonus, eerste, baas, kist: baas ? verdienKist(save, kistVan(G.id)) : null };
}

// Vrij spel: de beloning van de tegenstander (en het publiek), en elke vijfde
// overwinning in dit gebied een kist. Verloren: niets.
export const vrijVerwerk = (G, save, ...rest) => metClan(save, () => vrij(G, save, ...rest));
function vrij(G, save, uit) {
  const T = vrijTegen(save, G), stand = vrijStand(save, G.id);
  const { gewonnen } = uit, loon = gewonnen ? T.beloning : 0, bonus = publiekBonus(G, "vrij", T, uit, loon), buit = loon + bonus;
  save.goud += buit; stand.p++;
  if (gewonnen) { save.winst++; stand.w++; } else save.verlies++;
  const kist = gewonnen && stand.w % KIST_PER === 0 ? verdienKist(save, kistVan(G.id)) : null;
  return { buit, bonus, stand, kist };
}

// Het publiek gooit geld als je wint en er echt iemand kijkt: zoveel procent van je loon als de meter jouw kant op staat.
// Een volle meter verdubbelt dus wat je verdient.
export const publiekBonus = (G, n, T, uit, loon) => (uit?.gewonnen && gooitGeld(G.id, n, T.naam) ? Math.max(0, Math.round((loon * (uit.publiek ?? 0)) / 100)) : 0);
