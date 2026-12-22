// De tips in een gevecht: pas als ze nodig zijn, en alleen als jij aan de beurt bent. De eerste twee
// gevechten leren lopen, slaan, mikken, verdedigen en rusten; het drankje komt zodra je het nodig hebt.
import { AANVALLEN } from "../../spel/regels.js";
import { VAARDIGHEDEN } from "../../spel/vaardigheden.js";
import { isStaand } from "../../kern/app.js";
import { toonLes, geleerd, leerde } from "../../kern/les.js";

const LEERT = { lopen: ["vooruit", "renvooruit"], slaan: Object.keys(AANVALLEN), mikken: Object.keys(AANVALLEN) };
export function maakLessen(B) {
  const begin = B.gebiedId === "woud" && [0, 1].includes(B.n) && B.ctx.save.winst < 5 && !B.vooraf;
  let nu = null, tip = null;
  // welke tip past nu? (één tegelijk; de dringendste eerst)
  const kies = (o) => {
    const x = B.g.s[B.doel], bij = o.snel?.mag, wil = (id, als) => als && !geleerd(id);
    if (wil("drank", o.drink?.mag && B.ik.hp < B.ik.maxHp * 0.45)) return ["drank", "drink"];
    if (!begin) return null;
    if (wil("lopen", !bij && o.vooruit?.mag)) return ["lopen", "vooruit"];
    if (wil("slaan", bij)) return ["slaan", "snel"];
    if (wil("rust", o.rust?.mag && B.ik.sta < B.ik.maxSta * 0.35)) return ["rust", "rust"];
    if (wil("dreiging", x?.plan && (["zwaar", "schop"].includes(x.plan.toon) || VAARDIGHEDEN[x.plan.toon]))) return ["dreiging", "verdedig"];
    if (wil("mikken", bij && B.n === 1)) return ["mikken", "mik"];
    return null;
  };
  return {
    beurt(o) {
      const k = kies(o); nu = k?.[0] ?? null;
      tip = k ? toonLes([[k[0], () => B.H.plek(k[1]), { blijf: true, hoog: () => (isStaand() ? B.stage.getBoundingClientRect().top + 6 : null) }]]) : null;
    },
    // je koos een zet: bij lopen, slaan en mikken telt alleen de goede, anders zie je hem nog eens
    gekozen(a) { tip?.weg(); tip = null; if (nu && (!LEERT[nu] || LEERT[nu].includes(a))) leerde(nu); nu = null; },
  };
}
