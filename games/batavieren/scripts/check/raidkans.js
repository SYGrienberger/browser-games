// De raids vanaf gebied 4: hoe vaak wint een groep van twee of vier computers, met het spul van dat gebied?
// Met twee moet het kunnen maar niet vanzelf gaan; met vier wordt het hooguit makkelijker, geen formaliteit.
import { RAIDS } from "../../src/data/raids.js";
import { REGELS } from "../../src/data/gevechten.js";
import { kiesActie } from "../../src/spel/ai.js";
import { toeval } from "../../src/spel/toeval.js";
import { nieuweTafel, erbij, begin, wieAanZet, zet } from "../../src/spel/raidtafel.js";
import { strijderVer } from "./hulp/ver.js";
import { faal } from "./hulp.js";

const N = 60, uit = [];
function kans(id, aantal) {
  const nr = REGELS[RAIDS[id].gebied].nr; let w = 0;
  for (let i = 0; i < N; i++) {
    const saves = Object.fromEntries(Array.from({ length: aantal }, (_, j) => [`q${j}`, strijderVer(nr, 10 * nr - 1, nr)])), t = nieuweTafel(id, "X"), r = toeval(i);
    for (const p of Object.keys(saves)) erbij(t, p, p);
    const g = begin(t, "q0", saves, 500 + i);
    while (t.fase === "gevecht") { const p = wieAanZet(t, g); zet(t, g, p, kiesActie({ ...g, rndAi: r }, t.ids[p])); }
    if (t.uitkomst.winnaar === "a") w++;
  }
  return Math.round((100 * w) / N);
}
for (const [id, R] of Object.entries(RAIDS)) {
  if (!R.gebied || REGELS[R.gebied].nr < 4) continue;
  const k = [kans(id, 2), kans(id, 4)]; uit.push(`${id} ${k[0]}% met twee, ${k[1]}% met vier`);
  if (k.some((x) => x < 20 || x > 93)) faal(`raid ${id}: ${k.join("% en ")}% valt buiten 20 tot 93%`);
}
if (uit.length !== 4) faal(`er horen vier raids bij het verhaal te zijn, het zijn er ${uit.length}`);
console.log(`  ${uit.join("; ")}`);
