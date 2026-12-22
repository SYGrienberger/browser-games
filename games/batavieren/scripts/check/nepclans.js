// De clans van het spel zelf (data/nepclans.js): is er voor iedereen een, zijn hun spelers vast, en is het spannend?
import { is } from "./hulp/sociaal.js";
import { faal, ervaren, geoefend, nieuw as vers } from "./hulp.js";
import { vechterVan } from "../../worker/kaart.js";
import { MAX_STRIJDERS, sterrenVan, tel } from "../../src/data/clanoorlog.js";
import { NEPCLANS, KARAKTERS, nepSpeler, kiesNepclan, nepPloeg, nepAanvallen } from "../../src/data/nepclans.js";
import { bouwOpzet, uitkomstVan } from "../../src/data/gevechten.js";
import { XP_VOOR, STAT_IDS } from "../../src/spel/level.js";
import { maakGevecht, doe } from "../../src/spel/strijd.js";
import { BREINEN, kiesActie } from "../../src/spel/ai.js";
import { WAPENKLEUREN } from "../../src/spel/wapenschild.js";
import { vulAan } from "../../src/spel/winkel.js";

// ---- de clans zelf
const namen = NEPCLANS.flatMap((C) => C.spelers.map((s) => s.naam));
is(new Set(namen).size, namen.length, "elke naam is van één speler"); is(new Set(NEPCLANS.map((C) => C.naam)).size, NEPCLANS.length, "elke clan heeft zijn eigen naam");
for (const C of NEPCLANS) {
  if (C.spelers.length < MAX_STRIJDERS) faal(`nepclans: ${C.naam} heeft maar ${C.spelers.length} spelers, een oorlog kan er ${MAX_STRIJDERS} vragen`);
  if (!WAPENKLEUREN[C.wapen.kleur] || !WAPENKLEUREN[C.wapen.kleur2]) faal(`nepclans: ${C.naam} heeft een kleur die er niet is`);
}
for (const b of Object.keys(KARAKTERS)) if (!BREINEN[b]) faal(`nepclans: karakter ${b} bestaat niet`);
for (const C of NEPCLANS) C.spelers.forEach((s, i) => { if (!KARAKTERS[nepSpeler(C, i).brein]) faal(`nepclans: ${s.naam} heeft geen karakter`); });
is(nepSpeler(NEPCLANS[2], 0), nepSpeler(NEPCLANS[2], 0), "een speler is elke keer dezelfde");
for (let lv = 1; lv <= 100; lv++) for (const s of [1, 2, 3, 4]) { const C = kiesNepclan(lv, s * 9e8, NEPCLANS[0].naam); if (!C || C === NEPCLANS[0]) faal(`nepclans: geen (andere) clan voor level ${lv}`); }

// ---- een oorlog
const save = (naam, s) => Object.assign(vulAan({ v: 5, ch: { naam, kapsel: "kort", haarkleur: 1, baard: "geen" }, verhaal: "klaar", voortgang: { woud: 4, noviomagus: 1 }, vrij: {}, vlaggen: {} }), { inventaris: s.inventaris, aan: s.aan, punten: s.punten, ervaring: s.ervaring });
const V = (lv) => vechterVan(save("Test", { ...vers, ervaring: XP_VOOR[lv] }), null);
const ploeg = nepPloeg(NEPCLANS[4], [60, 40, 24, 22, 9, 1].map(V));
is([ploeg.length, new Set(ploeg.map((v) => v.naam)).size], [6, 6], "voor elk van jullie een ander");
[60, 40, 24, 22, 9, 1].forEach((lv, i) => { if (Math.abs(ploeg[i].lv - lv) > 3) faal(`nepclans: level ${ploeg[i].lv} tegenover level ${lv}`); });
is(nepPloeg(NEPCLANS[0], Array.from({ length: MAX_STRIJDERS }, () => V(5))).length, MAX_STRIJDERS, "een volle oorlog");

// ---- spannend, maar niet onmogelijk: wie zelf als de computer speelt, wint ongeveer de helft of iets meer
const hoog = Object.assign(structuredClone(ervaren), { ervaring: XP_VOOR[60], punten: Object.fromEntries(STAT_IDS.map((id) => [id, 5])) }), uit = [];
for (const [naam, s] of [["beginner", vers], ["geoefend", geoefend], ["ervaren", ervaren], ["level 60", hoog]]) {
  const ik = save(naam, s), mij = vechterVan(ik, null), K = 400; let winst = 0, sterren = 0;
  for (let i = 0; i < K; i++) {
    // elke keer een andere speler uit een clan die past
    const C = kiesNepclan(mij.lv, i * 7919), [vechter] = nepPloeg({ ...C, spelers: [C.spelers[i % C.spelers.length]] }, [mij]), g = maakGevecht(bouwOpzet(ik, "woud", { modus: "oorlog", vechter }, i + 1).opzet);
    while (!g.klaar) doe(g, kiesActie(g, g.beurt));
    const u = uitkomstVan(g); if (u.gewonnen) winst++; sterren += sterrenVan(u);
  }
  uit.push(`${naam} ${Math.round((winst / K) * 100)}% (${(sterren / K).toFixed(1)} ster)`);
  if (winst / K < 0.45 || winst / K > 0.8) faal(`nepclans: te ${winst / K < 0.45 ? "sterk" : "zwak"} voor een ${naam}: ${Math.round((winst / K) * 100)}%`);
}
const best = [1, 5, 15].map((n) => { let t = 0; for (let i = 0; i < 300; i++) t += tel(nepAanvallen(n, i * 31, 0), n).sterren / n; return (t / 300).toFixed(1); });
console.log(`  nepclans: ${NEPCLANS.length} clans, ${namen.length} spelers · je wint ${uit.join(", ")} · zij halen per strijder ${best.join(" / ")} sterren (1, 5, 15 strijders)`);
