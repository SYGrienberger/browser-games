// Elk beeld: de camera (regie.js) en de ruimte (ruimte.js), met de pijl boven je doelwit en wat je tegenstanders van plan zijn.
import { kopballon } from "../../ui/onderdelen.js";
import { el } from "../../kern/dom.js";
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
  let vorig = performance.now();
  function camera(nu) {
    const dt = Math.min(0.1, (nu - vorig) / 1000); vorig = nu;
    B.terrein?.frame(nu);
    B.regie.frame(nu, dt); B.script.frame(nu); B.tribune.frame(nu, dt); B.lucht.frame(); B.veer.frame(nu, dt); B.mimiek.frame(nu); B.sporen.frame();
    const d = B.F[B.doel], meer = !!d && vijanden(B.g, B.ik).length > 1, Z = B.zicht(), R = B.ruimte, nu_ = R.nu();
    if (B.begonnen) kijkNaar();
    R.frame(nu, { doel: B.ploeg && meer && !B.stage.classList.contains("verborgen") ? d : null, protagonisten: B.stage.classList.contains("verborgen") ? B.figs : nu_ ?? (B.wachten ? [B.F[B.IK], d] : [B.F[B.beurtVan]]) });
    const smal = Z < 640;                                  // staand op een telefoon: boven de borden blijft plaats voor een voornemen, onder de beurtrij en het terreinbord
    B.ploeg?.frame(smal ? 110 : 136, R.boven, smal, Z);
    B.kreten?.frame(Z); B.makkerroep?.(Z);
    // de pijl boven je doelwit (alleen als er iets te kiezen is)
    pijl.style.display = meer ? "" : "none";
    if (meer) { pijl.style.left = `${R.boven(d).x - 6}px`; pijl.style.top = `${B.ploeg.boven(B.doel) - 15}px`; }
    for (const [id, v] of Object.entries(voornemens)) {
      // alleen wat je moet zien aankomen: een zware klap, een trap of een vaardigheid
      const x = B.g.s[id], dreigt = ["zwaar", "schop", "schiet"].includes(x.plan?.toon) || !!VAARDIGHEDEN[x.plan?.toon];
      const t = B.toonPlannen && x.hp > 0 && dreigt && !B.g.terrein?.mist ? voornemenTekst(x.plan, "", x.plan.doel && x.plan.doel !== B.IK ? B.g.s[x.plan.doel]?.naam : null) : null;
      const T = TRUCS[x.truc], stil = !t && B.toonPlannen && x.hp > 0 && !B.g.terrein?.mist && GEWOONTE[T?.soort]?.(x, B.ik) ? `${x.naam} ${T.ziet}` : null;
      v.zeg(t ?? stil);
      if (t ?? stil) {
        const p = R.boven(B.F[id], x.grootte > 1 ? 300 : 222), b = v.el.offsetWidth + 12, h = v.el.offsetHeight + 9, px = Math.max(b / 2, Math.min(Z - b / 2, p.x));   // 9: het bolletje eronder; rechts blijft hij onder de knop Veld
        v.op(p.x, B.ploeg ? B.ploeg.vrij(px, B.ploeg.boven(id) - (id === B.doel ? 14 : 0), b, h, smal ? 68 : px + b / 2 > Z - 75 ? 134 : 100) - h : Math.max(smal ? 4 : 60, p.y), [0, Z]);
      }
    }
  }
  // ieder kijkt naar wie hij voor zich heeft: jij naar je doelwit, de rest naar wie het dichtst bij staat
  function kijkNaar() {
    for (const x of Object.values(B.g.s)) {
      const f = B.F[x.id], ander = x.id === B.IK && B.g.s[B.doel]?.team !== x.team ? B.F[B.doel] : null;
      f.tegen = ander ?? Object.values(B.g.s).filter((y) => y.team !== x.team && y.hp > 0).map((y) => B.F[y.id]).sort((p, q) => Math.abs(p.x - f.x) + Math.abs(p.z - f.z) * 40 - Math.abs(q.x - f.x) - Math.abs(q.z - f.z) * 40)[0] ?? null;
      if (f.tegen && Math.sign(f.tegen.x - f.x) !== Math.sign(f.yaw)) f.tegen = null;       // die staat achter hem
    }
  }
  Object.assign(B, { camera });
}
