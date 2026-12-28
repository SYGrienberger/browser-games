// De knop "Trek het beste aan" boven je tas (alleen als er iets beters is): alles in één keer aan, en daarna wat er veranderde. Met Terug draag je weer
// wat je had. Wat het beste is: ui/stats/beste.js.
//   maakBeste({ save, gedaan }) → { knop(), uitslag(), leeg(), kijk() }     gedaan(): na het aantrekken of terugzetten
import { handel } from "../../kern/handel.js";
import { itemVan, zeldzaamVan } from "../../spel/inventaris.js";
import { besteAan, beterAan } from "../../ui/stats/beste.js";
import { verschil } from "../../ui/stats.js";
import { knop, detail, chip } from "../../ui/onderdelen.js";

export function maakBeste({ save, gedaan }) {
  let lijst = [], vorig = null, wat = null, gezien = "";
  // opnieuw kiezen kost rekenwerk: alleen als er iets aan je spullen, punten of moves veranderd is
  function kijk() {
    const nu = JSON.stringify([save.aan, save.inventaris, save.punten, save.moves.gekozen, save.tocht?.gebied]);
    if (nu !== gezien) { gezien = nu; lijst = beterAan(save, besteAan(save)); }
  }
  const draag = (aan) => { for (const [slot, ref] of Object.entries(aan)) if (save.aan[slot] !== ref) handel("draag", { slot, ref }); };
  function trekAan() {
    const nieuw = lijst, aan = { ...save.aan, ...Object.fromEntries(nieuw.map((x) => [itemVan(x).slot, x.uid])) };
    const scheelt = verschil(save, aan); vorig = { ...save.aan };
    draag(aan);
    wat = () => detail({ naam: nieuw.length === 1 ? "1 ding aangetrokken" : `${nieuw.length} dingen aangetrokken`, kleur: "#9fe08a",
      chips: nieuw.map((x) => chip(itemVan(x).naam, "", zeldzaamVan(x).naam)), knoppen: [knop("Terug", terug, { titel: "Weer aan wat je droeg", toets: "t" })] }, scheelt);
    gedaan(nieuw);
  }
  function terug() { draag(vorig); wat = vorig = null; gedaan([]); }
  return {
    kijk,
    leeg: () => { wat = null; },
    uitslag: () => wat?.() ?? null,
    knop: () => (!lijst.length ? null : knop("Trek het beste aan", trekAan, { icoon: "pantser", klas: "tip", sub: `${lijst.length} beter`, titel: "Het beste wat je mag dragen, en je moves blijven werken", toets: "b" })),
  };
}
