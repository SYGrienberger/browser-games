// De + of − op een vakje in je tas: word je er als geheel beter of slechter van als je het aantrekt? Eén getal voor alles
// wat je draagt (hoe hard je slaat × hoe lang je blijft staan), zodat ook je punten en je sets meetellen. Het is een
// schatting voor in beeld; de precieze getallen staan bij Details. Geen scherm nodig: de check leest dit ook.
import { WAPENS, bescherming } from "../../spel/regels.js";
import { vechtwaarden, heelAan, nrNu } from "../../spel/winkel.js";
import { gekozenMoves } from "../../spel/moves.js";
import { VAARDIGHEDEN } from "../../spel/vaardigheden.js";
import { exemplaar, itemVan, waarden } from "../../spel/inventaris.js";

// spreukkracht helpt alleen wie een spreuk meeneemt
const tovert = (save) => gekozenMoves(save).some((id) => VAARDIGHEDEN[id]?.set === "spreuk");
const midden = ([a, b]) => (a + b) / 2;
export function gewicht(save, aan = save.aan) {
  const v = vechtwaarden(save, heelAan(save, aan), nrNu(save)), W = v.W ?? WAPENS[v.wapen], b = bescherming(v.stukken);
  const dicht = (b.snij + b.doorboor + b.stomp) / 300;
  const slaan = (midden(W.schade) + v.kracht * 0.5) * (1 + 0.6 * W.krit + W.verdoof) * (1 + 0.15 * W.door + 0.02 * W.breek + 0.1 * W.schild) * (W.bereik === 2 ? 1.05 : 1) * (1 + 0.02 * v.beh);
  const staan = (v.hp / (1 - Math.min(0.9, dicht * 0.8))) * (1 + 0.02 * v.beh) * (1 + 0.25 * (1 - v.blok));
  // wat niet in die twee past, telt een klein beetje mee
  let rest = v.sta * 0.003 + v.charisma * 0.003 + (tovert(save) ? v.spreuk * 0.01 : 0) + v.mods.length * 0.02 + v.stukken.reduce((t, s) => t + (s.houdt ?? 0), 0) * 0.0005;
  if (v.schiet) rest += midden(v.schiet.schade) * Math.min(8, v.schiet.munitie) * 0.002;
  for (const ref of Object.values(aan)) for (const a of waarden(exemplaar(save, ref))?.aanpassingen ?? []) rest += (a.schade ?? 1) - 1 + (1 - (a.kost ?? 1)) * 0.1 + (a.kans ?? 0);
  return Math.log(slaan) + Math.log(staan) + rest;
}
// Geeft een functie: x → 1 (beter dan wat je nu op die plek draagt), −1 (slechter) of 0 (maakt niks uit).
export function weger(save) {
  const nu = gewicht(save);
  return (x) => { const d = gewicht(save, { ...save.aan, [itemVan(x).slot]: x.uid }) - nu; return Math.abs(d) < 0.001 ? 0 : Math.sign(d); };
}
