// De ghost van een speler (spel/speelstijl.js): lijkt hij op wie hij nadoet, blijft hij voorspelbaar voor de
// server, en is hij van een onbekende speler gewoon de AI?
import { faal, ervaren, A } from "./hulp.js";
import { maakGevecht, doe, opties, afstand } from "../../src/spel/strijd.js";
import { kiesActie } from "../../src/spel/ai.js";
import { toeval } from "../../src/spel/toeval.js";
import { speelNa, stand } from "../../src/spel/naspel.js";
import { vechtwaarden } from "../../src/spel/winkel.js";
import { maakStrijder } from "../../src/spel/regels.js";
import { leegStijl, noteer, voegBij, stijlTekst, MAX } from "../../src/spel/speelstijl.js";

const W = vechtwaarden(ervaren), tegen = (o = {}) => maakStrijder({ ...W, id: "b", team: "b", naam: "B", x: 7, ...o });
// Drie spelers met een duidelijke stijl: ze doen het eerste uit hun lijst dat mag (met af en toe iets anders).
const SPELERS = {
  beul: { lijf: ["zwaar", "normaal", "rust"], ver: ["renvooruit", "vooruit"], zone: "hoofd" },
  muur: { lijf: ["verdedig"], om: "snel", ver: ["verdedig", "vooruit"], zone: "romp" },
  trapper: { lijf: ["schop", "snel", "rust"], ver: ["vooruit"], zone: "benen" },
};
function zet(S, g, r) {
  const ik = g.s.a, hij = g.s.b, o = opties(g, "a", "b"), ver = afstand(ik, hij) > ik.W.bereik;
  let lijst = ver ? S.ver : S.lijf;
  if (S.om && !ver && r() < 0.5) lijst = [S.om, ...lijst];
  if (ver && r() < 0.5) lijst = [...lijst].reverse();
  const type = lijst.find((t) => o[t]?.mag) ?? "verdedig";
  return { type, doel: "b", zone: S.zone };
}
const telling = (log, wie) => { const t = {}; let n = 0; for (const a of log) if (a.wie === wie) { t[a.type] = (t[a.type] ?? 0) + 1; n++; } for (const k in t) t[k] /= n; return t; };
const verschil = (p, q) => [...new Set([...Object.keys(p), ...Object.keys(q)])].reduce((t, k) => t + Math.abs((p[k] ?? 0) - (q[k] ?? 0)), 0) / 2;
const samen = (logs, wie) => telling(logs.flat(), wie);

for (const [naam, S] of Object.entries(SPELERS)) {
  const r = toeval(5), echt = [], ghost = [], ai = []; let stijl = null;
  for (let i = 0; i < 25; i++) {
    const opzet = { baan: 9, seed: 900 + i, strijders: [A({ ...W, x: 1, besturing: "speler" }), tegen()] };
    const g = maakGevecht(structuredClone(opzet));
    while (!g.klaar && g.log.length < 1500) doe(g, g.beurt === "a" ? zet(S, g, r) : kiesActie(g, "b"));
    echt.push(g.log);
    // de server ziet alleen de log
    const nieuw = leegStijl(); speelNa(structuredClone(opzet), g.log, { ai: ["b"], kijk: (h, ik, a) => noteer(nieuw, h, ik, a) });
    if (nieuw.n < 2) faal(`speelstijl: van ${naam} is niets opgenomen`);
    stijl = voegBij(stijl, nieuw);
  }
  // de ghost op dezelfde plek, tegen dezelfde vijand; en ter vergelijking de gewone AI
  for (const [uit, s] of [[ghost, stijl], [ai, null]]) for (let i = 0; i < 40; i++) {
    const g = maakGevecht({ baan: 9, seed: 5000 + i, strijders: [A({ ...W, x: 1, stijl: s }), tegen()] });
    while (!g.klaar && g.log.length < 1500) doe(g, kiesActie(g, g.beurt));
    if (!g.klaar) faal(`speelstijl: het gevecht van ghost ${naam} houdt niet op`);
    uit.push(g.log);
    if (s && g.s.a.plan) faal("speelstijl: een ghost verklapt wat hij gaat doen");
  }
  const p = samen(echt, "a"), dG = verschil(p, samen(ghost, "a")), dA = verschil(p, samen(ai, "a"));
  if (dG > 0.2 || dG > dA / 2) faal(`speelstijl: de ghost van ${naam} lijkt niet: verschil ${dG.toFixed(2)} (de AI: ${dA.toFixed(2)})`);
  console.log(`  ghost ${naam}: verschil ${dG.toFixed(2)}, de AI ${dA.toFixed(2)} · "${stijlTekst(stijl)}" · ${JSON.stringify(stijl).length} tekens`);
  if (stijl.n > MAX || JSON.stringify(stijl).length > 4000) faal("speelstijl: de opname wordt te groot");
}

// de server speelt een gevecht tegen een ghost precies zo na
{
  const stijl = voegBij(null, { n: 20, s: { gewoon: { schop: [8, 10], snel: [6, 10], zwaar: [6, 10] }, ver: { vooruit: [5, 6] } }, z: { benen: [9, 10], romp: [1, 10] } });
  const opzet = { baan: 9, seed: 77, strijders: [A({ ...W, x: 1, besturing: "speler" }), tegen({ stijl })] };
  const g = maakGevecht(structuredClone(opzet)), r = toeval(3); while (!g.klaar) doe(g, g.beurt === "a" ? kiesActie({ ...g, rndAi: r }, "a") : kiesActie(g, "b"));
  if (stand(speelNa(JSON.parse(JSON.stringify(opzet)), g.log, { ai: ["b"] })) !== stand(g)) faal("speelstijl: de server speelt een ghost anders na");
  if (!g.log.some((a) => a.wie === "b" && a.type === "schop")) faal("speelstijl: een ghost die schopt, schopt niet");
}
// wat je het laatst deed, telt het zwaarst; en van een onbekende speler weten we niets
{
  const keer = (t, n) => ({ n, s: { gewoon: { snel: [t === "snel" ? n : 0, n], zwaar: [t === "zwaar" ? n : 0, n] } }, z: {} });
  let s = null; for (let i = 0; i < 20; i++) s = voegBij(s, keer("snel", 20)); for (let i = 0; i < 12; i++) s = voegBij(s, keer("zwaar", 20));
  if (!(s.s.gewoon.zwaar[0] > s.s.gewoon.snel[0] * 2)) faal("speelstijl: oude gevechten tellen te zwaar");
  if (stijlTekst(null) || stijlTekst(leegStijl())) faal("speelstijl: we weten iets van wie we niet kennen");
}
