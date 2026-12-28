// npm run ui: opent alle schermen (scripts/ui/schermen.js) in een echte browser op vijf formaten en
// zoekt naar wat er stuk kan zijn. Alles goed: dan zet hij de stempel die scripts/check.js wil zien.
//   npm run ui                    alles (± tien minuten); commit daarna scripts/ui/stempel.json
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
import { ANTWOORDEN } from "./ui/antwoorden.js";
import { SPEL, leesUiStempel, uiAfdruk, uiRegels, zetUiStempel } from "./ui/regels.js";
import { keur } from "./ui/keur.js";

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
// gevechten duren het langst: die eerst, dan staan er aan het eind geen werkers te wachten
const werk = formaten.flatMap((f) => schermen.filter((s) => f !== "hoog" || formaat || SCHERMEN[s].includes("gevecht")).map((s) => [s, f])).sort((a, b) => SCHERMEN[b[0]].includes("gevecht") - SCHERMEN[a[0]].includes("gevecht")), fouten = [], traag = [];

async function bekijk(browser, naam, f, nogEens = false) {
  const c = await browser.newContext({ ...FORMATEN[f], deviceScaleFactor: 1 }), p = await c.newPage(), mis = [];
  try {
    p.on("pageerror", (e) => mis.push(`fout in de code: ${e.message}`));
    await p.route(/\/api\//, (r) => { const a = ANTWOORDEN.find(([re, , pagina]) => re.test(r.request().url()) && (!pagina || pagina.test(p.url()))); return a ? r.fulfill({ json: a[1] }) : r.fulfill({ status: 503, json: { fout: "geen server" } }); });
    const [adres, ...stappen] = SCHERMEN[naam];
    await p.goto(basis + adres);
    await p.waitForSelector("#app > *", { timeout: 15_000 });
    await p.waitForTimeout(700);
    for (const stap of stappen) {
      if (stap === "gevecht") {
        const beurt = () => p.evaluate(() => /JOUW BEURT/.test(document.querySelector(".banner")?.textContent ?? "") && !document.querySelector(".stage.verborgen"));
        const eind = Date.now() + 45_000;
        while (!(await beurt())) { if (Date.now() > eind) throw new Error("je komt niet aan de beurt"); await p.keyboard.press("o"); await p.waitForTimeout(150); }
      } else if (stap.startsWith("wacht:")) {
        await p.waitForSelector(stap.slice(6), { timeout: 5000 });
      } else if (stap.startsWith("klik:")) {
        const k = p.locator(stap.slice(5)).locator("visible=true").first();
        // staand bestaat een knop soms niet (het pult toont alles al)
        if (await k.count()) await k.click({ timeout: 5000 }); else if (f === "pc") throw new Error(`${stap.slice(5)} staat niet in beeld`);
      } else await p.keyboard.press(stap);
      await p.waitForTimeout(300);
    }
    mis.push(...await p.evaluate(keur));
    await p.screenshot({ path: path.join(UIT, `${naam}-${f}.png`) });
  } catch (e) {
    if (!nogEens && !mis.length && e.name === "TimeoutError") { await c.close(); traag.push([naam, f]); return; }
    mis.push(`scherm niet te openen: ${e.message.split("\n")[0]}`);
  }
  await c.close();
  if (mis.length) fouten.push([naam, f, [...new Set(mis)]]);
}
await Promise.all(browsers.map(async (b) => { while (werk.length) await bekijk(b, ...werk.shift()); }));
// niet op tijd open: dat kan de drukte zijn. Nog één keer, nu met twee tegelijk; lukt het weer niet, dan is het stuk.
await Promise.all(browsers.slice(0, 2).map(async (b) => { while (traag.length) { const w = traag.shift(); console.log(`  ${w.join(" (")}) was te traag: nog een keer`); await bekijk(b, ...w, true); } }));
await Promise.all(browsers.map((b) => b.close())); await new Promise((r) => server.httpServer.close(r));

for (const r of vast) console.error(`✗ ${r}`);
for (const [naam, f, mis] of fouten) console.error(`✗ ${naam} (${f})\n${mis.map((m) => `    ${m}`).join("\n")}`);
if (vast.length || fouten.length) { console.error("\nPlaatjes: games/batavieren/.ui/"); process.exit(1); }
if (alles) zetUiStempel(afdruk);
console.log(`OK: ${schermen.length} schermen op ${formaten.length} formaten${alles ? "; stempel gezet (scripts/ui/stempel.json)" : ""}. Plaatjes: games/batavieren/.ui/`);
