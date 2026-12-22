// De gebieden vanaf gebied 4: hoe vaak de computer elk verhaalgevecht en elke zijmissie wint, met het spul van het gebied
// zelf en met dat van het vorige. Zo blijft elk gebied een klim: de eerste is te doen, de baas is een muur, en nieuwe
// spullen helpen. Bijstellen: node scripts/afstellen.js, en data/gebied/niveau.js.
import { REGELS } from "../../src/data/gevechten.js";
import { MISSIES } from "../../src/data/missies.js";
import { ITEMS } from "../../src/spel/winkel.js";
import { halverwege, kansVan, strijderVer } from "./hulp/ver.js";
import { faal } from "./hulp.js";

const N = 60, legendes = new Set(Object.values(MISSIES).map((M) => M.beloning.item?.basis).filter(Boolean));
for (const G of Object.values(REGELS).filter((G) => G.nr >= 4)) {
  const s = halverwege(G.nr), k = G.verhaal.map((_, n) => kansVan(s, G.id, n, N)), v = kansVan(s, G.id, "vrij", N);
  const M = Object.entries(MISSIES).filter(([, m]) => m.gebied === G.id).map(([id]) => [id, kansVan(s, G.id, { modus: "missie", id }, N)]);
  console.log(`  ${G.nr}. ${G.id}: ${k.join("%, ")}% · vrij ${v}% · ${M.map(([id, x]) => `${id} ${x}%`).join(", ")}`);
  if (k[0] < 65) faal(`${G.id}: de eerste tegenstander is te zwaar (${k[0]}%)`);
  if (k.at(-1) > 88 || k.at(-1) < 25) faal(`${G.id}: de laatste tegenstander is te ${k.at(-1) > 88 ? "makkelijk" : "zwaar"} (${k.at(-1)}%)`);
  if (k.some((x) => x < 30)) faal(`${G.id}: er zit een gevecht tussen dat bijna niemand wint`);
  if (v < 60) faal(`${G.id}: het vrije spel is te zwaar (${v}%)`);
  for (const [id, x] of M) if (x < 35 || x > 96) faal(`missie ${id} is te ${x < 35 ? "zwaar" : "makkelijk"} (${x}%)`);
  if (!M.length) faal(`${G.id} heeft geen zijmissie`);
  if (!Object.values(MISSIES).some((m) => m.gebied === G.id && legendes.has(m.beloning.item?.basis))) faal(`${G.id}: er ligt geen legendarisch stuk achter een zijmissie`);
}
// een legendarisch stuk is nergens te koop
for (const I of ITEMS) if (I.zeldzaam === "legendarisch" && I.winkel) faal(`${I.id} is legendarisch, maar te koop`);
// een heel nieuwe set van de smid is beter dan die van het vorige gebied, ook al vraagt hij meer punten
{
  let oud = 0, nieuw = 0;
  for (const G of Object.values(REGELS).filter((G) => G.nr >= 4)) for (const n of [1, 2]) { oud += kansVan(strijderVer(G.nr, 10 * G.nr - 4, G.nr - 1), G.id, n, N); nieuw += kansVan(halverwege(G.nr), G.id, n, N); }
  console.log(`  met de spullen van het vorige gebied ${Math.round(oud / 14)}%, met die van het gebied zelf ${Math.round(nieuw / 14)}%`);
  if (nieuw < oud) faal("nieuwe spullen zijn niet beter dan die van het vorige gebied");
}
