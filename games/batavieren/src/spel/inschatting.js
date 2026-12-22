// Hoe groot is je kans? De computer speelt het gevecht een paar keer na met jouw leven, spullen en drankjes
// van nu. De speler krijgt geen getal maar een woord (schermen/ontmoeting.js).
import { bouwOpzet } from "../data/gevechten.js";
import { maakGevecht, doe } from "./strijd.js";
import { kiesActie } from "./ai.js";

export function winkans(save, gebied, n, keer = 40) {
  let w = 0;
  for (let i = 0; i < keer; i++) {
    const g = maakGevecht(bouwOpzet(save, gebied, n, 4001 + i * 7919).opzet);
    while (!g.klaar && g.log.length < 600) doe(g, kiesActie(g, g.beurt));
    if (g.klaar === "a") w++;
  }
  return w / keer;
}
const WOORDEN = [[0.75, "Dit win je bijna zeker", "groen"], [0.5, "Een eerlijk gevecht", "goud"], [0.25, "Dit wordt zwaar", "rood"], [0, "Levensgevaarlijk", "rood"]];
export const inWoorden = (kans) => { const [, tekst, kleur] = WOORDEN.find(([v]) => kans >= v); return { tekst, kleur }; };
