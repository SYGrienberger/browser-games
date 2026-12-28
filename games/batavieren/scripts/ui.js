// npm run ui: opent alle schermen (scripts/ui/schermen.js) in een echte browser op vijf formaten en
// zoekt naar wat er stuk kan zijn. Alles goed: dan zet hij de stempel die scripts/check.js wil zien.
//   npm run ui                    alles (± zeven minuten); commit daarna scripts/ui/stempel.json
//                                 (niets veranderd sinds de stempel: dan is hij meteen klaar; toch kijken: -- --toch)
//   npm run ui -- tas,kamp        alleen deze schermen (zonder stempel)
//   npm run ui -- tas staand      alleen op dit formaat: pc, liggend, staand, hoog of klein
// Van elk scherm staat een plaatje in games/batavieren/.ui/ (niet in git).
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createRequire } from "node:module";
import { build, preview } from "vite";
import { SCHERMEN } from "./ui/schermen.js";
import { SPEL, leesUiStempel, uiAfdruk, uiRegels, zetUiStempel } from "./ui/regels.js";
import { bekijk } from "./ui/bekijk.js";

let pw;
try { pw = createRequire(import.meta.url)("playwright"); }
catch { console.error("Playwright ontbreekt. Installeer het los van het project: npm i -g playwright && npx playwright install chromium"); process.exit(1); }
// meer browsers dan kernen maakt gevechten zo traag dat je niet op tijd aan de beurt komt
const WERKERS = Math.max(2, Math.min(10, os.availableParallelism()));
const FORMATEN = {
  pc: { viewport: { width: 1280, height: 800 } },
  liggend: { ...pw.devices["iPhone 13 landscape"] },
  staand: { ...pw.devices["iPhone 13"] },
  hoog: { ...pw.devices["iPhone 13"], viewport: { width: 393, height: 793 } },   // als app op het beginscherm: geen adresbalk (alleen gevechten)
  klein: { ...pw.devices["iPhone SE"] },
};
const kies = (tekst, alles) => { const l = tekst ? tekst.split(",") : Object.keys(alles); for (const k of l) if (!alles[k]) { console.error(`Onbekend: ${k}. Kies uit ${Object.keys(alles).join(", ")}`); process.exit(1); } return l; };
const [welk, formaat] = process.argv.slice(2).filter((a) => a !== "--toch");
const schermen = kies(welk, SCHERMEN), formaten = kies(formaat, FORMATEN), alles = !welk && !formaat;

const vast = uiRegels(), afdruk = uiAfdruk();
if (alles && !vast.length && leesUiStempel() === afdruk && !process.argv.includes("--toch")) { console.log("OK: de schermen zijn niet veranderd sinds de laatste keuring (toch alles openen: npm run ui -- --toch)"); process.exit(0); }
const UIT = path.join(SPEL, ".ui"); fs.mkdirSync(UIT, { recursive: true });
// de gebouwde versie, zoals hij live gaat (en sneller dan de losse modules van de dev-server)
const bouw = { configFile: path.join(SPEL, "vite.config.js"), logLevel: "error", build: { outDir: path.join(UIT, "bouw"), emptyOutDir: true } };
await build(bouw);
const server = await preview({ ...bouw, preview: { port: 0 } });
const basis = `http://localhost:${server.httpServer.address().port}/`;
// elke werker zijn eigen browser: een browser tekent alles in één proces, dan staan de gevechten op elkaar te wachten
const browsers = await Promise.all(Array.from({ length: WERKERS }, () => pw.chromium.launch()));
// De telefoons rechtop verschillen alleen in maat: die delen één bezoek (ui/bekijk.js), dat scheelt twee keer laden. Om de
// beurt is een ander formaat het eerste, dan wordt elk formaat ook vers geladen. Liggend en pc krijgen een eigen bezoek:
// daar bouwt het spel soms een ander scherm (isStaand, knoppenOnder).
const fouten = [], traag = [], isGevecht = (s) => SCHERMEN[s].includes("gevecht"), isRechtop = (f) => FORMATEN[f].viewport.height > FORMATEN[f].viewport.width;
const werk = schermen.flatMap((naam, i) => {
  const l = formaten.filter((f) => f !== "hoog" || formaat || isGevecht(naam)), rechtop = l.filter(isRechtop), n = i % (rechtop.length || 1);
  return [...l.filter((f) => !isRechtop(f)).map((f) => [f]), [...rechtop.slice(n), ...rechtop.slice(0, n)]].filter((x) => x.length).map((x) => ({ naam, formaten: x }));
}).sort((a, b) => isGevecht(b.naam) - isGevecht(a.naam));     // gevechten duren het langst: die eerst, dan staan er aan het eind geen werkers te wachten

const kijk = (b, w, o) => bekijk(b, w, { basis, UIT, FORMATEN, ...o });
await Promise.all(browsers.map(async (b) => {
  while (werk.length) {
    const w = werk.shift(), r = await kijk(b, w);
    fouten.push(...r.fouten); traag.push(...r.traag); werk.unshift(...r.los);
  }
}));
// niet op tijd open: dat kan de drukte zijn. Nog één keer, nu met twee tegelijk; lukt het weer niet, dan is het stuk.
await Promise.all(browsers.slice(0, 2).map(async (b) => { while (traag.length) { const w = traag.shift(); console.log(`  ${w.naam} (${w.formaten}) was te traag: nog een keer`); fouten.push(...(await kijk(b, w, { nogEens: true })).fouten); } }));
await Promise.all(browsers.map((b) => b.close())); await new Promise((r) => server.httpServer.close(r));

for (const r of vast) console.error(`✗ ${r}`);
for (const [naam, f, mis] of fouten) console.error(`✗ ${naam} (${f})\n${mis.map((m) => `    ${m}`).join("\n")}`);
if (vast.length || fouten.length) { console.error("\nPlaatjes: games/batavieren/.ui/"); process.exit(1); }
if (alles) zetUiStempel(afdruk);
console.log(`OK: ${schermen.length} schermen op ${formaten.length} formaten${alles ? "; stempel gezet (scripts/ui/stempel.json)" : ""}. Plaatjes: games/batavieren/.ui/`);
