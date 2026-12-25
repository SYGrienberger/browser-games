// Een makker roept iets tijdens het gevecht (data/kreten.js): wie met je meeloopt vanaf de kant, wie meevecht vanuit de ring.
// In een ballon, met zijn stem. Niet te vaak: PER per gevecht, en nooit door de verteller heen.
import { MAKKERS } from "../../data/makkers.js";
import { KRETEN } from "../../data/kreten.js";
import { GROND } from "../../kern/podium.js";
import { kopballon } from "../../ui/onderdelen.js";
import { bijVertrek } from "../../kern/schermen.js";
import * as S from "../../kern/geluid.js";

const PER = 5, TUSSEN = 3;                           // hoogstens zoveel per gevecht, met zoveel zetten ertussen (hulp en winst altijd)
export function maakMakkerroep(B) {
  const wie = B.ik.hulp?.id ?? Object.keys(MAKKERS).find((id) => Object.values(B.g.s).some((b) => b.team === B.ik.team && b.naam === MAKKERS[id].naam));
  if (!wie || B.vooraf) return;
  const in_ = Object.keys(B.g.s).find((id) => id !== B.IK && B.g.s[id].team === B.ik.team && B.g.s[id].naam === MAKKERS[wie].naam), zei = new Set();
  let n = 0, laatst = -TUSSEN, bal = null, klok = 0;
  const roep = (soort, altijd = false) => {
    if (zei.has(soort) || S.praat() || (!altijd && (n >= PER || B.g.log.length - laatst < TUSSEN))) return;
    zei.add(soort); n++; laatst = B.g.log.length;
    const keus = KRETEN[wie][soort], t = keus[(B.g.seed + n) % keus.length];
    bal?.weg(); clearTimeout(klok);
    bal = kopballon(B.wereld, `${MAKKERS[wie].naam}: ${t}`, { klas: "lang" });
    S.zeg(`"${t}"`); klok = setTimeout(() => { bal?.weg(); bal = null; }, 1600 + t.length * 45);
  };
  // elk beeld (camera.js): hij blijft bij wie roept, en binnen het beeld
  B.makkerroep = (breed) => { if (!bal) return; const p = in_ ? B.ruimte.boven(B.F[in_], 205) : B.ruimte.punt(Math.max(70, B.F[B.IK].x - 90), GROND - 235, 0); bal.op(p.x, Math.max(bal.el.offsetHeight + 4, p.y), [0, breed]); };
  bijVertrek(() => clearTimeout(klok));
  const schrijf = B.schrijf;
  B.schrijf = (e) => {
    schrijf(e);
    if (e.type === "hulp") roep("hulp", true);
    else if (e.type === "ko" && e.winnaar) { if (e.winnaar === B.ik.team) roep("winst", true); }
    else if (e.type === "aanval" && e.wie === B.IK && e.raak && (e.crit || e.graad === "voltreffer")) roep("raak");
    else if ((e.type === "aanval" || e.type === "gif") && B.ik.hp > 0 && B.ik.hp < B.ik.maxHp * 0.3) roep("laag");
  };
  B.kreetBegin = () => roep("begin");
}
