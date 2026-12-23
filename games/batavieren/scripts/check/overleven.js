// Overleven: golven die groeien en krachten om uit te kiezen (src/data/modi/krachten.js). Hoe ver kom je?
import { REGELS, bouwOpzet, soortVan, uitkomstVan } from "../../src/data/gevechten.js";
import { KRACHTEN } from "../../src/data/modi/krachten.js";
import { maakGevecht, doe } from "../../src/spel/strijd.js";
import { kiesActie } from "../../src/spel/ai.js";
import { naGevecht } from "../../src/spel/tocht.js";
import { handel } from "../../src/spel/handelingen.js";
import { halverwege } from "./hulp/ver.js";
import { faal } from "./hulp.js";

const n = { modus: "overleven" }, N = 40, HOOGSTENS = 40;
const G = Object.values(REGELS).find((x) => x.nr === 5), begin = (i) => { const s = halverwege(5); Object.assign(s, { winst: i * 13, verlies: 0, overleven: { beste: 0, run: null } }); s.tocht.drank = 0; return s; };
const nee = (f, m) => { try { f(); } catch (e) { if (e.constructor.name === "Nee") return; throw e; } faal(m); };
const golf = (s, seed) => { const g = maakGevecht(bouwOpzet(s, G.id, n, seed).opzet); while (!g.klaar && g.log.length < 1200) doe(g, kiesActie(g, g.beurt)); const u = uitkomstVan(g); naGevecht(s, G.id, n, u); soortVan(G.id, n).verwerk(s, u); return u.gewonnen; };

// ---- kiezen: één van de drie, één keer, en hij doet echt iets
{
  const s = begin(1), win = () => soortVan(G.id, n).verwerk(s, { klaar: true, gewonnen: true, maxHp: 100, hp: 100, wondVoor: 0 });
  nee(() => handel(s, "kracht", { id: "beer" }), "je krijgt een kracht zonder een golf te winnen");
  win(); const k = [...s.overleven.run.keuze];
  if (new Set(k).size !== 3 || k.some((id) => !KRACHTEN[id])) faal(`na een golf kies je uit ${k}`);
  nee(() => handel(s, "kracht", { id: Object.keys(KRACHTEN).find((id) => !k.includes(id)) }), "je kunt een kracht kiezen die er niet bij stond");
  handel(s, "kracht", { id: k[0] }); nee(() => handel(s, "kracht", { id: k[1] }), "je kunt twee krachten kiezen");
  win(); win(); if (s.overleven.run.krachten.length !== 1 || s.overleven.run.keuze.length !== 3) faal("niet kiezen gaat niet goed");
  for (const id of Object.keys(KRACHTEN)) {
    const ik = (krachten) => { const x = structuredClone(s); x.overleven.run.krachten = krachten; return JSON.stringify(bouwOpzet(x, G.id, n, 1).opzet.strijders[0]); };
    if (ik([]) === ik([id])) faal(`de kracht ${id} doet niets`);
  }
  const elders = { ...s, overleven: { ...s.overleven, run: { ...s.overleven.run, krachten: ["beer"] } } };
  if (JSON.stringify(bouwOpzet(elders, G.id, 0, 1).opzet) !== JSON.stringify(bouwOpzet(s, G.id, 0, 1).opzet)) faal("een kracht werkt ook buiten overleven");
}
// ---- hoe ver
const ver = (kies) => { const t = []; for (let i = 0; i < N; i++) { const s = begin(i); for (let k = 1; k <= HOOGSTENS && golf(s, i * 991 + k * 17); k++) if (kies) handel(s, "kracht", { id: s.overleven.run.keuze[0] }); t.push(s.overleven.beste); } return { gem: Math.round((t.reduce((a, b) => a + b) / N) * 10) / 10, max: Math.max(...t) }; };
const zonder = ver(false), met = ver(true);
console.log(`  overleven in ${G.id}: ${zonder.gem} golven zonder krachten (hoogstens ${zonder.max}), ${met.gem} met (hoogstens ${met.max})`);
if (zonder.gem < 2 || zonder.gem > 7) faal("overleven begint te zwaar of te licht");
if (met.gem < zonder.gem + 1) faal("krachten helpen te weinig");
if (met.max >= HOOGSTENS) faal("met krachten houdt overleven nooit op");
