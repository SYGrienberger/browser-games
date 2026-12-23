// Ontmoetingen onderweg (src/data/onderweg.js): alles klopt, je kunt altijd iets kiezen, en keuzes komen terug.
import { ONDERWEG } from "../../src/data/onderweg.js";
import { GEZICHTEN } from "../../src/data/onderweg/gezichten.js";
import { REGELS } from "../../src/data/gevechten.js";
import { wieKan, WEG } from "../../src/spel/onderweg.js";
import { handel } from "../../src/spel/handelingen.js";
import { meter } from "../../src/spel/keuzes.js";
import { levenNu } from "../../src/spel/reizen.js";
import { MAX_DRANK } from "../../src/spel/tocht.js";
import { halverwege } from "./hulp/ver.js";
import { faal } from "./hulp.js";

const nee = (f, m) => { try { f(); } catch (e) { if (e.constructor.name === "Nee") return; throw e; } faal(m); };
const VELDEN = ["tekst", "na", "schuif", "goud", "wond", "drank", "kist", "val", "kans", "mis", "inzet"];
for (const [id, W] of Object.entries(ONDERWEG)) {
  const O = Object.entries(W.opties);
  if (!W.titel || !W.tekst?.length || O.length < 2 || O.length > 3) faal(`onderweg ${id} is niet compleet`);
  if (W.wie && !GEZICHTEN[W.wie]) faal(`onderweg ${id}: ${W.wie} heeft geen gezicht`);
  for (const g of W.in ?? []) if (!REGELS[g]) faal(`onderweg ${id}: onbekend gebied ${g}`);
  if (W.vaker && O.some(([, o]) => o.schuif)) faal(`onderweg ${id} kan vaker, en mag de meter dus niet opschuiven`);
  // wie niets heeft, kan ook iets kiezen
  if (!O.some(([, o]) => !(o.goud < 0) && !o.inzet && !(o.drank < 0))) faal(`onderweg ${id}: zonder geld kun je niets`);
  for (const [k, o] of O) {
    if (Object.keys(o).some((v) => !VELDEN.includes(v)) || !o.tekst || !o.na?.length || (o.kans != null) !== !!o.mis || (o.mis && !o.mis.na?.length)) faal(`onderweg ${id}.${k} klopt niet`);
    if (o.mis?.goud < 0 && !(o.inzet >= -o.mis.goud)) faal(`onderweg ${id}.${k}: je kunt meer verliezen dan er staat`);
    // elke keuze uitvoeren, rijk en arm, heel en bijna dood
    for (const rijk of [true, false]) for (let i = 0; i < 6; i++) {
      const s = halverwege(5), max = levenNu(s).max; Object.assign(s, { goud: rijk ? 5000 : 0, winst: i }); Object.assign(s.tocht, { nr: 9, weg: { id }, wond: rijk ? 0 : max - 1, drank: rijk ? 2 : 0 });
      const voor = structuredClone(s); let r; try { r = handel(s, "weg", { optie: k }); } catch (e) { if (e.constructor.name !== "Nee") throw e; if (rijk) faal(`onderweg ${id}.${k} kan niet, met genoeg geld`); continue; }
      const n = levenNu(s);
      if (s.goud < 0 || n.hp < 1 || n.hp > n.max || s.tocht.drank < 0 || s.tocht.drank > MAX_DRANK || s.tocht.weg) faal(`onderweg ${id}.${k} laat een kapotte save achter`);
      if (meter(s) - meter(voor) !== (o.schuif ?? 0)) faal(`onderweg ${id}.${k}: de meter schuift niet goed`);
      if (!!r.val !== !!s.tocht.val) faal(`onderweg ${id}.${k}: het gevecht begint niet`);
      if (r.val) { nee(() => handel(s, "reis", { naar: "kamp" }), "je loopt weg van een gevecht"); }
      nee(() => handel(s, "weg", { optie: k }), "je kunt twee keer kiezen");
    }
  }
}
nee(() => { const s = halverwege(5); s.tocht.weg = { id: "bron" }; handel(s, "weg", { optie: "constructor" }); }, "een onbekende keuze mag");

// ---- in elk gebied is er altijd iemand, en een keuze komt terug
for (const G of Object.values(REGELS)) { const s = halverwege(5); s.tocht.nr = 50; if (!wieKan(s, G.id).length) faal(`onderweg: niemand in ${G.id}`); }
for (const [eerst, optie, later] of [["gewonde", "help", "marius"], ["gewonde", "beroof", "mariusboos"], ["jongen", "leer", "soldaat"], ["jongen", "huis", "herder"], ["belasting", "betaal", "soep"], ["belasting", "help", "boerinboos"]]) {
  const s = halverwege(7), kan = () => wieKan(s, "hoogland").includes(later);
  if (kan()) faal(`${later} staat er al zonder dat je iets koos`);
  s.tocht.ontmoet = { [eerst]: optie }; if (!kan()) faal(`${later} komt niet terug na ${eerst}: ${optie}`);
  s.tocht.ontmoet[later] = "x"; if (kan()) faal(`${later} komt twee keer`);
}
// ---- hoe vaak, en hij houdt je nooit tegen
{
  let n = 0, reizen = 0; const wie = new Set();
  for (let i = 0; i < 60; i++) {
    const s = halverwege(5); s.winst = i * 7;
    for (let r = 0; r < 20; r++) { reizen++; s.tocht.val = null; const u = handel(s, "reis", { gebied: s.tocht.gebied === "dorp" ? "venen" : "dorp" }); if (u.weg) { n++; wie.add(u.weg); if (r % 2) handel(s, "weg", { optie: Object.keys(ONDERWEG[u.weg].opties).at(-1) }); } }
  }
  const deel = Math.round((n / reizen) * 100);
  console.log(`  onderweg: ${Object.keys(ONDERWEG).length} ontmoetingen, op ${deel}% van de reizen (${wie.size} verschillende gezien in dorp en venen)`);
  if (deel < 8 || deel > WEG.kans * 100 + 3) faal(`onderweg kom je op ${deel}% van de reizen iemand tegen`);
}
