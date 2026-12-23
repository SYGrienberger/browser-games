// Hoe zwaar zijn de gebieden vanaf gebied 4? Laat per gevecht zien hoe vaak de computer wint: net aangekomen / met het
// spul van het gebied zelf (en hoeveel beurten dat duurt). Schuif daarna aan data/gebied/niveau.js of aan één vechter.
//   node scripts/afstellen.js            alle gebieden, elk in een eigen proces
//   node scripts/afstellen.js kust rijn  alleen deze
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import os from "node:os";
import { REGELS } from "../src/data/gevechten.js";

const vraag = process.argv.slice(2), ids = vraag.length ? vraag : Object.values(REGELS).filter((G) => G.nr >= 4).map((G) => G.id);
if (ids.length > 1) {
  const rij = [...ids];
  await Promise.all(Array.from({ length: Math.max(1, os.availableParallelism() - 1) }, async () => {
    for (let id; (id = rij.shift());) await new Promise((k) => { let t = ""; const p = spawn(process.execPath, ["--disable-warning=ExperimentalWarning", fileURLToPath(import.meta.url), id]); p.stdout.on("data", (d) => { t += d; }); p.stderr.on("data", (d) => { t += d; }); p.on("close", () => { process.stdout.write(t); k(); }); });
  }));
} else {
  const { aangekomen, halverwege, kansVan } = await import("./check/hulp/ver.js"), { MISSIES } = await import("../src/data/missies.js");
  const G = REGELS[ids[0]], N = 100, [a, h] = [aangekomen(G.nr), halverwege(G.nr)];
  const meet = (naam, n) => { const x = kansVan(a, G.id, n, N), y = kansVan(h, G.id, n, N); console.log(`  ${naam}: ${x}% / ${y}% (${Math.round(kansVan.beurten)} beurten)`); };
  console.log(`${G.nr}. ${G.id}`);
  G.verhaal.forEach((_, n) => meet(G.tegen(h, n).naam, n)); meet("vrij spel", "vrij");
  for (const [id, M] of Object.entries(MISSIES)) if (M.gebied === G.id) meet(`missie ${id}`, { modus: "missie", id });
}
