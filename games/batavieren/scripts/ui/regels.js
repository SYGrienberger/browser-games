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
const ONDERDELEN = "src/ui/onderdelen";
const VERBODEN = [
  [/el\(\s*["'`]button["'`]|createElement\(\s*["'`]button["'`]/, ["src/ui/onderdelen/knop/knop.js"], "maak geen eigen knop: gebruik een onderdeel uit ui/onderdelen.js (knop, tegel, vak, drukknop …)"],
  [/el\(\s*["'`]input["'`]|createElement\(\s*["'`]input["'`]/, ["src/ui/onderdelen/invoer/invoer.js"], "maak geen eigen tekstveld: gebruik invoer() uit ui/onderdelen.js"],
  [/\bknop\(\s*(""|''|``)/, ["src/ui/onderdelen/venster/venster.js", "src/ui/onderdelen/zijpaneel/zijpaneel.js", "src/ui/onderdelen/knop/voorbeeld.js"], "een knop heeft een naam in beeld: knop(\"Kaart\", f, { icoon, stapel: true })"],
  [/el\(\s*["'`]table["'`]/, ["src/ui/onderdelen/stattabel/stattabel.js"], "maak geen eigen tabel: gebruik stattabel() uit ui/onderdelen.js"],
  [/["'`]Escape["'`]/, ["src/ui/onderdelen/overlaag/overlaag.js", "src/kern/menu.js"], "Esc is geregeld in overlaag(): bouw je laag daarop (venster, menukaart, paneel)"],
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
  fouten.push(...cssRegels(), ...onderdeelRegels(), ...nabouwRegels());
  return fouten;
}

// Eén eigenaar per klasse: ".naam { … }" (zonder iets erbij, buiten @media) staat in één CSS-bestand.
function cssRegels() {
  const fouten = [], eigenaar = {}, index = lees("src/ui/css/index.css");
  for (const f of [...bestanden("src/ui", ".css")]) {
    if (f.endsWith("/index.css")) continue;
    const s = kaal(lees(f)).replace(/@media[^{]*\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}/g, (c) => c.replace(/[^\n]/g, ""));
    const pad = path.posix.relative("src/ui/css", f);
    if (!index.includes(`"${pad.startsWith(".") ? pad : `./${pad}`}"`)) fouten.push(`${f}: staat niet in ui/css/index.css, dus doet niks`);
    for (const m of s.matchAll(/z-index:\s*(\d+)/g)) if (+m[1] >= 30) fouten.push(`${f}:${regelNr(s, m.index)}: z-index ${m[1]}: iets over het hele spel heen gebruikt overlaag() met een --z-… uit css/basis.css`);
    for (const m of s.matchAll(/([^{}]+)\{/g)) for (const q of m[1].split(/,(?![^(]*\))/).map((x) => x.trim())) {
      const k = /^\.([\w-]+)$/.exec(q)?.[1]; if (!k) continue;
      if (eigenaar[k] && eigenaar[k] !== f) fouten.push(`${f}:${regelNr(s, m.index + m[0].search(/\S/))}: .${k} is al van ${eigenaar[k]}; geef je onderdeel een eigen klasse`);
      eigenaar[k] ??= f;
    }
  }
  return fouten;
}

// Elk onderdeel heeft een eigen map met vier bestanden: code, opmaak, voorbeeld (de galerij, dus wordt
// het op elk formaat bekeken) en uitleg. Alles wat het exporteert, staat in het voorbeeld en de README.
function onderdeelRegels() {
  const fouten = [], alles = lees("src/ui/onderdelen.js");
  for (const naam of fs.readdirSync(path.join(SPEL, ONDERDELEN)).sort()) {
    const map = `${ONDERDELEN}/${naam}`, nodig = [`${naam}.js`, `${naam}.css`, "voorbeeld.js", "README.md"];
    const mist = nodig.filter((f) => !fs.existsSync(path.join(SPEL, map, f)));
    if (mist.length) { fouten.push(`${map}: ${mist.join(", ")} ontbreekt (elk onderdeel heeft code, opmaak, een voorbeeld en een README: docs/ui.md)`); continue; }
    if (!alles.includes(`"./onderdelen/${naam}/${naam}.js"`)) fouten.push(`${map}: staat niet in src/ui/onderdelen.js`);
    const voorbeeld = kaal(lees(`${map}/voorbeeld.js`)), uitleg = lees(`${map}/README.md`);
    for (const [, naamVan] of lees(`${map}/${naam}.js`).matchAll(/^export (?:const|function) (\w+)/gm)) {
      if (!new RegExp(`\\b${naamVan}\\(`).test(voorbeeld)) fouten.push(`${map}/voorbeeld.js: laat ${naamVan} niet zien`);
      if (!new RegExp(`\\b${naamVan}\\b`).test(uitleg)) fouten.push(`${map}/README.md: legt ${naamVan} niet uit`);
    }
  }
  return fouten;
}

// Wat een onderdeel is, bouw je niet na: een klasse uit ui/onderdelen/<naam>/ zet alleen die map zelf op
// een element. Heb je hem ergens anders nodig, gebruik dan het onderdeel (of geef het er een optie bij).
function nabouwRegels() {
  const fouten = [], van = {};
  for (const f of bestanden(ONDERDELEN, ".css")) for (const m of kaal(lees(f)).matchAll(/(?:^|\})\s*\.([\w-]+)\s*\{/g)) van[m[1]] ??= path.posix.dirname(f);
  for (const f of bestanden("src", ".js")) {
    if (f.startsWith(`${ONDERDELEN}/`)) continue;
    const s = kaal(lees(f));
    for (const m of s.matchAll(/className:\s*["'`]([^"'`$]*)/g)) for (const k of m[1].split(/\s+/)) if (van[k])
      fouten.push(`${f}:${regelNr(s, m.index)}: .${k} is van ${van[k]}: gebruik dat onderdeel, bouw het niet na`);
  }
  return fouten;
}

// De vingerafdruk van alles wat bepaalt hoe het eruitziet.
const KERN = ["app", "dom", "menu", "panelen", "podium", "schermen", "toetsen", "uitdagingen"].map((n) => `src/kern/${n}.js`);
export function uiAfdruk() {
  const h = crypto.createHash("sha256");
  for (const f of [...bestanden("src/ui", ".js"), ...bestanden("src/ui", ".css"), ...bestanden("src/schermen", ".js"), ...KERN, "index.html"]) h.update(`${f}\n${lees(f)}\n`);
  return h.digest("hex").slice(0, 16);
}
export const leesUiStempel = () => (fs.existsSync(STEMPEL) ? JSON.parse(fs.readFileSync(STEMPEL, "utf8")).afdruk : null);
export const zetUiStempel = (afdruk) => fs.writeFileSync(STEMPEL, JSON.stringify({ afdruk }, null, 2) + "\n");
