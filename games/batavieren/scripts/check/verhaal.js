// Het verhaal en de kaart: elk gebied is bereikbaar, elke regel heeft een opname.
import { REGELS } from "../../src/data/gevechten.js";
import { LATER } from "../../src/data/gebied/later.js";
import { PLEKKEN, route } from "../../src/data/kaart.js";
import { faal } from "./hulp.js";
import { WOUD, STAD, AANKOMST, PROLOOG, BOS, BAAS, STADEINDE, PUBLIEKSMAN } from "../../src/data/verhaal.js";
import { KEUZES } from "../../src/data/keuzes.js";
import { LEGER, AANKOMST_LEGER, GESTOLEN, DIEF, ODO, EED } from "../../src/data/verhaal/castellum.js";
import { MAKKERS, romein, germaan } from "../../src/data/makkers.js";
import { VERKOPERS } from "../../src/data/winkels.js";
import { keuzeBij, metMeter, gemist, meter, bijnaam } from "../../src/spel/keuzes.js";
import { handel, Nee } from "../../src/spel/handelingen.js";
import { vulAan } from "../../src/spel/winkel.js";
import fs from "node:fs";

// elk gebied in data/gebieden.js heeft een plek op de kaart, en elke plek is bereikbaar vanaf het woud
const ids = Object.keys(REGELS), later = LATER.map((g) => g.id);
for (const id of [...ids, ...later]) if (!PLEKKEN[id]) faal(`gebied ${id} staat niet op de kaart (data/kaart.js)`);
for (const id of Object.keys(PLEKKEN)) if (id !== "woud" && !route("woud", id).length) faal(`${id} is niet bereikbaar vanaf het woud`);
for (const id of Object.keys(PLEKKEN)) if (![...ids, ...later].includes(id)) faal(`plek ${id} hoort bij geen gebied`);
// elk verhaal heeft vier mensen: drie uitdagers en (als laatste) een baas, elk met een stem
for (const [naam, lijst] of [["woud", WOUD], ["noviomagus", STAD], ["castellum", LEGER]]) {
  if (lijst.length !== 4 || !lijst.at(-1).baas || lijst.slice(0, -1).some((t) => t?.baas)) faal(`het verhaal van ${naam} is geen 3 uitdagers + baas`);
  for (const t of lijst) if (t && !t.stem) faal(`${t.naam} heeft geen stem`);
}
// elke regel van het verhaal en van een verkoper heeft een opname (public/audio/stem), of staat in nog-inspreken.json: nieuwe tekst
// die eerst nagelezen wordt. Die lijst moet precies kloppen, zodat je hem zo kunt inspreken.
{
  const h = (t) => { let x = 5381; for (const c of t) x = ((x * 33) ^ c.codePointAt(0)) >>> 0; return x.toString(36); };
  const lees = (f) => JSON.parse(fs.readFileSync(new URL(f, import.meta.url), "utf8"));
  const heb = new Set(lees("../../src/data/stemmen.json")), wacht = new Set(lees("../nog-inspreken.json").map((r) => r.tekst));
  const alle = (o) => (typeof o === "string" ? [o] : Object.values(o ?? {}).flatMap(alle));
  const regels = new Set([...[PROLOOG, BOS, BAAS, AANKOMST, PUBLIEKSMAN, STADEINDE, AANKOMST_LEGER, GESTOLEN, DIEF, { ...ODO, mens: null }, EED].flatMap(alle), ...[...WOUD, ...STAD, ...LEGER].flatMap((t) => [...(t?.intro ?? []), ...(t?.na ?? [])]),
    ...Object.values(KEUZES).flatMap((K) => Object.values(K.opties).flatMap((o) => alle(o.na))),
    ...Object.values(VERKOPERS).flatMap((V) => ["welkom", "niks", "gekocht", "duur", "dag"].flatMap((k) => V[k]))]);
  for (const r of regels) {
    const op = heb.has(h(r)) && fs.existsSync(new URL(`../../public/audio/stem/${h(r)}.mp3`, import.meta.url));
    if (!op && !wacht.has(r)) faal(`geen opname voor "${r}" (inspreken, of in scripts/nog-inspreken.json zetten)`);
    if (op && wacht.has(r)) faal(`"${r}" is ingesproken: haal hem uit scripts/nog-inspreken.json`);
  }
  for (const r of wacht) if (!regels.has(r)) faal(`scripts/nog-inspreken.json: "${r}" staat niet (meer) in het verhaal of bij een verkoper`);
  if (wacht.size) console.log(`  nog in te spreken: ${wacht.size} regels (scripts/nog-inspreken.json)`);
}
// de keuzes in het verhaal: na elk gevecht in het woud en na elke uitdager in de stad één. Een kant voor Germaan en
// een voor Romein, of (een keuze die niet over je volk gaat) geen van beide
{
  for (const [id, K] of Object.entries(KEUZES)) {
    const s = Object.values(K.opties).map((o) => Math.sign(o.schuif)).sort();
    if (metMeter(id) ? s.join() !== "-1,1" : !Object.values(K.opties).some((o) => o.goud)) faal(`keuze ${id} heeft niet één Germaanse en één Romeinse kant`);
  }
  for (let n = 0; n < WOUD.length; n++) if (!keuzeBij("woud", n)) faal(`geen keuze na gevecht ${n} in het woud`);
  for (let n = 0; n < STAD.length - 1; n++) if (!keuzeBij("noviomagus", n)) faal(`geen keuze na gevecht ${n} in de stad`);
  for (const o of Object.keys(KEUZES.varro.opties)) if (!STADEINDE.opVarro[o]) faal(`Varro zegt aan het eind niets over "${o}"`);
  // Castellum: de dief (na Wulfric) en Odo (na Decimus); elke makker heeft zijn eigen regels
  if (keuzeBij("castellum", 1) !== "dief" || keuzeBij("castellum", 2) !== "odo") faal("de keuzes in Castellum komen niet na Wulfric en Decimus");
  for (const keuzes of [{}, { gerulf: "laten", titus: "sparen" }, { gerulf: "afmaken", titus: "doden" }]) for (const dief of ["dekken", "verraden"]) {
    const s = vulAan({ keuzes: { ...keuzes, dief } }), D = KEUZES.dief.wie(s), R = romein(s);
    if (!MAKKERS[germaan(s)] || (dief === "verraden") !== (germaan(s) === "ebbo")) faal("na verraad neemt Ebbo de plek van je Germaanse makker niet in");
    if (R !== (keuzes.titus === "doden" ? "felix" : "titus") || !AANKOMST_LEGER.romein[R]) faal("je Romeinse makker klopt niet met wat je met Titus deed");
    for (const t of [AANKOMST_LEGER.ziet, AANKOMST_LEGER.germaan, DIEF.ziet, DIEF.zegt, KEUZES.dief.vraag, KEUZES.dief.terug, KEUZES.dief.opties[dief].na]) if (!t[D]) faal(`een regel over de dief mist voor ${D}`);
  }
  for (const id of ["dief", "odo"]) for (const o of Object.keys(KEUZES[id].opties)) if (!(id === "dief" ? EED.slot : EED.odo)[o]) faal(`de eed zegt niets over ${id}: "${o}"`);
  for (const o of Object.keys(KEUZES.varro.opties)) if (!AANKOMST_LEGER.varro[o]) faal(`Varro zegt in het leger niets over "${o}"`);
  const mag = (s, args) => { try { handel(s, "kies", args); return true; } catch (e) { if (e instanceof Nee) return false; throw e; } };
  const s = vulAan({ voortgang: { woud: 3, noviomagus: 0 } });
  if (gemist(s, "woud").join() !== "hrodulf,ansgar,lucius") faal("een oude save krijgt niet precies de gemiste keuzes");
  if (mag(s, { keuze: "gerulf", optie: "laten" })) faal("je kunt over Gerulf kiezen voordat je hem versloeg");
  if (mag(s, { keuze: "ansgar", optie: "constructor" }) || mag(s, { keuze: "toString", optie: "laten" })) faal("een keuze die niet bestaat, mag toch");
  if (!mag(s, { keuze: "ansgar", optie: "laten" }) || !mag(s, { keuze: "ansgar", optie: "laten" })) faal("een keuze (nog eens) sturen mag niet");
  if (mag(s, { keuze: "ansgar", optie: "wacht" })) faal("je kunt een keuze terugdraaien");
  if (meter(s) !== -10 || bijnaam(s) !== "de Bataaf") faal("de meter telt de keuzes niet goed op");
  for (const id of ["hrodulf", "lucius"]) handel(s, "kies", { keuze: id, optie: id === "hrodulf" ? "lompen" : "laten" });
  if (meter(s) !== -25 || bijnaam(s) !== "Wolfshart" || gemist(s, "woud").length) faal("de meter of bijnaam klopt niet na drie Germaanse keuzes");
  {
    const g = vulAan({ goud: 10, voortgang: { woud: 4, noviomagus: 2 } }), was = meter(g);
    if (gemist(g, "noviomagus").join() !== "titus,gaius") faal("in de stad krijg je niet precies de gemiste keuzes");
    for (let i = 0; i < 2; i++) handel(g, "kies", { keuze: "gaius", optie: "zilver" });
    if (g.goud !== 50 || meter(g) !== was) faal("het zilver van Gaius komt niet precies één keer binnen, of schuift de meter");
  }
  const { aangevuld, grootboekVan, metGrootboek } = await import("../../src/spel/grootboek.js");
  const boek = grootboekVan(s); if (metGrootboek({ ch: {}, keuzes: {} }, boek).keuzes.lucius !== "laten") faal("de server bewaart de keuzes niet");
  delete boek.keuzes; aangevuld(boek, s); if (Object.keys(boek.keuzes).length) faal("keuzes uit een save komen ongezien in het grootboek");
}
