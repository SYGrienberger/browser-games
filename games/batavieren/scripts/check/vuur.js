// Het kampvuur (data/vuurplek.js, data/kennismaking.js): elk gebied heeft er een, alles wat er staat bestaat, en elke makker
// stelt zich één keer voor. En de schreeuwen van het uitdagen en het geld van het publiek.
import fs from "node:fs";
import { VUURPLEK } from "../../src/data/vuurplek.js";
import { KENNISMAKING, nogOnbekend, kenMakker } from "../../src/data/kennismaking.js";
import { MAKKERS } from "../../src/data/makkers.js";
import { REGELS } from "../../src/data/gevechten.js";
import { gooitGeld } from "../../src/data/publiek.js";
import { publiekBonus } from "../../src/data/gebied/beloning.js";
import { STUKKEN } from "../../src/kern/ruimte/stukken/index.js";
import { met } from "./hulp/makker.js";
import { faal } from "./hulp.js";

for (const g of Object.keys(REGELS)) if (!VUURPLEK[g]) faal(`vuur: ${g} heeft geen kampvuur (data/vuurplek.js)`);
for (const [g, V] of Object.entries(VUURPLEK)) {
  if (!REGELS[g]) faal(`vuur: gebied ${g} bestaat niet`);
  if (!(V.licht > 0.3 && V.licht <= 1) || V.tint?.length !== 3) faal(`vuur ${g}: licht of tint klopt niet`);
  for (const d of [...V.dingen, { ding: "zitplek", o: { soort: V.zit } }, { ding: "kampvuur", o: { pan: V.pan } }]) {
    if (!STUKKEN[d.ding]) { faal(`vuur ${g}: het ding ${d.ding} bestaat niet (kern/ruimte/stukken/)`); continue; }
    try { STUKKEN[d.ding](d.o ?? {}).leef?.(1.7, 1); } catch (e) { faal(`vuur ${g}: ${d.ding} gaat stuk: ${e.message}`); }
    if (d.z > -1.5) faal(`vuur ${g}: ${d.ding} staat tussen de mensen (z ${d.z})`);
  }
}
for (const id of Object.keys(MAKKERS)) if (!KENNISMAKING[id]?.rol || !KENNISMAKING[id].regels.some((r) => r.startsWith('"'))) faal(`vuur: ${id} stelt zich niet voor (data/kennismaking.js)`);
const s = met("titus"), nieuw = nogOnbekend(s);
if (nieuw.length !== 3) faal(`vuur: de eerste keer stellen er ${nieuw.length} makkers zich voor in plaats van 3`);
for (const id of nieuw) kenMakker(s, id);
if (nogOnbekend(s).length) faal("vuur: ze stellen zich elke keer opnieuw voor");
s.keuzes.dief = "verraden"; if (nogOnbekend(s).join() !== "ebbo") faal("vuur: Ebbo stelt zich niet voor als hij erbij komt");

const map = new URL("../../public/audio/roep/", import.meta.url), code = fs.readFileSync(new URL("../../src/schermen/gevecht/animaties/uitdagen.js", import.meta.url), "utf8");
const roept = [...code.matchAll(/geluid: "([a-z]+)"/g)].map((m) => m[1]);
if (roept.length < 5) faal("uitdagen: er zijn te weinig verschillende schreeuwen");
for (const r of roept) if (!fs.existsSync(new URL(`${r}.mp3`, map))) faal(`uitdagen: geen opname voor de schreeuw ${r}`);

if (!gooitGeld("noviomagus", 0, "Titus de Rekruut") || gooitGeld("venen", 0, "Oude Hemmo")) faal("publiek: geld gooien klopt niet");
const G = { id: "noviomagus" }, T = { naam: "Titus de Rekruut" }, geld = (publiek, gewonnen = true) => publiekBonus(G, 0, T, { publiek, gewonnen }, 100);
if (geld(100) !== 100 || geld(0) !== 0 || geld(-80) !== 0 || geld(100, false) !== 0) faal("publiek: de bonus klopt niet");
console.log(`vuur: ${Object.keys(VUURPLEK).length} kampvuren, ${roept.length} schreeuwen`);
