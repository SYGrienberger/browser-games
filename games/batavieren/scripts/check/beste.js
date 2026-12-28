// "Trek het beste aan" (ui/stats/beste.js): nooit slechter, alleen wat je mag dragen, je moves blijven werken, een hele set
// wint van losse stukken, en je hoeft er maar één keer op te drukken. En wat ver verbeterd is, glanst.
import { faal } from "./hulp.js";
import { halverwege } from "./hulp/ver.js";
import { ITEMS } from "../../src/data/items.js";
import { SETS } from "../../src/data/items/episch.js";
import { geef, glansVan, itemVan, exemplaar } from "../../src/spel/inventaris.js";
import { eisMist } from "../../src/spel/level.js";
import { gekozenMoves, past } from "../../src/spel/moves.js";
import { draagtNu } from "../../src/spel/winkel.js";
import { handel } from "../../src/spel/handelingen.js";
import { besteAan, beterAan } from "../../src/ui/stats/beste.js";
import { gewicht } from "../../src/ui/stats/weegt.js";

const wil = (waar, m) => { if (!waar) faal(`beste: ${m}`); };
let langst = 0;
for (const nr of [4, 6, 9]) {
  const s = halverwege(nr), werkt = (aan) => gekozenMoves(s).filter((id) => past(id, draagtNu(s, aan)));
  // van alles wat, ook uit latere gebieden, en honderden gewone dingen
  ITEMS.filter((it) => it.prijs > 0 && !it.set).forEach((it, i) => { if (i % 2 === 0) geef(s, it.id, { niveau: i % 6 }); });
  const voor = gewicht(s), moves = werkt(s.aan), t = performance.now(), aan = besteAan(s); langst = Math.max(langst, performance.now() - t);
  wil(gewicht(s, aan) > voor, `gebied ${nr}: met een volle tas wordt het niet beter`);
  wil(moves.every((id) => werkt(aan).includes(id)), `gebied ${nr}: een move werkt niet meer`);
  for (const x of beterAan(s, aan)) { wil(!eisMist(s, itemVan(x).eis).length, `gebied ${nr}: ${x.uid} mag je nog niet dragen`); handel(s, "draag", { slot: itemVan(x).slot, ref: x.uid }); }
  wil(!beterAan(s).length, `gebied ${nr}: na een keer drukken is er nog iets beters`);
}
{ // een hele epische set in je tas: die komt aan
  const s = halverwege(6), set = Object.values(SETS).find((S) => S.gebied === "kust").id;
  for (const it of ITEMS.filter((i) => i.set === set)) geef(s, it.id);
  const aan = besteAan(s), n = Object.values(aan).filter((ref) => itemVan(exemplaar(s, ref))?.set === set).length;
  wil(n >= 6, `van een hele epische set komen maar ${n} stukken aan`);
}
{ // glans: Lv 4 en Lv 6, in de kleur van het ding; episch gloeide al
  const g = (niveau, zeldzaam) => glansVan({ basis: "castellum-zwaard-a", niveau, zeldzaam });
  wil(!g(2).glans && g(3).glans && g(3).gloei < 1 && g(5).gloei === 1, "een gewoon zwaard hoort te glanzen op Lv 4 en te gloeien op Lv 6");
  wil(g(0, "episch").glans === g(5, "episch").glans && g(5, "episch").gloei > 1, "episch op Lv 6 gloeit niet sterker");
  wil(!glansVan({ basis: "geen-helm", niveau: 5 }).glans, "geen helm glanst");
}
wil(langst < 1500, `kiezen duurt ${Math.round(langst)} ms`);
console.log(`  het beste kiezen uit een volle tas: hoogstens ${Math.round(langst)} ms`);
