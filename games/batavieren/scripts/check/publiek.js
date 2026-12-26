// Het publiek (data/publiek.js): wie er staat te kijken, hoort bij een gevecht dat echt bestaat, en wat er in beeld komt
// past bij wie er staat: geen publiek in het moeras, en geen gejuich als hun eigen held de klap krijgt.
import fs from "node:fs";
import { PUBLIEK, publiekBij, publiekZin, stemming } from "../../src/data/publiek.js";
import { REGELS } from "../../src/data/gevechten.js";
import { MISSIES } from "../../src/data/missies.js";
import { faal } from "./hulp.js";

const map = new URL("../../src/data/", import.meta.url), lees = (m) => fs.readdirSync(m, { withFileTypes: true }).map((f) => (f.isDirectory() ? lees(new URL(`${f.name}/`, m)) : f.name.endsWith(".js") && f.name !== "publiek.js" ? fs.readFileSync(new URL(f.name, m), "utf8") : "")).join("\n");
const tekst = lees(map), SOORT = ["romein", "stam", "dorp", "geketend"];
let n = 0;
for (const [gebied, G] of Object.entries(PUBLIEK)) {
  if (!REGELS[gebied]) faal(`publiek: gebied ${gebied} bestaat niet`);
  for (const [bij, P] of Object.entries(G)) {
    const wat = `publiek ${gebied}, ${bij}`, missie = bij.startsWith("missie:") && MISSIES[bij.slice(7)]; n++;
    if (bij.startsWith("missie:") ? missie?.gebied !== gebied : bij !== "vrij" && !tekst.includes(`"${bij}"`)) faal(`${wat}: dat gevecht bestaat niet`);
    if (!SOORT.includes(P.soort) || !/^(De|Het) /.test(P.wie) || !(P.n > 0 && P.n < 20) || (P.voor && !["a", "b"].includes(P.voor))) faal(`${wat} klopt niet`);
  }
}
const vind = (id, k, naam, bg) => publiekBij(id, k, naam, bg);
if (PUBLIEK.venen || vind("venen", 0, "Oude Hemmo", "/bg/venen-boerderij.webp")) faal("publiek: in de Venen kijkt niemand");
if (vind("castellum", { modus: "stropop" }, "Servius Bruto", "/bg/castellum-oefenveld.webp")) faal("publiek: bij de oefenpop kijkt niemand");
if (!vind("noviomagus", 0, "Titus de Rekruut", "/bg/arena1.webp")?.plaat) faal("publiek: de arena is leeg");
const P = PUBLIEK.kust["Okke Zoutbaard"], RAAK = "Raak! Het publiek juicht.", zin = (delta, Q) => publiekZin(RAAK, Q, Q && stemming({ delta }, Q));
for (const [kreeg, moet] of [[zin(5, null), "Raak!"], [zin(-5, P), "Raak! De bemanning juicht."], [zin(5, { ...P, stil: true }), "Raak!"], [publiekZin("Steeds hetzelfde… het publiek gaapt.", null), "Steeds hetzelfde…"]]) if (kreeg !== moet) faal(`publiek: "${kreeg}" moet zijn "${moet}"`);
if (!/^Raak! De bemanning (schrikt|kreunt|valt stil)\.$/.test(zin(5, P))) faal(`publiek: "${zin(5, P)}" als hun held geraakt wordt`);
console.log(`publiek: ${n} gevechten met mensen erbij`);
