// De beurtvolgorde bovenin: portretjes met hun leven, wie nu aan de beurt is vooraan. Tik erop = kiezen.
import { el, vulMet } from "../../kern/dom.js";
import { overeind } from "../../spel/strijd.js";
import { portret } from "../../kern/podium.js";
import { drukknop, meter } from "../onderdelen.js";

// kant(x): "mij", "wij" of "zij" (de kleur); mijnTeam: wie van hen neer mag blijven staan in de rij
export function maakBeurtrij(stage, { g, F, kant, mijnTeam, kies }) {
  const rij = el("div", { className: "beurtrij", title: "Wie er aan de beurt komt" }), P = {};
  for (const x of Object.values(g.s)) {
    const c = el("canvas"), leven = meter();
    portret(c, F[x.id].look, x.team === "a" ? 28 : -28);
    P[x.id] = { leven, e: drukknop({ klas: `bpion ${kant(x)}`, titel: x.naam, stil: true, onclick: () => kies(x.id) }, c, leven.el) };
  }
  stage.append(rij);
  return {
    bij({ aan, doel }) {
      for (const x of Object.values(g.s)) {
        P[x.id].leven.zet(x.hp / x.maxHp);
        P[x.id].e.classList.toggle("doel", x.id === doel); P[x.id].e.classList.toggle("neer", !overeind(x));
      }
      const i = Math.max(0, g.volgorde.indexOf(aan)), orde = [...g.volgorde.slice(i), ...g.volgorde.slice(0, i)].map((id) => g.s[id]);
      const lijst = [...orde.filter(overeind), ...orde.filter((x) => !overeind(x) && x.team === mijnTeam)].map((x) => P[x.id].e);
      // alleen als er iets verandert (anders verlies je een tik die net bezig is)
      if (lijst.length !== rij.children.length || lijst.some((e, j) => rij.children[j] !== e)) vulMet(rij, lijst);
      lijst.forEach((e, j) => e.classList.toggle("nu", j === 0));
    },
  };
}
