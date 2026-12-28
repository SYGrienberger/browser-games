// Welke regels moeten nog ingesproken worden? Verzamelt elke gesproken regel (het verhaal van elk gebied, de keuzes, de
// verkopers en koks, je makkers, en iedereen die maar even voorbijkomt: data/bijstemmen.js) met de stem die erbij hoort, en zet wat nog geen opname heeft in scripts/nog-inspreken.json.
//   node scripts/stemmen.js            schrijft de lijst
// Een opname heet public/audio/stem/<hash van de tekst>.mp3 en staat in src/data/stemmen.json. scripts/check/verhaal.js
// controleert dat de lijst klopt.
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { REGELS } from "../src/data/gevechten.js";
import { WOUD, STAD, AANKOMST, PROLOOG, BOS, BAAS, STADEINDE, PUBLIEKSMAN } from "../src/data/verhaal.js";
import { LEGER, AANKOMST_LEGER, GESTOLEN, DIEF, ODO, EED } from "../src/data/verhaal/castellum.js";
import { verhaalRegels, VERTELLER } from "../src/data/verhaal/regels.js";
import { VERHALEN } from "../src/data/verhaal/alle.js";
import { vuurRegels } from "../src/data/kampvuur.js";
import { gesprekRegels } from "../src/data/gesprekken.js";
import { lijnRegels } from "../src/data/verhaallijnen.js";
import { kreetRegels } from "../src/data/kreten.js";
import { kennisRegels } from "../src/data/kennismaking.js";
import { bijRegels } from "../src/data/bijstemmen.js";
import { kokRegels } from "../src/data/kokpraat.js";
import { KEUZES } from "../src/data/keuzes.js";
import { VERKOPERS } from "../src/data/winkels.js";

export const hash = (t) => { let x = 5381; for (const c of t) x = ((x * 33) ^ c.codePointAt(0)) >>> 0; return x.toString(36); };
const pad = (f) => fileURLToPath(new URL(f, import.meta.url));
const lees = (f) => JSON.parse(fs.readFileSync(pad(f), "utf8"));
const alle = (o) => (typeof o === "string" ? [o] : Object.values(o ?? {}).flatMap(alle));
const zegt = (stem) => (tekst) => ({ stem: tekst.startsWith('"') ? stem : VERTELLER, tekst });

// tekst → stem (van de eerste drie gebieden weten we de stem niet altijd: die zijn al opgenomen)
export function alleRegels() {
  const uit = new Map(), bij = (l) => { for (const r of l) if (!uit.get(r.tekst)) uit.set(r.tekst, r.stem); };
  bij([PROLOOG, BOS, BAAS, AANKOMST, PUBLIEKSMAN, STADEINDE, AANKOMST_LEGER, GESTOLEN, DIEF, { ...ODO, mens: null }, EED].flatMap(alle).map(zegt(null)));
  for (const T of [...WOUD, ...STAD, ...LEGER]) if (T) bij([...(T.intro ?? []), ...(T.na ?? [])].map(zegt(T.stem)));
  for (const V of Object.values(VERHALEN)) bij(verhaalRegels(V));
  bij(vuurRegels()); bij(gesprekRegels()); bij(lijnRegels()); bij(kreetRegels());
  for (const K of Object.values(KEUZES)) bij(Object.values(K.opties).flatMap((o) => alle(o.na)).map(zegt(K.stem ?? null)));
  for (const V of Object.values(VERKOPERS)) bij(["welkom", "niks", "gekocht", "duur", "dag"].flatMap((k) => V[k]).map((tekst) => ({ stem: V.stem, tekst })));
  bij(kennisRegels()); bij(bijRegels()); bij(kokRegels());
  return uit;
}
export function stand() {
  const heb = new Set(lees("../src/data/stemmen.json")), regels = alleRegels();
  const op = (t) => heb.has(hash(t)) && fs.existsSync(pad(`../public/audio/stem/${hash(t)}.mp3`));
  return { regels, mist: [...regels].filter(([t]) => !op(t)).map(([tekst, stem]) => ({ stem, tekst })), wacht: lees("./nog-inspreken.json"), op };
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { mist } = stand(), per = {};
  mist.sort((a, b) => String(a.stem).localeCompare(String(b.stem)));
  for (const r of mist) per[r.stem] = (per[r.stem] ?? 0) + 1;
  fs.writeFileSync(pad("./nog-inspreken.json"), mist.length ? `[\n${mist.map((r) => "  " + JSON.stringify(r)).join(",\n")}\n]\n` : "[]\n");
  console.log(`nog in te spreken: ${mist.length} regels, ${mist.reduce((n, r) => n + r.tekst.length, 0)} tekens`); console.log(per);
}
