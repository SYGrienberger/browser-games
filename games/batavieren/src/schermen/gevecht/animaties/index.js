// De animatie bij elke gebeurtenis van de motor (doe() in spel/strijd.js). Een nieuwe gebeurtenis: een
// functie (B, e) in een van deze bestanden en een regel in ANIMATIES.
import { VAARDIGHEDEN } from "../../../spel/vaardigheden.js";
import { tween, ease } from "../../../kern/dom.js";
import { aanval } from "./klap.js";
import { wisselWapen } from "./schot.js";
import { schop, duw, opgevangen, help } from "./beweging.js";
import { baasaanval, baasklap, vergiftigd, gif, los } from "./baas.js";
import { fase, bezield, pantserWeg, ko } from "./toestand.js";
import { terrein } from "./terrein.js";
import { MOVEBEELD, beginMove, moveKlap, isMoveKlap, moveLopen, eindeMove } from "./move/move.js";
import { truc } from "./truc.js";
import { opTempo } from "../tempo.js";
import { beslissend } from "../nadruk.js";
import { uitdagen } from "./uitdagen.js";
import { verdedig, rust, publiek, vaardigheid, herstel, offer, drink, steen, hulp, moe, tegenaanval, dek, verdoofd, suf, verzwakt, mod } from "./acties.js";

const ANIMATIES = {
  aanval: (B, e) => (e.soort === "baas" ? baasklap(B, e) : isMoveKlap(B, e) ? moveKlap(B, e) : aanval(B, e)), lopen: moveLopen, schop, duw, opgevangen, help, fase, bezield, pantserweg: pantserWeg, ko,
  verdedig, uitdagen, rust, publiek, vaardigheid: (B, e) => (VAARDIGHEDEN[e.id].baas ? baasaanval(B, e) : MOVEBEELD[e.id] ? beginMove(B, e) : vaardigheid(B, e)), herstel, offer, drink, steen, hulp, moe, tegenaanval, dek, verdoofd, suf, vergiftigd, gif, los, terrein, zwak: verzwakt, mank: verzwakt, stil: verzwakt, versterkt: verzwakt, mod, truc,
};

export const speel = (B, ev) => opTempo(() => beelden(B, ev)).finally(() => B.nadruk.gewoon());
async function beelden(B, ev) {
  B.begonnen = true; B.beurt = null;    // de vaardigheid die nu bezig is: { wie, id, keer }
  B.terugNa = [];                       // wie voor een ander sprong, gaat na de klap terug: [figuur, x]
  B.slotklap = beslissend(ev);          // de klap die het gevecht beslist: in slow motion (nadruk.js)
  for (const e of ev) {
    if (!B.actief()) return;
    B.schrijf(e);
    regisseer(B, e);
    await wisselWapen(B, e);
    if (e === B.slotklap) B.nadruk.slot(e);
    await ANIMATIES[e.type]?.(B, e);
    B.hudBij();
    if (e.type === "aanval") for (const [f, x] of B.terugNa.splice(0)) { const van = f.x; await tween(200, (t) => { f.x = van + (x - van) * ease(t); }); }
  }
  await eindeMove(B);
  B.ruimte.paar(null, null); B.regie.klaar();
}
// Wie staat er tegenover wie, en van waar kijk je ernaar (regie.js)?
function regisseer(B, e) {
  const ver = !!e.schot || (e.type === "vaardigheid" && !!MOVEBEELD[e.id]) || B.beurt?.K;
  if (e.wie && e.doel) B.ruimte.paar(e.wie, e.doel, !ver || Math.abs(B.F[e.wie].x - B.F[e.doel].x) < 150);
  if (e.type === "ko" && e.winnaar) return B.regie.shot("neer", B.g.s[e.wie].team === "a" ? "b" : "a");
  const team = B.g.s[e.wie]?.team, groot = (B.g.s[e.wie]?.grootte ?? 1) > 1;
  if (e.type === "vaardigheid") B.regie.shot(groot ? "baas" : MOVEBEELD[e.id] ? "spreuk" : "slag", team);
  else if ((e.type === "aanval" || e.type === "schop") && !B.beurt) B.regie.shot(e.schot ? "schot" : groot ? "baas" : "slag", team);
}
