// Helpt een dure drank echt bij een baas waar je vastloopt? De computer speelt hem met en zonder (de regels: proviand.js).
import { BUIDEL, DRANKEN } from "../../src/data/buidel.js";
import { REGELS, bouwOpzet } from "../../src/data/gevechten.js";
import { maakGevecht, doe, opties } from "../../src/spel/strijd.js";
import { kiesActie } from "../../src/spel/ai.js";
import { faal, opWeg } from "./hulp.js";
import { aangekomen } from "./hulp/ver.js";

// Een baas, met wat er in dat gebied te koop is. De computer drinkt zodra het mag.
const N = 160;
function kans(nr, buidel, n = N) {
  const s = aangekomen(nr), G = Object.values(REGELS).find((x) => x.nr === nr), baas = G.verhaal.length - 1; s.voortgang[G.id] = baas; opWeg(s, G.id, baas);
  if (buidel.length) s.tocht.buidel = Object.fromEntries(buidel.map((id) => [id, 1]));
  s.tocht.drank = 0; let w = 0;
  for (let i = 0; i < n; i++) {
    const g = maakGevecht(bouwOpzet(s, G.id, baas, 51 + i * 7919).opzet);
    while (!g.klaar && g.log.length < 1500) {
      const ik = g.s[g.beurt], o = ik.id === "a" ? opties(g, "a") : {};
      const pak = buidel.find((id) => o[`buidel:${id}`]?.mag && !(BUIDEL[id].soort === "heel" && ik.hp > ik.maxHp * 0.5));
      doe(g, pak ? `buidel:${pak}` : kiesActie(g, g.beurt));
    }
    if (g.klaar === "a") w++;
  }
  return Math.round((w / n) * 100);
}
for (const [nr, trap] of [[4, 2], [7, 3], [10, 3]]) {
  const los = kans(nr, []), per = Object.keys(DRANKEN).map((d) => [`${d}${trap}`, kans(nr, [`${d}${trap}`])]), alles = kans(nr, ["leven", "kracht", "heel"].map((d) => d + trap)), steen = kans(nr, ["steen-vuurbal"], N);
  console.log(`  baas van gebied ${nr}, net aangekomen: ${los}% zonder, ${per.map(([d, k]) => `${d} ${k}%`).join(", ")}, een steen ${steen}%, drie dranken samen ${alles}%`);
  // lijkt een drank te schaden, dan kan dat toeval zijn (160 gevechten schommelt een procent of 6): meet die met veel meer na
  for (const [d, k] of per) if (k < los - 4) {
    const na = kans(nr, [d], 1200), zonder = kans(nr, [], 1200);
    if (na < zonder - 4) faal(`proviand: met ${d} win je minder vaak dan zonder (${na}% om ${zonder}%)`);
  }
  if (alles < los + 20) faal(`proviand: drie dure dranken schelen te weinig bij de baas van gebied ${nr}`);
}
