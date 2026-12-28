// Strijders die al ver in het verhaal zijn (gebied 4 en verder), en hoe vaak de computer met hen wint.
//   aangekomen(nr)  net binnen in gebied nr: level 10 × nr − 7, met winkelspul van het vorige gebied, drie stappen verbeterd
//   halverwege(nr)  level 10 × nr − 4, met winkelspul van gebied nr zelf, ook +3
//   kansVan(save, gebied, n, N, vanaf)  het percentage gewonnen in N gevechten (vanaf: andere worpen), met makkers en al (data/gevechten.js: bouwOpzet)
import { vulAan } from "../../../src/spel/winkel.js";
import { geef } from "../../../src/spel/inventaris.js";
import { maakGevecht, doe } from "../../../src/spel/strijd.js";
import { kiesActie } from "../../../src/spel/ai.js";
import { REGELS, bouwOpzet } from "../../../src/data/gevechten.js";
import { TRAPPEN } from "../../../src/data/items/gebied/trappen.js";
import { leer } from "../../../src/spel/moves.js";
import { train, faal } from "../hulp.js";
import { onthoud } from "../../geheugen.js";

// De moves van een gewone speler: een uit het verhaal van gebied 3 en een van een reiziger, passend bij een zwaard en een schild,
// en zo vaak gebruikt als je tot daar vecht (GEBRUIK per gebied). Wat de sterkste
// combinaties doen, meet hoofdstuk 11 van de balans (scripts/balans/combis.js).
export const GEWOON = ["bloedhaal", "gloeiendblad"], GEBRUIK = 6;

const EIS = { 3: 5, ...Object.fromEntries(Object.entries(TRAPPEN).map(([t, x]) => [t, x.eis])) };
export function strijderVer(nr, level, trap) {
  const voortgang = {}; for (const G of Object.values(REGELS)) if (G.nr <= nr) voortgang[G.id] = G.nr < nr ? G.verhaal.length : 0;
  const s = vulAan({ v: 5, ch: { naam: "Test" }, verhaal: "klaar", voortgang, vrij: {}, vlaggen: {}, goud: 500 * nr }), e = Math.min(EIS[trap], Math.floor((level - 1) / 3));
  const punten = { aanval: e, verdediging: e, pantserdracht: e, kracht: 0, hp: 0, beh: 0 };
  let over = level - 1 - 3 * e; for (let i = 0; over > 0; i++) { const k = ["kracht", "hp", "beh"][i % 3]; if (punten[k] < 25) { punten[k]++; over--; } }
  train(s, punten);
  const g = Object.values(REGELS).find((G) => G.nr === trap).id;
  for (const [slot, id] of [["pantser", "borst-a"], ["helm", "helm-a"], ["wapen", "zwaard-a"], ["schild", "schild-a"], ["armen", "armen-a"], ["benen", "benen-a"]]) s.aan[slot] = geef(s, `${g}-${id}`, { niveau: 3 }).uid;
  Object.assign(s.tocht, { gebied: Object.values(REGELS).find((G) => G.nr === nr).id, plek: "kamp", wond: 0 });
  for (const id of GEWOON) leer(s, id);
  s.moves.gekozen = [...GEWOON];
  for (const id of GEWOON) s.moves.gebruikt[id] = GEBRUIK * (nr - 3);
  return s;
}
export const aangekomen = (nr) => strijderVer(nr, 10 * nr - 7, nr - 1);
export const halverwege = (nr) => strijderVer(nr, 10 * nr - 4, nr);

export function kansVan(save, gebied, n, N = 150, vanaf = 0) {
  // de seed staat los in de opzet: verder is elk gevecht van deze reeks gelijk
  const r = onthoud([speel], [bouwOpzet(save, gebied, n).opzet, vanaf], N, () => speel(save, gebied, n, N, vanaf)) ?? { w: 0, beurten: 0, N };
  kansVan.beurten = r.beurten / r.N;
  return Math.round((r.w / r.N) * 100);
}
function speel(save, gebied, n, N, vanaf) {
  let w = 0, beurten = 0, heel = true;
  for (let i = 0; i < N; i++) {
    const g = maakGevecht(bouwOpzet(save, gebied, n, 77 + (vanaf + i) * 7919).opzet);
    while (!g.klaar && g.log.length < 1500) { if (g.beurt === "a") beurten++; doe(g, kiesActie(g, g.beurt)); }
    if (!g.klaar) heel = false, faal(`${gebied}: gevecht ${JSON.stringify(n)} eindigt niet (poging ${vanaf + i}, met ${save.moves.gekozen})`);
    if (g.klaar === "a") w++;
  }
  return heel ? { w, beurten, N } : null;
}
