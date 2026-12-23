// De truc van een verhaalvechter in beeld (spel/vaardigheden/trucs.js): hij laadt op, hij lukt, of je doorziet hem.
import { wait } from "../../../kern/dom.js";
import { naarPose, GROND } from "../../../kern/podium.js";
import { save, bewaar } from "../../../kern/opslag.js";
import { TRUCS } from "../../../spel/vaardigheden/trucs.js";
import * as S from "../../../kern/geluid.js";

export async function truc(B, e) {
  const f = B.F[e.wie], T = TRUCS[e.id], tegenMij = B.g.s[e.wie].team !== B.ik.team;
  if (e.uit === "laadt") {
    S.speel("grom", { vol: 0.5 });
    B.vonken(f.x, GROND - 120, ["#ff8a2a", "#ffd84a"], 14, 0.8);
    B.fx(f.x, GROND - 200, "HAALT UIT …", "rood");
    await naarPose(f, "borst", 260); return wait(250);
  }
  if (e.uit === "doorzien") {
    S.speel(B.echt ? "juich" : "blok", { vol: 0.6 });
    B.fx(f.x, GROND - 200, "DOORZIEN!", "geel");
    B.vonken(f.x, GROND - 130, ["#ffd84a", "#fff"], 18, 0.9);
    if (tegenMij) { onthoud(T); if (e.tekst) B.roep(e.tekst); }
    return wait(350);
  }
  // de eerste keer dat hij lukt, vertellen we wat je ertegen doet
  if (tegenMij && onthoud(T)) B.roep(`${T.naam}! ${T.tegen}`);
}
// voortaan staat het antwoord ook bij de ontmoeting (ui/vergelijk.js); true: dit was de eerste keer
function onthoud(T) {
  const k = `truc:${T.id}`;
  if (save.gezien?.[k]) return false;
  (save.gezien ??= {})[k] = true; bewaar(); return true;
}
