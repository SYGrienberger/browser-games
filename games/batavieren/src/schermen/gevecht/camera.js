// De camera, met de pijl boven je doelwit en wat je tegenstanders van plan zijn. Draait elk beeld.
import { kopballon } from "../../ui/onderdelen.js";
import { el } from "../../kern/dom.js";
import { GROND } from "../../kern/podium.js";
import { VAARDIGHEDEN } from "../../spel/vaardigheden.js";
import { vijanden } from "../../spel/strijd.js";
import { voornemenTekst } from "../../spel/ai.js";
import { TRUCS } from "../../spel/vaardigheden/trucs.js";

// een gewoonte (vaardigheden/trucs.js) zie je op het moment dat hij telt: zijn schild is omhoog, of je hebt net geslagen
const GEWOONTE = { riposte: (x) => x.verdedigt, geheugen: (x, ik) => ["snel", "normaal", "zwaar"].includes(ik.vorige) };

export function maakCamera(B) {
  const pijl = el("div", { className: "doelpijl", textContent: "▼" });
  B.wereld.append(pijl);
  // wat een tegenstander van plan is (spel/ai.js: plan), boven zijn hoofd als jij aan de beurt bent
  const voornemens = {};
  B.toonPlannen = false;
  for (const x of Object.values(B.g.s)) if (x.team !== B.ik.team) { voornemens[x.id] = kopballon(B.wereld, "", { denk: true, klas: "dreig" }); voornemens[x.id].zeg(null); }
  const cam = { s: 640 / B.BREED, x: B.BREED / 2 };
  // de camera houdt alle strijders in beeld en zoomt in als ze dichtbij staan. Staand op een
  // telefoon is het beeld smaller (zicht() < 640): dan zie je ze groter (en staan ze aan het begin
  // net niet helemaal in beeld). Met een groep wil je iedereen zien: dan mag hij verder uit, en
  // wordt de achtergrond groter zodat er boven geen gat valt.
  const groep = B.figs.length > 2;
  let bgMaal = 1;
  function camera() {
    const Z = B.zicht(), maal = groep ? 640 / Z : 1, sMin = 640 / B.BREED / maal;   // nooit verder uit dan de achtergrond hoog is
    if (maal !== bgMaal) { bgMaal = maal; const b = B.BREED * maal; Object.assign(B.bg.style, { left: `${(B.BREED - b) / 2}px`, top: `${GROND - GROND * B.k * maal}px`, width: `${b}px`, height: `${360 * B.k * maal}px` }); }
    const xs = Object.entries(B.F).filter(([id]) => B.g.s[id].hp > 0 || B.g.s[id].team === B.ik.team).map(([, f]) => f).map((f) => Math.max(0, Math.min(B.BREED, f.x))), xa = Math.min(...xs), xb = Math.max(...xs);
    const doelS = Math.max(sMin, Math.min(Z < 640 ? 1.15 : 1, (Z - 80) / (Math.abs(xb - xa) + 230)));
    cam.s += (doelS - cam.s) * 0.06;
    const half = Z / 2 / cam.s;
    cam.x += (Math.max(half, Math.min(B.BREED - half, (xa + xb) / 2)) - cam.x) * 0.08;
    const x_ = Math.max(half, Math.min(B.BREED - half, cam.x));
    B.wereld.style.transform = `translate(${Z / 2 - x_ * cam.s}px, ${GROND - GROND * cam.s}px) scale(${cam.s})`;
    B.terrein?.frame();
    B.ploeg?.frame(cam.s, Z < 640 ? 60 : 104);
    B.kreten?.frame(x_ - half, x_ + half); B.makkerroep?.(x_ - half, x_ + half);
    // de pijl boven je doelwit (alleen als er iets te kiezen is)
    const d = B.F[B.doel], toon = !!d && vijanden(B.g, B.ik).length > 1;
    pijl.style.display = toon ? "" : "none";
    if (toon) { pijl.style.left = `${d.x - 6}px`; pijl.style.top = `${B.ploeg.boven(B.doel) - 15}px`; }
    for (const [id, v] of Object.entries(voornemens)) {
      // alleen wat je moet zien aankomen: een zware klap, een trap of een vaardigheid
      const x = B.g.s[id], dreigt = ["zwaar", "schop", "schiet"].includes(x.plan?.toon) || !!VAARDIGHEDEN[x.plan?.toon];
      const t = B.toonPlannen && x.hp > 0 && dreigt && !B.g.terrein?.mist ? voornemenTekst(x.plan, "", x.plan.doel && x.plan.doel !== B.IK ? B.g.s[x.plan.doel]?.naam : null) : null;
      const T = TRUCS[x.truc], stil = !t && B.toonPlannen && x.hp > 0 && !B.g.terrein?.mist && GEWOONTE[T?.soort]?.(x, B.ik) ? `${x.naam} ${T.ziet}` : null;
      v.zeg(t ?? stil);
      if (t ?? stil) v.op(B.F[id].x, B.ploeg ? B.ploeg.boven(id) - 24 - (id === B.doel ? 12 : 0) : GROND - (x.grootte > 1 ? 300 : 222), [x_ - half, x_ + half]);
    }
  }
  Object.assign(B, { camera });
}
