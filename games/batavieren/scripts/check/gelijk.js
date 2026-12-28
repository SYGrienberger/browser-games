// Samen op één niveau (spel/gelijk.js): een speler met een laag level doet echt mee, wordt nooit zwakker, en beter spul blijft beter.
import { gelijkgetrokken, puntenErbij, spulNr } from "../../src/spel/gelijk.js";
import { levelNu, verdeeld } from "../../src/spel/level.js";
import { vechtwaarden } from "../../src/spel/winkel.js";
import { kiesActie } from "../../src/spel/ai.js";
import { toeval } from "../../src/spel/toeval.js";
import { nieuweTafel, erbij, begin, wieAanZet, zet, uitkomstVoor } from "../../src/spel/raidtafel.js";
import { strijderVer } from "./hulp/ver.js";
import { faal } from "./hulp.js";

const wil = (waar, m) => { if (!waar) faal(`gelijk: ${m}`); };
const slag = (w) => (w.W.schade[0] + w.W.schade[1]) / 2;
const laag = strijderVer(4, 35, 4), hoog = strijderVer(9, 85, 9), voor = JSON.stringify(laag);
const [l, h] = gelijkgetrokken([laag, hoog]);
wil(JSON.stringify(laag) === voor, "de save van de speler verandert");
wil(levelNu(l.save) === levelNu(hoog) && verdeeld(l.save.punten) === verdeeld(hoog.punten), "de laagste krijgt niet evenveel punten als de hoogste");
wil(JSON.stringify(h.waarden) === JSON.stringify(vechtwaarden(hoog)), "de sterkste verandert zelf ook");
wil(Math.abs(slag(l.waarden) / slag(h.waarden) - 1) < 0.12, `een zwaard slaat ${slag(l.waarden)} naast ${slag(h.waarden)}`);
wil(l.waarden.hp > vechtwaarden(laag).hp, "de laagste krijgt geen leven bij");
{ // verbeterd spul blijft beter
  const kaal = structuredClone(laag); for (const x of kaal.inventaris) delete x.niveau;
  wil(slag(gelijkgetrokken([kaal, hoog])[0].waarden) < slag(l.waarden), "een verbeterd wapen slaat niet harder dan een gewoon wapen");
}
wil(verdeeld(puntenErbij({ punten: {} }, 30)) === 30 && spulNr({ aan: {}, inventaris: [] }) === 1, "een strijder zonder punten of spullen lukt niet");

function speel(raid, saves, i) {
  const t = nieuweTafel(raid, "X"), r = toeval(i), S = Object.fromEntries(saves.map((s, j) => [`q${j}`, s]));
  for (const p of Object.keys(S)) erbij(t, p, p);
  const g = begin(t, "q0", S, 700 + i);
  while (t.fase === "gevecht") { const p = wieAanZet(t, g); zet(t, g, p, kiesActie({ ...g, rndAi: r }, t.ids[p])); }
  return (p) => uitkomstVoor(t, g, p).gewonnen;
}
const kans = (raid, saves, p, N = 60) => { let w = 0; for (let i = 0; i < N; i++) if (speel(raid, saves, i)(p)) w++; return Math.round((100 * w) / N); };
const twee = kans("nidhogg", [hoog, hoog], "q0"), mix = kans("nidhogg", [hoog, laag], "q0"), duel = kans("duel", [laag, hoog], "q0", 200);
wil(Math.abs(twee - mix) <= 25, `Nidhögg: ${mix}% met een laag en een hoog level, ${twee}% met twee hoge`);
wil(duel >= 25 && duel <= 65, `in een tweegevecht wint level ${levelNu(laag)} ${duel}% van level ${levelNu(hoog)}`);
console.log(`  gelijk: level ${levelNu(laag)} slaat naast level ${levelNu(hoog)} ${Math.round((100 * slag(l.waarden)) / slag(h.waarden))}% zo hard; Nidhögg ${mix}% (twee hoge: ${twee}%); hij wint ${duel}% van de tweegevechten`);
