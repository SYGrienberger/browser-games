// De animatie bij elke gebeurtenis van de motor (doe() in spel/strijd.js). Een nieuwe gebeurtenis: een
// functie (B, e) in een van deze bestanden en een regel in ANIMATIES.
import { tween, ease } from "../../../kern/dom.js";
import { aanval } from "./klap.js";
import { wisselWapen } from "./schot.js";
import { lopen, schop, duw, opgevangen, help } from "./beweging.js";
import { fase, pantserWeg, ko } from "./toestand.js";
import { verdedig, uitdagen, rust, publiek, vaardigheid, herstel, drink, moe, tegenaanval, dek, verdoofd, suf, verzwakt } from "./acties.js";

const ANIMATIES = {
  aanval, lopen, schop, duw, opgevangen, help, fase, pantserweg: pantserWeg, ko,
  verdedig, uitdagen, rust, publiek, vaardigheid, herstel, drink, moe, tegenaanval, dek, verdoofd, suf, zwak: verzwakt, mank: verzwakt,
};

export async function speel(B, ev) {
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
}
