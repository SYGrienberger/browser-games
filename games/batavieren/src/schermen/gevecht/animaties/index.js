// De animatie bij elke gebeurtenis van de motor (doe() in spel/strijd.js). Een nieuwe gebeurtenis: een
// functie (B, e) in een van deze bestanden en een regel in ANIMATIES.
import { VAARDIGHEDEN } from "../../../spel/vaardigheden.js";
import { tween, ease } from "../../../kern/dom.js";
import { aanval } from "./klap.js";
import { wisselWapen } from "./schot.js";
import { schop, duw, opgevangen, help } from "./beweging.js";
import { baasaanval, baasklap, vergiftigd, gif, los } from "./baas.js";
import { fase, pantserWeg, ko } from "./toestand.js";
import { terrein } from "./terrein.js";
import { MOVEBEELD, beginMove, moveKlap, isMoveKlap, moveLopen, eindeMove } from "./move/move.js";
import { truc } from "./truc.js";
import { opTempo } from "../tempo.js";
import { verdedig, uitdagen, rust, publiek, vaardigheid, herstel, offer, drink, hulp, moe, tegenaanval, dek, verdoofd, suf, verzwakt, mod } from "./acties.js";

const ANIMATIES = {
  aanval: (B, e) => (e.soort === "baas" ? baasklap(B, e) : isMoveKlap(B, e) ? moveKlap(B, e) : aanval(B, e)), lopen: moveLopen, schop, duw, opgevangen, help, fase, pantserweg: pantserWeg, ko,
  verdedig, uitdagen, rust, publiek, vaardigheid: (B, e) => (VAARDIGHEDEN[e.id].baas ? baasaanval(B, e) : MOVEBEELD[e.id] ? beginMove(B, e) : vaardigheid(B, e)), herstel, offer, drink, hulp, moe, tegenaanval, dek, verdoofd, suf, vergiftigd, gif, los, terrein, zwak: verzwakt, mank: verzwakt, stil: verzwakt, versterkt: verzwakt, mod, truc,
};

export const speel = (B, ev) => opTempo(() => beelden(B, ev));
async function beelden(B, ev) {
  B.beurt = null;                       // de vaardigheid die nu bezig is: { wie, id, keer }
  B.terugNa = [];                       // wie voor een ander sprong, gaat na de klap terug: [figuur, x]
  for (const e of ev) {
    if (!B.actief()) return;
    B.schrijf(e);
    await wisselWapen(B, e);
    await ANIMATIES[e.type]?.(B, e);
    B.hudBij();
    if (e.type === "aanval") for (const [f, x] of B.terugNa.splice(0)) { const van = f.x; await tween(200, (t) => { f.x = van + (x - van) * ease(t); }); }
  }
  await eindeMove(B);
}
