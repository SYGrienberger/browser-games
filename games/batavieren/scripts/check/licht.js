// Het licht van de platen (data/licht.js): elke plaat heeft er een, lampen staan op de plaat en boven de grond, en de
// schaduw valt van het licht af, ook als de camera naar een andere wand kijkt.
import fs from "node:fs";
import { KIM, rondom } from "../../src/data/rondom.js";
import { PLAAT, SFEER, lichtBij } from "../../src/data/licht.js";
import { lichtRondom, lichtNu, schaduwenVan } from "../../src/kern/ruimte/zon.js";
import { vaart } from "../../src/kern/ruimte/vaart.js";
import { LUCHT, BODEM, ZWEEFT } from "../../src/data/lucht.js";
import { WEER } from "../../src/data/draaiboek/weer.js";
import { kleuringBij } from "../../src/data/kleuring.js";
import { faal } from "./hulp.js";

const map = new URL("../../public/bg/", import.meta.url);
for (const naam of new Set([...Object.keys(KIM), ...Object.keys(PLAAT)])) {
  const P = PLAAT[naam]; if (!P || !KIM[naam]) { faal(`licht: ${naam} staat niet in allebei (KIM in rondom.js, PLAAT in licht.js)`); continue; }
  if (!fs.existsSync(new URL(`${naam}.webp`, map))) faal(`licht: ${naam}.webp bestaat niet`);
  const S = SFEER[P.sfeer]; if (!S) { faal(`licht: ${naam}: sfeer ${P.sfeer} bestaat niet`); continue; }
  if (P.zon.length !== 2 || P.zon[1] < 40 || P.zon[1] > 80) faal(`licht: ${naam}: de zon hoort 40 tot 80 graden hoog te staan`);
  if (P.lampen.length > 4 || (S.donker && !P.lampen.length)) faal(`licht: ${naam}: ${P.lampen.length} lampen (hoogstens vier, en in het donker minstens één)`);
  for (const [x, y, kleur, s] of P.lampen) if (!(x >= 0 && x <= 1 && y >= 0 && y <= KIM[naam] && s > 0 && s <= 4) || !/^#[0-9a-f]{6}$/.test(kleur)) faal(`licht: ${naam}: lamp [${[x, y, kleur, s]}] klopt niet`);
  const url = `/bg/${naam}.webp`, W = lichtRondom(url); if (!W) { faal(`licht: rond ${naam} mist een wand zijn licht`); continue; }
  for (const hoek of [0, 45, 90, -90, 180, 405]) {
    const N = lichtNu(W, hoek, 0), uit = schaduwenVan(N, 0.5, 0);
    if (!uit.length || N.lampen.length > 4 || uit.some((s) => !(Math.hypot(...s.heen) < 1.3 && s.kracht > 0))) faal(`licht: ${naam} bij ${hoek} graden: de schaduw klopt niet`);
  }
  // staat de zon op een gespiegelde wand links, dan staat hij daar in de ruimte ook gespiegeld
  const w = rondom(url)[1], N = lichtNu(W, -90, 0), L = lichtBij(w.naam), opzij = (90 + (w.spiegel ? -1 : 1) * L.zon[0]) * (Math.PI / 180);
  if (Math.abs(Math.atan2(N.zon[0], -N.zon[2]) - Math.atan2(Math.sin(opzij), Math.cos(opzij))) > 0.01) faal(`licht: ${naam}: de zon van de rechterwand staat verkeerd`);
}
// wat er in de lucht hangt en waar je op staat (data/lucht.js): voor elke plaat, met een soort die bestaat
for (const naam of new Set([...Object.keys(KIM), ...Object.keys(LUCHT)])) {
  const [bodem, ...soorten] = LUCHT[naam] ?? [];
  if (!KIM[naam] || !BODEM[bodem] || !soorten.length) faal(`lucht: ${naam} mist een bodem of iets in de lucht (data/lucht.js)`);
  if (!kleuringBij(naam)) faal(`kleuring: ${naam} heeft geen kleurfilter (data/kleuring.js)`);
  for (const [s, k] of soorten) if (!(WEER[s] ?? ZWEEFT[s]) || !(k > 0 && k <= 1)) faal(`lucht: ${naam}: ${s} (${k}) klopt niet`);
}
console.log(`licht: ${Object.keys(PLAAT).length} platen, ${Object.values(PLAAT).reduce((n, P) => n + P.lampen.length, 0)} lampen`);

// een trage telefoon krijgt minder slagschaduwen, een vlotte houdt ze, en één hapering telt niet
let nu = 1; const reeks = (ms, n) => { let v; for (let i = 0; i < n; i++) v = vaart((nu += ms)); return v; };
if (reeks(17, 200) !== 2 || reeks(33, 200) !== 2 || reeks(900, 3) !== 2) faal("licht: een vlot toestel hoort alle schaduwen te houden");
if (reeks(60, 50) !== 1 || reeks(60, 50) !== 0 || reeks(17, 100) !== 0) faal("licht: een traag toestel hoort in stappen minder schaduwen te krijgen");
