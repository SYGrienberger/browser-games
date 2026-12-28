// Eén bezoek van `npm run ui`: opent een scherm (scripts/ui/schermen.js), zet de stappen, en keurt en fotografeert het op
// elk formaat van dit bezoek. Het eerste formaat is vers geladen; voor de andere wordt alleen het beeld een andere maat.
import path from "node:path";
import { SCHERMEN } from "./schermen.js";
import { ANTWOORDEN } from "./antwoorden.js";
import { keur } from "./keur.js";
import { klok, KEER, FPS } from "./klok.js";

const beurt = () => /JOUW BEURT/.test(document.querySelector(".banner")?.textContent ?? "") && !document.querySelector(".stage.verborgen");

// -> { fouten: [[naam, formaat, zinnen]], traag: [bezoek], los: [bezoek] }: traag en los moeten nog een keer.
export async function bekijk(browser, bezoek, { basis, UIT, FORMATEN, nogEens = false }) {
  const { naam, formaten } = bezoek, [eerste, ...rest] = formaten, uit = { fouten: [], traag: [], los: [] };
  const alleen = (f) => ({ naam, formaten: [f] });
  const c = await browser.newContext({ ...FORMATEN[eerste], deviceScaleFactor: 1 }), p = await c.newPage(), mis = [];
  const rust = (ms) => p.evaluate((n) => uiRust(n), ms), foto = (f) => p.screenshot({ path: path.join(UIT, `${naam}-${f}.png`) });
  try {
    await p.addInitScript(klok, [KEER, FPS]);
    const css = await c.newCDPSession(p); await css.send("Animation.enable"); await css.send("Animation.setPlaybackRate", { playbackRate: KEER });
    p.on("pageerror", (e) => mis.push(`fout in de code: ${e.message}`));
    await p.route(/\/api\//, (r) => { const a = ANTWOORDEN.find(([re, , pagina]) => re.test(r.request().url()) && (!pagina || pagina.test(p.url()))); return a ? r.fulfill({ json: a[1] }) : r.fulfill({ status: 503, json: { fout: "geen server" } }); });
    const samen = await stappen(p, basis, naam, eerste, rust);
    mis.push(...await p.evaluate(keur));
    await foto(eerste);
    // een knop die op dit formaat niet bestond: op een ander formaat sta je dan misschien ergens anders
    if (!samen) uit.los.push(...rest.map(alleen));
    else for (const f of rest) {
      const al = mis.length;
      await p.setViewportSize(FORMATEN[f].viewport);
      await rust(300);
      // iets gevonden: dat kan van het draaien komen. Open dit formaat vers; alleen dat oordeel telt.
      if ((await p.evaluate(keur)).length || mis.length > al) { mis.length = al; uit.los.push(alleen(f)); } else await foto(f);
    }
  } catch (e) {
    if (!nogEens && !mis.length && e.name === "TimeoutError") { await c.close(); return { ...uit, los: [], traag: formaten.map(alleen) }; }
    mis.push(`scherm niet te openen: ${e.message.split("\n")[0]}`);
    // de andere formaten zijn nu niet bekeken
    uit.los = rest.map(alleen);
  }
  await c.close();
  if (mis.length) uit.fouten.push([naam, eerste, [...new Set(mis)]]);
  return uit;
}

// Loopt naar het scherm toe. Geeft false als een klik werd overgeslagen.
async function stappen(p, basis, naam, f, rust) {
  const [adres, ...lijst] = SCHERMEN[naam];
  let samen = true;
  await p.goto(basis + adres);
  await p.waitForSelector("#app > *", { timeout: 15_000 });
  await rust(700);
  for (const stap of lijst) {
    if (stap === "gevecht") {
      const eind = Date.now() + 45_000;
      while (!(await p.evaluate(beurt))) { if (Date.now() > eind) throw new Error("je komt niet aan de beurt"); await p.keyboard.press("o"); await rust(150); }
    } else if (stap.startsWith("wacht:")) {
      await p.waitForSelector(stap.slice(6), { timeout: 5000 });
    } else if (stap.startsWith("klik:")) {
      const k = p.locator(stap.slice(5)).locator("visible=true").first();
      // staand bestaat een knop soms niet (het pult toont alles al)
      if (await k.count()) await k.click({ timeout: 5000 }); else if (f === "pc") throw new Error(`${stap.slice(5)} staat niet in beeld`); else samen = false;
    } else await p.keyboard.press(stap);
    await rust(300);
  }
  return samen;
}
