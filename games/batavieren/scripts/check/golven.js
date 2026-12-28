// Samen overleven (src/spel/golftafel.js): golven over een raidtafel, een kracht kiezen, wie stopt, en hoe ver je komt.
import * as RT from "../../src/spel/raidtafel.js";
import { naGolf, kiesKracht, iedereenKoos, volgendeGolf } from "../../src/spel/golftafel.js";
import { tafelRegels } from "../../src/data/modi/raid.regels.js";
import { samenRecord, samenVijanden } from "../../src/data/modi/samen.regels.js";
import { REGELS } from "../../src/data/gevechten.js";
import { TAFELS } from "../../src/data/raids.js";
import { levelNu } from "../../src/spel/level.js";
import { toeval } from "../../src/spel/toeval.js";
import { kiesActie } from "../../src/spel/ai.js";
import { vulAan } from "../../src/spel/winkel.js";
import { halverwege } from "./hulp/ver.js";
import { faal, train } from "./hulp.js";

const nee = (f, m) => { try { f(); } catch (e) { if (e instanceof RT.Nee) return; throw e; } faal(m); };
const tafel = (saves) => { const T = RT.nieuweTafel("golven", "ABCDE"); for (const [p, s] of Object.entries(saves)) RT.erbij(T, p, p, levelNu(s)); return T; };
const speel = (T, g, seed) => { const r = toeval(seed); while (T.fase === "gevecht") { const p = RT.wieAanZet(T, g); RT.zet(T, g, p, kiesActie({ ...g, rndAi: r }, T.ids[p])); } };
// een beginner: het Woud uit, een paar punten, en het eerste winkelspul
const beginner = () => { const s = vulAan({ ch: { naam: "B", kapsel: "kort", haarkleur: 1, baard: "geen" }, voortgang: { woud: 4, noviomagus: 1 } }); train(s, { kracht: 2, hp: 2, beh: 1 }); return s; };
const spelers = (...nrs) => Object.fromEntries(nrs.map((nr, i) => [`p${i + 1}`, nr ? halverwege(nr) : beginner()]));

// ---- het verloop
{
  let seed = 1, T, g, S;
  do { S = spelers(3, 5, 5); T = tafel(S); g = RT.begin(T, "p1", S, seed); speel(T, g, seed); } while (T.uitkomst.winnaar !== "a" && ++seed < 60);
  if (REGELS[T.gebied].nr !== 5) faal(`de golven komen uit ${T.gebied}`);
  nee(() => kiesKracht(T, "p1", "beer"), "je kiest een kracht voordat de golf gewonnen is");
  const uit = RT.uitkomstVoor(T, g, "p1"); if (uit.golf !== 1 || !uit.gewonnen) faal("de uitkomst weet niet welke golf het was");
  if (!naGolf(T, g, 1000) || T.fase !== "tussen") faal("na een gewonnen golf kiest niemand een kracht");
  const O = RT.openbaar(T, g); if (O.golf !== 1 || O.keus.p1.length !== 3 || !O.tot) faal("de spelers zien niet waar ze uit kiezen");
  nee(() => kiesKracht(T, "p1", "bestaatniet"), "je kiest een kracht die niet bestaat");
  kiesKracht(T, "p1", T.keus.p1[1]); nee(() => kiesKracht(T, "p1", T.keus.p1[0]), "je kiest twee krachten");
  if (iedereenKoos(T)) faal("de volgende golf begint terwijl er nog iemand kiest");
  RT.eraf(T, "p3"); kiesKracht(T, "p2", T.keus.p2[0]); if (!iedereenKoos(T)) faal("wie stopt, houdt de rest op");
  const g2 = volgendeGolf(T, S, 77, 2000);
  if (T.run.golf !== 2 || T.fase !== "gevecht" || Object.keys(T.ids).length !== 2 || !g2.s.a2 || g2.s.a3) faal("de tweede golf klopt niet");
  if (T.run.per.p1.krachten.length !== 1 || Object.values(T.run.per).some((P) => P.hp < 0.25 || P.hp > 1)) faal("je leven of je krachten gaan niet mee");
}
// ---- de beloning: per golf, een kist om de vijf, en je record
{
  const s = halverwege(5), R = tafelRegels("golven"), goud = s.goud, kisten = (s.kisten ?? []).length;
  for (let golf = 1; golf <= 5; golf++) R.verwerk(s, { klaar: true, gewonnen: true, golf });
  R.verwerk(s, { klaar: true, gewonnen: false, golf: 6 });
  if (samenRecord(s) !== 5 || s.goud <= goud || s.kisten.length !== kisten + 1) faal("de beloning van samen overleven klopt niet");
  if (TAFELS.golven.open({ voortgang: {} }) || !TAFELS.golven.open({ voortgang: { woud: 1 } })) faal("samen overleven gaat op het verkeerde moment open");
  for (const G of Object.values(REGELS)) for (let k = 1; k <= 12; k++) for (let n = 1; n <= 4; n++) { const l = samenVijanden(G, k, n); if (l.length > 3 || l.some((V) => !(V.stats.hp > 0))) faal(`golf ${k} in ${G.id} klopt niet`); }
}
// ---- hoe ver kom je?
const ver = (nrs, N = 40) => {
  const t = [];
  for (let i = 0; i < N; i++) {
    const S = spelers(...nrs), T = tafel(S); let g = RT.begin(T, "p1", S, 900 + i * 31), k = 0;
    for (;;) {
      speel(T, g, i * 7 + k); if (!naGolf(T, g) || ++k >= 40) break;
      for (const { pid } of T.spelers) kiesKracht(T, pid, T.keus[pid][(i + k) % 3]);
      g = volgendeGolf(T, S, 5000 + i * 101 + k);
    }
    t.push(k);
  }
  return { gem: Math.round((t.reduce((a, b) => a + b, 0) / N) * 10) / 10, max: Math.max(...t) };
};
const uit = { "twee beginners": ver([0, 0]), "twee in de Venen": ver([4, 4]), "vier in de Venen": ver([4, 4, 4, 4]), "twee in Vetera": ver([10, 10]), "een van gebied 3 met een van gebied 9": ver([3, 9]) };
console.log(`  samen overleven, golven: ${Object.entries(uit).map(([wie, u]) => `${wie} ${u.gem} (hoogstens ${u.max})`).join(", ")}`);
for (const [wie, u] of Object.entries(uit)) if (u.gem < 3.5 || u.gem > 12 || u.max >= 40) faal(`samen overleven is niet in balans: ${wie} haalt ${u.gem} golven`);
