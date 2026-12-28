// Het geheugen van de balans en de controles: een reeks gevechten die al eens gespeeld is, spelen we niet opnieuw.
// Een gevecht hangt alleen af van de strijders, de seed en de motor (vast toeval). De sleutel is dus: alles wat erin gaat,
// de code die de gevechten telt, en de inhoud van elk bestand van de motor. Verander je de motor, dan begint het vanzelf
// opnieuw; verander je één zwaard, dan spelen alleen de gevechten met dat zwaard opnieuw.
//
//   .geheugen/                    wat hier gespeeld is (niet in git, je mag het altijd weggooien)
//   docs/balans/uitslagen.json    wat de laatste groene `npm run balans` speelde (wel in git: zo begint niemand op nul)
//   GEHEUGEN=vers npm run balans  alles echt opnieuw spelen
// In CI kijkt niemand in het geheugen: daar wordt alles gespeeld.
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

const SPEL = fileURLToPath(new URL("../", import.meta.url)), MAP = path.join(SPEL, ".geheugen"), BEWAAR = 4;
const kort = (s) => crypto.createHash("sha256").update(s).digest("hex").slice(0, 24);

// Alles wat de motor inlaadt, tot en met het laatste bestand.
export function motorBestanden() {
  const gehad = new Set(), rij = ["strijd", "ai", "regels"].map((n) => path.join(SPEL, `src/spel/${n}.js`));
  for (let f; (f = rij.pop());) {
    if (gehad.has(f)) continue;
    gehad.add(f);
    for (const m of fs.readFileSync(f, "utf8").matchAll(/(?:\bfrom|\bimport)\s*\(?\s*["'`](\.[^"'`]+)["'`]/g)) rij.push(path.resolve(path.dirname(f), m[1]));
  }
  return [...gehad].sort();
}

let aan = !process.env.CI, map = null, uitGit = {};
const VERS = process.env.GEHEUGEN === "vers", UITSLAGEN = path.join(SPEL, "docs/balans/uitslagen.json");
// Een snelle balansrun (balans.js zet dit) neemt ook genoegen met een uitslag uit méér gevechten dan hij vraagt: die is preciezer.
const RUIM = () => process.env.GEHEUGEN_RUIM === "ja";
// Voor wie zelf aan de motor draait terwijl hij loopt (balans/stel.js): dan klopt de sleutel niet meer.
export const zonderGeheugen = () => { aan = false; };

const motor = () => kort(motorBestanden().map((f) => `${path.relative(SPEL, f)}\n${fs.readFileSync(f, "utf8").replace(/\r\n/g, "\n")}`).join("\n"));
const lees = (f) => { try { return JSON.parse(fs.readFileSync(f, "utf8")); } catch { return null; } };
function open() {
  const nu = motor(), git = lees(UITSLAGEN);
  if (git?.motor === nu) uitGit = git.uitslagen;
  map = path.join(MAP, nu);
  fs.mkdirSync(map, { recursive: true });
  fs.utimesSync(map, new Date(), new Date());
  // van oudere motoren blijven de laatste paar staan: handig als je iets terugdraait
  const oud = fs.readdirSync(MAP).map((n) => path.join(MAP, n)).map((p) => [p, fs.statSync(p, { throwIfNoEntry: false })?.mtimeMs ?? 0]).sort((a, b) => b[1] - a[1]).slice(BEWAAR);
  for (const [p] of oud) if (p !== map) fs.rmSync(p, { recursive: true, force: true });
}
// JSON gooit functies en undefined stil weg, en maakt van NaN en Infinity null: dan lijken twee strijders gelijk die dat niet zijn.
const heel = (_, v) => {
  if (typeof v === "function" || (typeof v === "number" && !Number.isFinite(v))) return `<${typeof v} ${v}>`;
  if (v instanceof Set || v instanceof Map) return { soort: v.constructor.name, in: [...v] };
  return v;
};

// speel() speelt n gevechten en geeft iets wat in JSON past, of null als het niet onthouden mag worden. tel: de functies die
// de gevechten spelen en tellen (hun code hoort bij de sleutel). Reken met de n uit de uitslag als die erin staat.
export function onthoud(tel, invoer, n, speel) {
  if (!aan) return speel();
  if (!map) open();
  const sleutel = kort(`${tel.map(String).join("\n")}\n${JSON.stringify(invoer, heel)}`), f = path.join(map, sleutel), al = { ...uitGit[sleutel], ...lees(f) };
  const meer = RUIM() ? Math.max(0, ...Object.keys(al).map(Number).filter((k) => k > n)) : 0, uit = VERS ? null : al[meer || n];
  if (process.env.GEHEUGEN_LIJST) fs.appendFileSync(process.env.GEHEUGEN_LIJST, `${sleutel} ${meer || n}\n`);
  if (uit != null) return uit;
  const nieuw = speel();
  // eerst helemaal schrijven, dan pas op zijn plek: er rekenen er meer tegelijk
  if (nieuw != null) { const los = `${f}.${process.pid}.${Math.random().toString(36).slice(2)}`; fs.writeFileSync(los, JSON.stringify({ ...al, [meer || n]: nieuw })); fs.renameSync(los, f); }
  return nieuw;
}

// Voor de volle balansrun: houd bij welke uitslagen hij gebruikt (ook in zijn werkers), en zet precies die in git.
export function noteer() {
  if (!aan) return;
  if (!map) open();
  process.env.GEHEUGEN_LIJST = path.join(map, "lijst.txt");
  fs.writeFileSync(process.env.GEHEUGEN_LIJST, "");
}
export function bewaarUitslagen() {
  if (!process.env.GEHEUGEN_LIJST) return;
  const uit = {};
  for (const r of new Set(fs.readFileSync(process.env.GEHEUGEN_LIJST, "utf8").trim().split("\n"))) {
    const [k, n] = r.split(" "), v = (lees(path.join(map, k)) ?? uitGit[k])?.[n];
    if (v != null) (uit[k] ??= {})[n] = v;
  }
  // elke uitslag op een eigen regel: dan laat git alleen zien wat echt opnieuw gespeeld is
  const regels = Object.keys(uit).sort().map((k) => `${JSON.stringify(k)}: ${JSON.stringify(uit[k])}`);
  fs.writeFileSync(UITSLAGEN, `{ "motor": ${JSON.stringify(path.basename(map))}, "uitslagen": {\n${regels.join(",\n")}\n} }\n`);
}
