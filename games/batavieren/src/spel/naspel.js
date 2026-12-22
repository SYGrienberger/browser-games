// Een gevecht naspelen: dezelfde opzet (strijders, baan, seed) en dezelfde acties geven precies
// hetzelfde gevecht (strijd.js is voorspelbaar). Zo kan de server nagaan of een uitslag klopt, en
// zien spelers in een raid allemaal hetzelfde gevecht.
//
// speelNa(opzet, acties, { ai, kijk }) → het gevecht na afloop (g), of { fout } als de acties niet kloppen.
//   acties  de log van het gevecht ([{ wie, type, doel? }], zie g.log)
//   ai      ids van computerstrijders: hun acties kiest kiesActie hier zelf opnieuw (de log mag ze
//           bevatten, ze worden overgeslagen). Zo kan een speler de keuzes van de tegenstander
//           niet vervalsen.
//   kijk    (g, ik, actie) => … vlak voor elke zet uit de log (om te leren hoe iemand speelt: speelstijl.js)
import { maakGevecht, doe, aanZet } from "./strijd.js";
import { kiesActie } from "./ai.js";

export const MAX_ACTIES = 2000;

export function speelNa(opzet, acties, { ai = [], kijk = null } = {}) {
  const g = maakGevecht(opzet), eigen = acties.filter((a) => !ai.includes(a.wie));
  let i = 0;
  while (!g.klaar && g.log.length < MAX_ACTIES) {
    const ik = aanZet(g);
    if (ai.includes(ik.id)) { doe(g, kiesActie(g, ik.id)); continue; }
    const a = eigen[i++];
    if (!a) break;                                     // de log houdt hier op (gevecht nog bezig)
    if (a.wie !== ik.id) return { fout: `actie ${i}: ${a.wie} is niet aan de beurt maar ${ik.id}` };
    kijk?.(g, ik, a);
    doe(g, a);
  }
  if (i < eigen.length) return { fout: "er zijn acties na het einde van het gevecht" };
  return g;
}

// Een korte vingerafdruk van hoe een gevecht ervoor staat (om twee gevechten te vergelijken).
export const stand = (g) => JSON.stringify({ k: g.klaar, r: g.ronde, p: g.publiek, s: Object.values(g.s).map((x) => [x.id, x.hp, x.sta, x.x, x.stukken.map((st) => st.over)]) });
