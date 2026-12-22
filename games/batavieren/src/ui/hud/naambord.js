// Meer dan twee strijders (missies en raids): boven elke strijder zijn naam en leven, een ring om je
// doelwit, en bovenin de beurtvolgorde (hud/beurtrij.js).
import { el, vulMet } from "../../kern/dom.js";
import { overeind, samenspel } from "../../spel/strijd.js";
import { GROND } from "../../kern/podium.js";
import { meter } from "../onderdelen.js";
import { icoon } from "../pixel.js";
import { maakBeurtrij } from "./beurtrij.js";

const kort = (naam) => (naam.length > 10 ? naam.split(" ")[0] : naam);
const LAAG = 0.3;                       // onder dit deel van zijn leven knippert zijn balk

// g: het gevecht; F: de figuren per id; ikId: wie jij bent; kies(id): iemand aangetikt
export function maakPloeg(stage, wereld, { g, F, ikId, kies }) {
  const ik = g.s[ikId], kant = (x) => (x.id === ikId ? "mij" : x.team === ik.team ? "wij" : "zij");
  stage.classList.add("groep");
  const ring = el("div", { className: "doelring" });
  wereld.append(ring);

  const B = {};
  for (const x of Object.values(g.s)) {
    const nr = el("em"), staat = el("span"), leven = meter({ klas: "wbalk", getal: nr });
    B[x.id] = { e: el("div", { className: `wbord ${kant(x)}` }, el("div", { className: "wnaam" }, el("b", { textContent: x.id === ikId ? "JIJ" : kort(x.naam) }), staat), leven.el), leven, nr, staat, hoog: 0 };
    wereld.append(B[x.id].e);
  }
  const rij = maakBeurtrij(stage, { g, F, kant, mijnTeam: ik.team, kies });

  let doel = null;
  return {
    // aan: wie nu aan de beurt is (de motor is soms al een stap verder dan het beeld)
    bij({ aan, doel: d }) {
      doel = d;
      for (const x of Object.values(g.s)) {
        const b = B[x.id], laag = x.hp <= x.maxHp * LAAG;
        b.leven.zet(x.hp / x.maxHp);
        b.nr.textContent = x.hp;
        b.e.classList.toggle("laag", laag); b.e.classList.toggle("doel", x.id === doel); b.e.classList.toggle("aan", x.id === aan);
        b.e.style.display = overeind(x) || x.team === ik.team ? "" : "none";
        b.e.classList.toggle("neer", !overeind(x));
        const dekt = x.verdedigt && x.dekt ? `DEKT ${g.s[x.dekt].id === ikId ? "JOU" : g.s[x.dekt].naam.split(" ")[0]}` : "";
        const t = !overeind(x) ? (x.geholpen ? "UIT" : "NEER") : samenspel(g, ik, x) ? "SAMEN!" : x.open ? "OPEN" : dekt;
        if (b.staat.dataset.t !== `${t}${x.verdedigt}`) { b.staat.dataset.t = `${t}${x.verdedigt}`; b.staat.className = t === "SAMEN!" ? "goed" : ""; vulMet(b.staat, x.verdedigt && overeind(x) ? icoon("schild", 0.8) : null, t); }
      }
      rij.bij({ aan, doel });
    },
    // elke frame: de borden boven de hoofden, even groot hoe ver de camera ook uitzoomt. Zouden ze
    // over elkaar vallen, dan gaat het volgende een rij omhoog. top: zo hoog in beeld mogen ze komen (onder de HUD).
    frame(schaal, top) {
      const k = 1 / schaal, breed = 58 * k, rijen = [], plek = [];
      for (const x of Object.values(g.s).filter((x) => B[x.id].e.style.display !== "none").sort((p, q) => F[p.id].x - F[q.id].x)) {
        const f = F[x.id]; let r = 0;
        while (rijen[r] != null && f.x - rijen[r] < breed) r++;
        rijen[r] = f.x;
        plek.push([x, f, r]);
      }
      for (const [x, f, r] of plek) {
        const y = Math.max(GROND - (!overeind(x) ? 60 : x.grootte > 1 ? 270 : 195) - r * 21 * k, GROND - (GROND - top) * k + (20 + (rijen.length - 1 - r) * 21) * k);
        B[x.id].hoog = y - 20 * k;
        Object.assign(B[x.id].e.style, { left: `${f.x}px`, top: `${y}px`, transform: `translate(-50%, -100%) scale(${k})` });
      }
      const d = F[doel], toon = !!d && overeind(g.s[doel]);
      ring.style.display = toon ? "" : "none";
      if (toon) { const w = 92 * (g.s[doel].grootte > 1 ? 2.2 : 1); Object.assign(ring.style, { left: `${d.x - w / 2}px`, width: `${w}px`, top: `${GROND - 11}px` }); }
    },
    // waar iets boven iemands hoofd past zonder over zijn bord te vallen
    boven: (id) => B[id].hoog,
    // iemand wijst deze vijand aan (een kreet)
    wijs(id) { const e = B[id]?.e; if (!e) return; e.classList.remove("wijs"); void e.offsetWidth; e.classList.add("wijs"); },
  };
}
