// De trucs van verhaalvechters (vaardigheden/trucs.js) in de motor: opladen, verstoren en de twee gewoontes.
//   strijder.truc       zijn truc
//   strijder.laadt      hij is een beurt aan het opladen; een schop of duw breekt dat af, en dan is hij een beurt van slag
//   strijder.verstoord  "raak" of "schop": geraakt sinds zijn vorige beurt (strijd.js wist het na zijn beurt)
// Gebeurtenis: truc { wie, id, uit, tekst? }, met uit: laadt, raak (hij lukte) of doorzien.
import { TRUCS } from "../vaardigheden/trucs.js";
import { schuifPubliek, afstand, overeind } from "./veld.js";

export const isGewoonte = (x, soort) => TRUCS[x?.truc]?.soort === soort;
function doorzien(g, ik, hij, ev, tekst) {
  ik.open = true;
  ev.push({ type: "truc", wie: ik.id, id: ik.truc, uit: "doorzien", tekst });
  if (hij) schuifPubliek(g, hij, 10, ev, "Doorzien! Het publiek lacht hem uit.");
}
// hij werd geschopt, geduwd of echt geraakt
export function stoor(g, hij, door, hoe, ev) {
  if (!hij.truc || hij.hp <= 0) return;
  if (hoe === "schop" || !hij.verstoord) hij.verstoord = hoe;
  if (hij.laadt && hoe === "schop") {
    delete hij.laadt; (hij.afkoel ??= {})[hij.truc] = 3;
    doorzien(g, hij, door, ev, "Je schopt hem uit balans! Hij wankelt.");
    hij.verdoofd = true; ev.push({ type: "verdoofd", wie: hij.id });
  }
}
// slaat hij terug op deze geblokte klap?
export const riposteert = (g, hij, ik) => isGewoonte(hij, "riposte") && overeind(hij) && overeind(ik) && !hij.verdoofd && !g.klaar && afstand(hij, ik) <= hij.W.bereik && hij.tegenBeurt !== g.log.length;
// wat een truc extra van de motor mag gebruiken (motorVoor in motor.js)
export const trucMotor = (g, ik, hij, ev, id) => ({
  laadt: () => { ik.laadt = true; delete ik.afkoel[id]; ev.push({ type: "truc", wie: ik.id, id, uit: "laadt" }); },
  laatLos: () => { delete ik.laadt; },
  truc: (uit, tekst) => { if (uit === "doorzien") doorzien(g, ik, hij, ev, tekst); else ev.push({ type: "truc", wie: ik.id, id, uit }); },
});
