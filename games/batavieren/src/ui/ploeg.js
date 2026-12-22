// Wat je extra ziet als er meer dan twee strijders zijn (missies en raids), en de kreten in een raid:
//
//   maakPloeg   boven elke strijder zijn naam en leven, een ring om je doelwit, en bovenin de
//               beurtvolgorde: portretjes, wie nu aan de beurt is vooraan. Tik op een portret = kiezen
//   doelRij     de vijanden als knoppen bij de aanvallen (HUD en pult), zoals mikRij in hud.js
//   maakKreten  de knop met kreten voor de andere spelers (KRETEN in data/raids.js) en de ballonnen
import { el } from "../kern/dom.js";
import { overeind, samenspel } from "../spel/strijd.js";
import { portret, GROND } from "../kern/podium.js";
import { toonToets } from "../kern/toetsen.js";
import { px } from "./pixel.js";

const deel = (x) => `${Math.max(0, (x.hp / x.maxHp) * 100)}%`;
const kort = (naam) => (naam.length > 10 ? naam.split(" ")[0] : naam);
const LAAG = 0.3;                       // onder dit deel van zijn leven knippert zijn balk

// g: het gevecht; F: de figuren per id; ikId: wie jij bent; kies(id): iemand aangetikt
export function maakPloeg(stage, wereld, { g, F, ikId, kies }) {
  const ik = g.s[ikId], kant = (x) => (x.id === ikId ? "mij" : x.team === ik.team ? "wij" : "zij");
  stage.classList.add("groep");
  const ring = el("div", { className: "doelring" });
  wereld.append(ring);

  // ---- boven elke strijder
  const B = {};
  for (const x of Object.values(g.s)) {
    const vul = el("i"), nr = el("em"), staat = el("span");
    B[x.id] = { e: el("div", { className: `wbord ${kant(x)}` }, el("div", { className: "wnaam" }, el("b", { textContent: x.id === ikId ? "JIJ" : kort(x.naam) }), staat), el("div", { className: "wbalk" }, vul, nr)), vul, nr, staat, hoog: 0 };
    wereld.append(B[x.id].e);
  }
  // ---- de beurtvolgorde
  const rij = el("div", { className: "beurtrij", title: "Wie er aan de beurt komt" }), P = {};
  for (const x of Object.values(g.s)) {
    const c = el("canvas"), vul = el("i");
    portret(c, F[x.id].look, x.team === "a" ? 28 : -28);
    P[x.id] = { vul, e: el("button", { className: `bpion ${kant(x)}`, title: x.naam, onclick: (e) => { e.stopPropagation(); kies(x.id); } }, c, el("div", {}, vul)) };
  }
  stage.append(rij);

  let doel = null;
  return {
    // aan: wie nu aan de beurt is (de motor is soms al een stap verder dan het beeld)
    bij({ aan, doel: d }) {
      doel = d;
      for (const x of Object.values(g.s)) {
        const b = B[x.id], laag = x.hp <= x.maxHp * LAAG;
        b.vul.style.width = P[x.id].vul.style.width = deel(x);
        b.nr.textContent = x.hp;
        b.e.classList.toggle("laag", laag); b.e.classList.toggle("doel", x.id === doel); b.e.classList.toggle("aan", x.id === aan);
        b.e.style.display = overeind(x) || x.team === ik.team ? "" : "none";
        b.e.classList.toggle("neer", !overeind(x));
        const dekt = x.verdedigt && x.dekt ? `DEKT ${g.s[x.dekt].id === ikId ? "JOU" : g.s[x.dekt].naam.split(" ")[0]}` : "";
        const t = !overeind(x) ? (x.geholpen ? "UIT" : "NEER") : samenspel(g, ik, x) ? "SAMEN!" : x.open ? "OPEN" : dekt;
        if (b.staat.dataset.t !== `${t}${x.verdedigt}`) { b.staat.dataset.t = `${t}${x.verdedigt}`; b.staat.className = t === "SAMEN!" ? "goed" : ""; b.staat.innerHTML = x.verdedigt && overeind(x) ? px("schild", 0.8) : ""; b.staat.append(t); }
        P[x.id].e.classList.toggle("doel", x.id === doel); P[x.id].e.classList.toggle("neer", !overeind(x));
      }
      const i = Math.max(0, g.volgorde.indexOf(aan)), orde = [...g.volgorde.slice(i), ...g.volgorde.slice(0, i)].map((id) => g.s[id]);
      const lijst = [...orde.filter(overeind), ...orde.filter((x) => !overeind(x) && x.team === ik.team)].map((x) => P[x.id].e);
      // alleen als er iets verandert (anders verlies je een tik die net bezig is)
      if (lijst.length !== rij.children.length || lijst.some((e, j) => rij.children[j] !== e)) rij.replaceChildren(...lijst);
      lijst.forEach((e, j) => e.classList.toggle("nu", j === 0));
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

// De vijanden als knoppen: wie je aanvalt. zet(doelen): [{ id, naam, hp, maxHp, afstand, ver, samen, aan }],
// of leeg als er niets te kiezen is. kies({ doel }).
export function doelRij(kies, cls = "doelen") {
  const rij = el("div", { className: cls });
  return {
    rij,
    zet(doelen = []) {
      rij.style.display = doelen.length > 1 ? "" : "none";
      rij.replaceChildren(...doelen.map((d) => {
        const vul = el("i"); vul.style.width = deel(d);
        return el("button", { className: `doelk${d.aan ? " aan" : ""}${d.ver ? " ver" : ""}`, title: `Val ${d.naam} aan, ${d.afstand} ${d.afstand === 1 ? "vak" : "vakken"} van je af (Tab wisselt)${d.samen ? ": een bondgenoot raakte hem net, je klap doet meer" : ""}`,
          onclick: (e) => { e.stopPropagation(); kies({ doel: d.id }); } },
          el("b", { textContent: d.naam }), el("small", { className: d.samen && !d.ver ? "goed" : "", textContent: d.ver ? "te ver" : d.samen ? "samen!" : `${d.hp}` }), vul);
      }));
    },
  };
}

// De kreten: een knop met een lijstje, en een tekstballon boven wie roept.
// kreten: [{ i, tekst, doel? }]; stuur(i, doel); doel(): { id, naam } van wie je nu gekozen hebt
export function maakKreten(stage, wereld, { F, kreten, stuur, doel, boven }) {
  const invul = (k, naam) => k.tekst.replace("{doel}", naam);
  const lijst = el("div", { className: "kreetlijst" });
  const knop = el("button", { className: "kreetknop", title: "Roep iets naar de anderen (C)", innerHTML: px("roep", 1.8), onclick: (e) => { e.stopPropagation(); wissel(); } });
  toonToets(knop, "C");
  const laag = el("div", { className: "kreten" }, knop, lijst);
  function wissel(open = !laag.classList.contains("open")) {
    if (open) lijst.replaceChildren(...kreten.map((k) => el("button", { textContent: invul(k, doel()?.naam ?? "hem"), onclick: (e) => { e.stopPropagation(); wissel(false); stuur(k.i, k.doel ? doel()?.id : undefined); } })));
    laag.classList.toggle("open", open);
  }
  stage.append(laag);
  const ballon = {};
  return {
    wissel,
    // elke frame: de ballonnen volgen wie roept en blijven in beeld (van x0 tot x1)
    frame(x0, x1) {
      for (const [id, b] of Object.entries(ballon)) {
        if (!b.isConnected) { delete ballon[id]; continue; }
        const w = b.offsetWidth / 2 + 6;
        Object.assign(b.style, { left: `${Math.max(x0 + w, Math.min(x1 - w, F[id].x))}px`, top: `${boven(id)}px` });
      }
    },
    toon(wie, i, naam) {
      const k = kreten.find((k) => k.i === i); if (!k || !F[wie]) return;
      ballon[wie]?.remove();
      const b = ballon[wie] = el("div", { className: "kreet", textContent: invul(k, naam ?? "hem") });
      Object.assign(b.style, { left: `${F[wie].x}px`, top: `${boven(wie)}px` });
      wereld.append(b);
      setTimeout(() => b.remove(), 3000);
    },
  };
}
