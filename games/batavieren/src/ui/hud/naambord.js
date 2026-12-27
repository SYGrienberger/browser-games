// Meer dan twee strijders (missies en raids): boven elke strijder zijn naam en leven, en bovenin de beurtvolgorde (hud/beurtrij.js).
import { el, vulMet } from "../../kern/dom.js";
import { overeind, samenspel } from "../../spel/strijd.js";
import { meter } from "../onderdelen.js";
import { icoon } from "../pixel.js";
import { maakBeurtrij } from "./beurtrij.js";

const kort = (naam) => (naam.length > 10 ? naam.split(" ")[0] : naam);
const LAAG = 0.3;                       // onder dit deel van zijn leven knippert zijn balk

// g: het gevecht; F: de figuren per id; ikId: wie jij bent; kies(id): iemand aangetikt
export function maakPloeg(stage, wereld, { g, F, ikId, kies }) {
  const ik = g.s[ikId], kant = (x) => (x.id === ikId ? "mij" : x.team === ik.team ? "wij" : "zij");
  stage.classList.add("groep");
  const B = {};
  for (const x of Object.values(g.s)) {
    const nr = el("em"), staat = el("span"), leven = meter({ klas: "wbalk", getal: nr });
    B[x.id] = { e: el("div", { className: `wbord ${kant(x)}` }, el("div", { className: "wnaam" }, el("b", { textContent: x.id === ikId ? "JIJ" : kort(x.naam) }), staat), leven.el), leven, nr, staat, hoog: 0 };
    wereld.append(B[x.id].e);
  }
  const rij = maakBeurtrij(stage, { g, F, kant, mijnTeam: ik.team, kies });

  let doel = null, vol = [];                                // vol: wat er dit beeld al hangt, [links, rechts, boven, onder]
  // Waar iets van b × h met zijn midden op x kan hangen, zo dicht mogelijk bij onderkant y, het liefst hoger, niet boven
  // top, en nergens overheen. Geeft de onderkant en houdt de plek bezet.
  function vrij(x, y, b, h, top) {
    const wil = Math.max(y, top + h), buren = vol.filter((q) => x - b / 2 < q[1] + 2 && x + b / 2 > q[0] - 2), ver = (k) => Math.abs(k - wil) + (k > wil ? 30 : 0);
    const k = [wil, ...buren.flatMap((q) => [q[2] - 1, q[3] + h + 1])].filter((k) => k >= top + h && buren.every((q) => k <= q[2] || k - h >= q[3])).sort((p, q) => ver(p) - ver(q))[0] ?? wil;
    vol.push([x - b / 2, x + b / 2, k - h, k]);
    return k;
  }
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
    // elke frame: de borden boven de hoofden, altijd even groot. Zouden ze over elkaar vallen, dan zoekt het volgende de
    // dichtstbijzijnde vrije plek, liefst omhoog. top: zo hoog in beeld mogen ze komen (onder de HUD); punt(f, hoog): waar
    // dat in beeld is; smal: staand op een telefoon (grotere borden, en geen bord voor jou: dat staat op het pult); breed: het zicht.
    frame(top, punt, smal, breed) {
      const W = smal ? 80 : 56, H = smal ? 27 : 19, meer = Object.values(g.s).filter((x) => x.team !== ik.team && overeind(x)).length > 1; vol = [];
      const plek = Object.values(g.s).filter((x) => B[x.id].e.style.display !== "none").map((x) => ({ x, p: punt(F[x.id], !overeind(x) ? 60 : x.grootte > 1 ? 270 : 195) })).sort((a, b) => a.p.x - b.p.x);
      for (const { x, p } of plek) {
        const e = B[x.id], px = Math.max(W / 2 + 2, Math.min(breed - W / 2 - 2, p.x)), h = H + (meer && x.id === doel ? 14 : 0);   // boven je doelwit past de pijl
        const y = smal && x.id === ikId ? Math.max(p.y, top + H) : vrij(px, p.y, W, h, top);
        e.hoog = y - H - 1;
        Object.assign(e.e.style, { left: `${px}px`, top: `${y}px`, transform: "translate(-50%, -100%)", zIndex: 5 });
      }
    },
    // een vrije plek voor iets anders boven de hoofden (een voornemen), na frame(): zie vrij()
    vrij: (...a) => vrij(...a),
    // waar iets boven iemands hoofd past zonder over zijn bord te vallen
    boven: (id) => B[id].hoog,
    // iemand wijst deze vijand aan (een kreet)
    wijs(id) { const e = B[id]?.e; if (!e) return; e.classList.remove("wijs"); void e.offsetWidth; e.classList.add("wijs"); },
  };
}
