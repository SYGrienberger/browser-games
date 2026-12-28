// Controleert het hele spel zonder scherm: speelt duizenden gevechten, rekent na of de moeilijkheid klopt,
// en of server en spel hetzelfde doen. Elk onderwerp is een eigen bestand in scripts/check/ en draait in een
// eigen proces, een paar tegelijk. Een nieuw onderwerp = een nieuw bestand; het gereedschap staat in hulp.js.
//
//   node scripts/check.js               alles (voor je commit)
//   node scripts/check.js level moves   alleen deze onderwerpen (terwijl je bezig bent)
//   node scripts/check.js --tussendoor  een oude stempel (balans, schermen) is geen fout (scripts/snel.js)
import fs from "node:fs";
import os from "node:os";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

const MAP = new URL("./check/", import.meta.url);
const alle = fs.readdirSync(MAP).filter((f) => f.endsWith(".js") && f !== "hulp.js").map((f) => f.slice(0, -3)).sort();
if (process.argv.includes("--tussendoor")) process.env.TUSSENDOOR = "ja";
const gevraagd = process.argv.slice(2).filter((n) => n !== "--tussendoor"), vreemd = gevraagd.filter((n) => !alle.includes(n));
if (vreemd.length) { console.error(`Onbekend: ${vreemd.join(", ")}. Kies uit: ${alle.join(", ")}`); process.exit(1); }

const draai = (naam) => new Promise((klaar) => {
  const begin = Date.now(), p = spawn(process.execPath, ["--disable-warning=ExperimentalWarning", fileURLToPath(new URL(`${naam}.js`, MAP))]);
  let tekst = "";
  for (const s of [p.stdout, p.stderr]) s.on("data", (d) => { tekst += d; });
  p.on("close", (code) => {
    console.log(`${code ? "✗" : "✓"} ${naam} (${((Date.now() - begin) / 1000).toFixed(1)} s)`);
    if (tekst) process.stdout.write(tekst);
    klaar(code === 0);
  });
});

const rij = gevraagd.length ? gevraagd : alle, fout = [];
await Promise.all(Array.from({ length: Math.max(1, os.availableParallelism() - 1) }, async () => {
  for (let naam; (naam = rij.shift());) if (!(await draai(naam))) fout.push(naam);
}));
if (fout.length) { console.error(`✗ mislukt: ${fout.join(", ")} (los opnieuw: node scripts/check.js ${fout.join(" ")})`); process.exit(1); }
console.log("OK: alles klopt");
