// npm run snel: voor tussendoor, terwijl je bezig bent. Kijkt zelf wat er nodig is:
//   - alle controles (scripts/check.js), maar een oude stempel is een herinnering en geen fout;
//   - de snelle balans, alleen als er getallen veranderd zijn sinds de laatste `npm run balans`.
// Schermen opent hij niet: bekijk tijdens het werk alleen wat je aanraakt (npm run ui -- tas,kamp staand).
// Aan het eind, één keer voor je pull request: wat hij hieronder nog noemt, en dan `npm run check`.
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { vingerafdruk, leesStempel } from "./balans/stempel.js";
import { uiAfdruk, leesUiStempel } from "./ui/regels.js";

const draai = (naam, ...opties) => spawnSync(process.execPath, [fileURLToPath(new URL(naam, import.meta.url)), ...opties], { encoding: "utf8", maxBuffer: 1e8 });
const begin = Date.now(), stuk = [], later = [];

const c = draai("check.js", "--tussendoor");
if (c.status) { stuk.push("controles"); process.stdout.write(c.stdout + c.stderr); }

if (leesStempel()?.vingerafdruk !== await vingerafdruk()) {
  console.log("De getallen van het gevecht zijn veranderd: snelle balans …");
  const b = draai("balans.js", "--snel");
  if (b.status) { stuk.push("balans"); console.log(b.stdout.split("\n").filter((r) => r.startsWith("✗")).join("\n") + b.stderr); }
  later.push("npm run balans, en commit docs/balans/");
}
if (leesUiStempel() !== uiAfdruk()) later.push("npm run ui, bekijk .ui/, en commit scripts/ui/stempel.json");

for (const l of later) console.log(`ℹ aan het eind nog één keer: ${l}`);
console.log(`${stuk.length ? `✗ mislukt: ${stuk.join(", ")}` : "OK"} (${Math.round((Date.now() - begin) / 1000)} s)`);
process.exit(stuk.length ? 1 : 0);
