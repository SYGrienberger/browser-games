// Je makkers: gesprekken, band, verhaallijnen, hulp in het gevecht en de spelletjes in het kamp.
import { MAKKERS } from "../../src/data/makkers.js";
import { VRAGEN, ONDERLING, samenAan, leesRegel } from "../../src/data/gesprekken.js";
import { KAMPVUUR, bijVuur } from "../../src/data/kampvuur.js";
import { banden, meningen, PLEKKEN, bijVetera, ARM_TELT } from "../../src/data/mening.js";
import { LIJNEN, NODIG, gedaan } from "../../src/data/verhaallijnen.js";
import { KRETEN } from "../../src/data/kreten.js";
import { volgendeVan } from "../../src/data/modi/makker.regels.js";
import { soortVan, REGELS } from "../../src/data/gevechten.js";
import { handel, Nee } from "../../src/spel/handelingen.js";
import { HULP } from "../../src/spel/strijd/hulp.js";
import { TEKENS, WINT, STIJL, armPlan, inzetten } from "../../src/spel/kampspel.js";
import { vechtwaarden } from "../../src/spel/winkel.js";
import { kansVan } from "./hulp/ver.js";
import { ICON } from "../../src/ui/pixel.js";
import { met, vrienden, KEUS } from "./hulp/makker.js";
import { faal } from "./hulp.js";
import fs from "node:fs";

const nee = (f, m) => { try { f(); } catch (e) { if (e instanceof Nee) return; throw e; } faal(m); };
const PLEK = { titus: "romein", felix: "romein", decimus: "decimus", gerulf: "germaan", tammo: "germaan", ebbo: "germaan" };
// ---- de teksten: elke makker, elk gebied, en wie er meeluistert is iemand anders
const teksten = new Set();
for (const id of Object.keys(MAKKERS)) {
  if (!VRAGEN[id] || !LIJNEN[id] || !KRETEN[id] || !HULP[id] || !TEKENS[id] || !STIJL[id]) faal(`${id} mist een gesprek, verhaallijn, kreten, hulp of spel`);
  if (!ICON[LIJNEN[id]?.aandenken.icoon]) faal(`het aandenken van ${id} heeft geen icoon`);
  for (const D of LIJNEN[id].delen) if (!fs.existsSync(new URL(`../../public${D.bg}`, import.meta.url))) faal(`${id}: ${D.bg} bestaat niet`);
  for (const g of Object.keys(KAMPVUUR)) {
    const V = VRAGEN[id][g]; if (!V) { faal(`${id} vraagt niets in ${g}`); continue; }
    const { a, b } = V.opties;
    if (a.wie !== "hij" && b.wie !== "hij") faal(`${id}/${g}: geen antwoord dat hij zelf goed vindt`);
    for (const o of [a, b]) if (o.wie !== "hij" && (!PLEKKEN.includes(o.wie) || o.wie === PLEK[id])) faal(`${id}/${g}: "${o.tekst}" luistert niemand anders naar`);
    for (const t of [V.vraag, a.na, b.na]) { if (teksten.has(t)) faal(`twee keer dezelfde tekst: ${t}`); teksten.add(t); }
    if (V.terug && !VRAGEN[id][V.terug.van]?.opties) faal(`${id}/${g} komt terug op niets`);
  }
}
for (const [id, O] of Object.entries(ONDERLING)) for (const r of [...O.regels, O.opties.a.na, O.opties.b.na]) { const { wie } = leesRegel(r); if (wie && !O.wie.includes(wie)) faal(`onderling ${id}: ${wie} zit er niet bij`); }

// ---- praten: één keer per gebied, de band groeit, en in elk gebied tot en met drie keer praten er twee samen
for (const id of Object.keys(MAKKERS)) for (const optie of ["a", "b"]) {
  const s = met(id), g = s.tocht.gebied, voor = banden(s), wie = VRAGEN[id][g].opties[optie].wie, plek = wie === "hij" ? PLEK[id] : wie;
  handel(s, "praat", { wie: id, optie });
  if (banden(s)[plek] !== voor[plek] + 1) faal(`${id}/${g}/${optie}: de band met ${plek} groeit niet`);
  nee(() => handel(s, "praat", { wie: id, optie }), "je kunt twee keer hetzelfde antwoorden");
}
nee(() => handel(met("titus"), "praat", { wie: "felix", optie: "a" }), "je praat met iemand die er niet is");
nee(() => handel(met("titus"), "praat", { wie: "constructor", optie: "a" }), "je praat met niemand");
nee(() => { const s = met("titus"); s.tocht.plek = "vrij"; handel(s, "praat", { wie: "titus", optie: "a" }); }, "je praat buiten het kamp");
for (const r of ["titus", "felix"]) for (const d of ["gerulf", "tammo", "ebbo"]) {
  const s = met(r), al = new Set(); Object.assign(s.keuzes, KEUS[d]);
  for (const nr of [4, 5, 6]) { const g = Object.values(REGELS).find((G) => G.nr === nr).id; s.tocht.gebied = g; s.voortgang[g] = 4; const T = samenAan(s, g); if (!T || al.has(T.id)) { faal(`${r} en ${d}: geen nieuw gesprek in ${g}`); continue; } al.add(T.id); handel(s, "samen", { optie: "b" }); }
}
{ // wie niets meer aan je vindt, zwijgt, maar je kunt het goedmaken
  const s = met("titus"); Object.assign(s.keuzes, { gaius: "zilver", pullo: "laten", adalbert: "gehoorzamen", calvus: "geheim" });
  if (meningen(s).decimus !== -3 || !bijVuur(s, "dorp")[1].zwijgt) faal("Decimus zwijgt niet"); nee(() => handel(s, "praat", { wie: "decimus", optie: "a" }), "hij praat toch");
  handel(s, "arm", { wie: "decimus", zetten: wint(s, "decimus") }); if (bijVuur(s, "dorp")[1].zwijgt) faal("na een potje armpje drukken zwijgt hij nog");
  if (bijVetera(s).length < 1) faal("niemand komt naar Vetera");
}

// ---- armpje drukken en dobbelen
function wint(s, wie) { return armPlan(s, wie).slice(0, 3).map((hij) => Object.keys(WINT).find((z) => WINT[z] === hij)); }
{
  const s = met("titus"), voor = banden(s).romein; nee(() => handel(s, "arm", { wie: "titus", zetten: ["duw"] }), "een half potje telt");
  const potje = () => handel(s, "arm", { wie: "titus", zetten: wint(s, "titus") });
  if (!potje().gewonnen) faal("goed lezen wint niet"); nee(potje, "je drukt twee keer achter elkaar armpje");
  for (let i = 0; i < 3; i++) { s.tocht.nr++; if (potje().band) faal("de band groeit twee keer in één gebied"); }
  if (banden(s).romein !== voor + 1) faal("armpje drukken telt vaker dan één keer per gebied");
  // alle gebieden af met alleen armpje drukken: dan word je geen vrienden voor het leven
  for (const g of Object.keys(REGELS)) for (let i = 0; i < 3; i++) { s.tocht.nr++; s.tocht.gebied = g; potje(); }
  if (banden(s).romein !== voor + ARM_TELT) faal(`met armpje drukken alleen groeit de band van ${voor} naar ${banden(s).romein}`);
  const uit = {};
  for (const id of Object.keys(STIJL)) for (const stop of [6, 8]) {
    let w = 0; const N = 600;
    for (let i = 0; i < N; i++) {
      const s = met(id, 4); Object.assign(s.tocht, { nr: i }); s.winst = i * 3; s.goud = 1000; const inzet = inzetten(s)[0];
      handel(s, "dobbel", { doe: "begin", wie: id, inzet }); let r = {};
      while (!r.klaar) r = handel(s, "dobbel", { doe: s.band.dobbel.beurt >= stop ? "stop" : "gooi" });
      if (s.goud !== 1000 + (r.klaar === "jij" ? inzet : -inzet)) faal("dobbelen betaalt verkeerd uit"); if (r.klaar === "jij") w++;
      nee(() => handel(s, "dobbel", { doe: "begin", wie: id, inzet }), "je dobbelt twee keer op een dag");
    }
    uit[id] = Math.max(uit[id] ?? 0, Math.round((w / N) * 100));
  }
  console.log(`  dobbelen, goed gespeeld: ${Object.entries(uit).map(([k, v]) => `${k} ${v}%`).join(", ")}`);
  for (const [k, v] of Object.entries(uit)) if (v < 45 || v > 85) faal(`dobbelen tegen ${k}: je wint ${v}%`);
}

// ---- de verhaallijnen: op volgorde, alleen met een goede band, en te doen
{
  const s = met("titus"); if (volgendeVan(s, "titus", 5).open) faal("Titus vertrouwt je meteen");
  nee(() => handel(s, "aandenken", { wie: "titus" }), "je draagt iets wat je niet hebt");
  const n = (id, d) => ({ modus: "makker", id: `${id}:${d}` });
  if (soortVan("dorp", n("titus", 1)).mag(vrienden(s))) faal("de tweede missie kan vóór de eerste");
  for (const id of Object.keys(LIJNEN)) {
    const regel = [];
    if (!LIJNEN[id].aandenken.aanpassingen.length || LIJNEN[id].delen.length !== NODIG.length) faal(`de verhaallijn van ${id} is niet compleet`);
    for (const nr of [4, 6, 8, 10]) {
      const v = vrienden(met(id, nr)), g = v.tocht.gebied, k = [];
      for (let d = 0; d < 3; d++) {
        if (!soortVan(g, n(id, d)).mag(v)) faal(`${id}:${d} mag niet in ${g}`);
        const kans = kansVan(v, g, n(id, d), 50); k.push(kans); if (kans < 45 || kans > 98) faal(`${id}:${d} in ${g}: ${kans}% gewonnen`);
        const voor = v.goud, r = soortVan(g, n(id, d)).verwerk(v, { gewonnen: true }); if (!(v.goud > voor) || gedaan(v, id) !== d + 1 || !!r.aandenken !== (d === 2)) faal(`${id}:${d} beloont niet goed`);
      }
      regel.push(k.join("/"));
      const zonder = vechtwaarden({ ...v, band: { ...v.band, draagt: null } }), aan = vechtwaarden(v); if (JSON.stringify(zonder) === JSON.stringify(aan)) faal(`het aandenken van ${id} doet niets`);
    }
    console.log(`  het verhaal van ${id}: ${regel.join(" · ")}% (gebied 4, 6, 8, 10)`);
  }
}
