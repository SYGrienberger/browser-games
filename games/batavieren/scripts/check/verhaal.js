// Het verhaal en de kaart: elk gebied is bereikbaar, elke regel heeft een opname.
import { REGELS } from "../../src/data/gevechten.js";
import { LATER } from "../../src/data/gebied/later.js";
import { PLEKKEN, route } from "../../src/data/kaart.js";
import { faal } from "./hulp.js";
import { WOUD, STAD, STADEINDE } from "../../src/data/verhaal.js";
import { KEUZES } from "../../src/data/keuzes.js";
import { LEGER, AANKOMST_LEGER, DIEF, EED } from "../../src/data/verhaal/castellum.js";
import { MAKKERS, romein, germaan } from "../../src/data/makkers.js";
import { VERKOPERS } from "../../src/data/winkels.js";
import { keuzeBij, metMeter, gemist, meter, bijnaam } from "../../src/spel/keuzes.js";
import { handel, Nee } from "../../src/spel/handelingen.js";
import { vulAan } from "../../src/spel/winkel.js";
import { stand } from "../stemmen.js";
import { VERHALEN } from "../../src/data/verhaal/alle.js";
import { verhaalRegels } from "../../src/data/verhaal/regels.js";
import { alleTegen } from "../../src/data/gebied/sjabloon.regels.js";
import { EINDES, eindeVan } from "../../src/data/verhaal/eindes.js";
import { wraakVan } from "../../src/data/hinderlaag.js";
import { WRAAK } from "../../src/data/hinderlaag/teksten.js";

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
// de gebieden die als lijsten geschreven zijn (data/verhaal/alle.js): iedereen die praat, bestaat en heeft een stem; de
// laatste is een baas; en elke keuze waar een scène naar verwijst, bestaat
for (const [id, V] of Object.entries(VERHALEN)) {
  if (!alleTegen(V.lijst.slice(-1)).every((T) => T.baas)) faal(`${id}: de laatste tegenstander is geen baas`);
  for (const T of alleTegen(V.lijst)) if (!T.intro?.length || !(T.beloning > 0) || (!T.stem && !T.monster)) faal(`${id}: ${T.naam} mist een intro, beloning of stem`);
  for (const r of verhaalRegels(V)) if (!r.stem) faal(`${id}: niemand kan dit zeggen: ${r.tekst}`);
  const stap = (s) => { if (Array.isArray(s)) return s.forEach(stap); if (!s || typeof s !== "object") return;
    if (s.kies && !KEUZES[s.kies]) faal(`${id}: keuze ${s.kies} bestaat niet`);
    if (s.bij) for (const o of Object.keys(s.bij)) if (!KEUZES[s.kies]?.opties[o]) faal(`${id}: ${s.kies} heeft geen optie ${o}`);
    for (const [k, o] of Object.entries(s.als ?? {})) if (k !== "waar" && KEUZES[k] && !KEUZES[k].opties[o]) faal(`${id}: ${k} heeft geen optie ${o}`);
    Object.values(s).forEach(stap); };
  stap(V.aankomst); stap(Object.values(V.na ?? {})); stap(V.eind);
  for (const [k, K] of Object.entries(KEUZES)) if (K.gebied === id && !JSON.stringify([V.na, V.eind]).includes(`"kies":"${k}"`)) faal(`${id}: keuze ${k} komt in geen scène voor`);
}
// elke gesproken regel heeft een opname, of staat in scripts/nog-inspreken.json (scripts/stemmen.js schrijft die lijst)
{
  const { regels, mist, wacht, op } = stand(), lijst = new Map(wacht.map((r) => [r.tekst, r.stem]));
  for (const r of mist) if (!lijst.has(r.tekst)) faal(`geen opname voor "${r.tekst}" (inspreken, of: node scripts/stemmen.js)`);
  for (const [t] of lijst) if (!regels.has(t) || op(t)) faal(`scripts/nog-inspreken.json: "${t}" ${regels.has(t) ? "is ingesproken" : "staat niet (meer) in het spel"} (node scripts/stemmen.js)`);
  if (lijst.size) console.log(`  nog in te spreken: ${lijst.size} regels (scripts/nog-inspreken.json)`);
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
// de drie eindes: elk is te halen met keuzes uit het verhaal, geeft één keer een legendarisch stuk, en de hinderlagen
// van wie boos op je is, horen bij dezelfde kant
{
  const einde = Object.keys(KEUZES).filter((id) => id !== "dief" && id !== "titus"), V = REGELS.vetera, laatste = V.verhaal.length - 1, stukken = new Set();
  for (const [kant, wens] of [["germaan", -1], ["romein", 1], ["midden", 0]]) {
    const save = vulAan({ v: 5, ch: { naam: "Test" }, verhaal: "klaar", voortgang: { vetera: laatste }, keuzes: {} });
    for (const id of einde) {
      const O = KEUZES[id].opties, w = wens || -Math.sign(meter(save)) || 1;
      save.keuzes[id] = Object.keys(O).sort((a, b) => w * ((O[b].schuif ?? 0) - (O[a].schuif ?? 0)))[0];
    }
    if (eindeVan(save) !== kant) faal(`einde ${kant} is niet te halen (meter ${meter(save)})`);
    const E = EINDES[kant], r = V.verwerk(save, laatste, { gewonnen: true }), nog = V.verwerk(save, laatste, { gewonnen: true });
    if (r.einde?.basis !== E.item.basis || r.einde.zeldzaam !== "legendarisch") faal(`einde ${kant} geeft zijn legendarische stuk niet`);
    if (nog.einde) faal(`einde ${kant} geeft zijn stuk twee keer`);
    if (!E.titel || !E.sub || !E.scene.some((s) => s.toneel)) faal(`einde ${kant} mist een titel of een eigen plek`);
    stukken.add(E.item.basis);
    const W = [3, 6, 9].map((nr) => wraakVan(save, nr)), gewoon = wraakVan(save, 4);
    if (gewoon || W.some((w) => w !== (wens ? WRAAK[kant] : null))) faal(`de hinderlagen passen niet bij de kant ${kant}`);
  }
  if (stukken.size !== 3) faal("twee eindes geven hetzelfde stuk");
}
