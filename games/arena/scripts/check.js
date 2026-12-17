// Speelt duizenden gevechten tussen twee computerspelers en controleert de spelregels:
// elk gevecht eindigt, de eerste tegenstander is te verslaan en de laatste is zwaarder.
import { maakStrijder, maakGevecht, doe, kiesActie } from "../src/gevecht.js";
import { START, TEGENSTANDERS } from "../src/tegenstanders.js";

let seed = 1;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
let fout = 0;
for (const [i, t] of TEGENSTANDERS.entries()) {
  let winst = 0, rondes = 0;
  const N = 2000;
  for (let n = 0; n < N; n++) {
    const a = maakStrijder({ naam: "Speler", kant: "a", wapen: "framea", ...START.stats, x: 1 });
    const b = maakStrijder({ naam: t.naam, kant: "b", wapen: t.uitrusting.wapen.id, ...t.stats, x: 7 });
    const g = maakGevecht(a, b, rnd);
    let stappen = 0;
    while (!g.klaar && stappen++ < 400) doe(g, kiesActie(g, g.beurt));
    if (!g.klaar) { console.error(`✗ gevecht tegen ${t.naam} eindigt niet`); fout++; break; }
    if (g.klaar === "a") winst++;
    rondes += g.ronde;
  }
  const pct = Math.round((winst / N) * 100);
  console.log(`  ${t.naam}: speler wint ${pct}% (gemiddeld ${Math.round(rondes / N)} rondes)`);
  if (i === 0 && pct < 55) { console.error("✗ eerste tegenstander is te zwaar"); fout++; }
  if (i === TEGENSTANDERS.length - 1 && pct > 50) { console.error("✗ laatste tegenstander is te makkelijk"); fout++; }
}
if (fout) process.exit(1);
console.log("OK: gevechten eindigen en de moeilijkheid loopt op");
