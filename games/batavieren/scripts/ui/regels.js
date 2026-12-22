// De vaste regels van de UI, zonder browser (scripts/check.js draait ze altijd). Ze houden tegen wat
// steeds opnieuw bugs gaf: zelfgebouwde knoppen, "null" in beeld, en twee onderdelen met dezelfde
// klasse die elkaars opmaak overschrijven. En de stempel: is de UI veranderd sinds de laatste
// `npm run ui` (alle schermen in een echte browser), dan weigert check.js.
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

export const SPEL = fileURLToPath(new URL("../../", import.meta.url));
const STEMPEL = path.join(SPEL, "scripts/ui/stempel.json");
const lees = (f) => fs.readFileSync(path.join(SPEL, f), "utf8").replace(/\r\n/g, "\n");
const bestanden = (map, ext) => fs.readdirSync(path.join(SPEL, map), { recursive: true }).map((f) => path.posix.join(map, String(f).replaceAll("\\", "/"))).filter((f) => f.endsWith(ext)).sort();

// [patroon, waar het wel mag, wat je dan moet gebruiken]
const VERBODEN = [
  [/el\(\s*["'`]button["'`]|createElement\(\s*["'`]button["'`]/, ["src/ui/onderdelen.js"], "maak geen eigen knop: gebruik een onderdeel uit ui/onderdelen.js (knop, tegel, vak, drukknop …)"],
  [/\.(innerHTML|outerHTML)\b|insertAdjacentHTML/, ["src/kern/dom.js"], "geen innerHTML: gebruik el() en vulMet(), en opmaak() voor tekst met opmaak"],
  [/\.replaceChildren\(/, ["src/kern/dom.js"], "gebruik vulMet() (kern/dom.js): die laat null en false weg"],
];
const kaal = (s) => s.replace(/\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\n]/g, "")).replace(/(^|\s)\/\/.*$/gm, "$1");
const regelNr = (s, i) => s.slice(0, i).split("\n").length;

export function uiRegels() {
  const fouten = [];
  for (const f of bestanden("src", ".js")) {
    const s = kaal(lees(f));
    for (const [patroon, mag, tekst] of VERBODEN) {
      if (mag.includes(f)) continue;
      const m = patroon.exec(s);
      if (m) fouten.push(`${f}:${regelNr(s, m.index)}: ${tekst}`);
    }
  }
  // één eigenaar per klasse: ".naam { … }" (zonder iets erbij, buiten @media) staat in één CSS-bestand
  const eigenaar = {}, css = bestanden("src/ui/css", ".css"), index = lees("src/ui/css/index.css");
  for (const f of css) {
    const naam = path.basename(f), s = kaal(lees(f)).replace(/@media[^{]*\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}/g, (c) => c.replace(/[^\n]/g, ""));
    if (naam !== "index.css" && !index.includes(`"./${naam}"`)) fouten.push(`${f}: staat niet in ui/css/index.css, dus doet niks`);
    for (const m of s.matchAll(/([^{}]+)\{/g)) for (const q of m[1].split(/,(?![^(]*\))/).map((x) => x.trim())) {
      const k = /^\.([\w-]+)$/.exec(q)?.[1]; if (!k) continue;
      if (eigenaar[k] && eigenaar[k] !== naam) fouten.push(`${f}:${regelNr(s, m.index + m[0].search(/\S/))}: .${k} is al van ${eigenaar[k]}; geef je onderdeel een eigen klasse`);
      eigenaar[k] ??= naam;
    }
  }
  // elk onderdeel staat in de galerij, dus wordt het in elke stand op elk formaat bekeken
  const galerij = lees("src/schermen/galerij.js");
  for (const [, , naam] of lees("src/ui/onderdelen.js").matchAll(/^export (const|function) (\w+)/gm))
    if (!["indeling", "zet"].includes(naam) && !new RegExp(`\\b${naam}\\(`).test(galerij)) fouten.push(`src/ui/onderdelen.js: ${naam} staat niet in de galerij (schermen/galerij.js)`);
  return fouten;
}

// De vingerafdruk van alles wat bepaalt hoe het eruitziet.
const KERN = ["app", "dom", "menu", "podium", "schermen", "toetsen", "uitdagingen", "verteller"].map((n) => `src/kern/${n}.js`);
export function uiAfdruk() {
  const h = crypto.createHash("sha256");
  for (const f of [...bestanden("src/ui", ".js"), ...bestanden("src/ui", ".css"), ...bestanden("src/schermen", ".js"), ...KERN, "index.html"]) h.update(`${f}\n${lees(f)}\n`);
  return h.digest("hex").slice(0, 16);
}
export const leesUiStempel = () => (fs.existsSync(STEMPEL) ? JSON.parse(fs.readFileSync(STEMPEL, "utf8")).afdruk : null);
export const zetUiStempel = (afdruk) => fs.writeFileSync(STEMPEL, JSON.stringify({ afdruk }, null, 2) + "\n");
