// De balansrekenmachine. Draai hem na elke wijziging aan wapens, pantser, schilden, items of
// gevechtsregels (werkwijze: docs/balans/README.md).
//
//   npm run balans                     alles; schrijft docs/balans/{rapport,spullen}.md en, als alles
//                                      klopt, de stempel die scripts/check.js controleert
//   node scripts/balans.js --snel      snelle controle, schrijft niets
//   node scripts/balans.js --tier 10   het model voor een ander gebied, schrijft niets
//   node scripts/balans.js --spullen   alleen de tabel met alle spullen per gebied
//
// Stopt met code 1 als iets buiten de grenzen valt. Uitkomsten zijn vast (vaste seeds).
import fs from "node:fs";
import { AFSTAND, strijder, simuleer, set, levelVoorGebied, WAPEN, PANTSER, SCHILD, wapenVan, pantserVan, schildVan, tegen, kost, GEBIEDEN, AANVAL, TACTIEKEN } from "../src/spel/balans.js";
import { SPULLEN } from "../src/data/spullen.js";
import { rekenSpel, TEGEN, REGELS, PUNTEN, AANVALLERS, BASIS } from "./balans/spel.js";
import { vingerafdruk, zetStempel } from "./balans/stempel.js";

const arg = (k) => { const i = process.argv.indexOf(k); return i < 0 ? null : process.argv[i + 1] ?? true; };
const SNEL = process.argv.includes("--snel");
const N = SNEL ? 25 : 60;
const TIER = +(arg("--tier") ?? 1);
const VOL = !SNEL && TIER === 1;           // de volle run: schrijft rapporten en stempel
const DOCS = new URL("../docs/balans/", import.meta.url);
let uit = [];
const p = (s = "") => { uit.push(s); console.log(s); };
const pc = (x) => `${Math.round(x * 100)}%`;
const n1 = (x) => (Math.round(x * 10) / 10).toString().replace(".", ",");
const tabel = (kop, rijen) => { p(`| ${kop.join(" | ")} |`); p(`|${kop.map(() => "---").join("|")}|`); for (const r of rijen) p(`| ${r.join(" | ")} |`); p(); };
let fouten = 0;
const eis = (ok, tekst) => { if (!ok) { fouten++; p(`✗ ${tekst}`); } };
const GEGENEREERD = "<!-- Gegenereerd door `npm run balans`. Niet met de hand aanpassen. -->";

const SETS = { A: "leer (A)", B: "metaal (B)", C: "gewatteerd (C)" };
const WAPENS = [];
for (const c of ["speer", "zwaard", "knots", "bijl"]) for (const v of "ABC") WAPENS.push([c, v]);
for (const v of "ABC") WAPENS.push(["afstand", v]);
const wnaam = ([c, v]) => (c === "afstand" ? WAPEN.afstand.v[v].naam : `${WAPEN[c].naam.toLowerCase()} ${v}`);

// ── alle spullen per gebied ──────────────────────────────────────────────────────────────────
function spullen() {
  const pcs = (x) => `${Math.round(x * 100)}%`;
  const eig = (V) => [V.door ? `${pcs(V.door)} doorslag` : null, V.krit ? `${pcs(V.krit)} krit` : null, `breek ${String(V.breek).replace(".", ",")}`, V.verdoof ? `${pcs(V.verdoof)} verdoof` : null,
    V.kans ? `${V.kans > 0 ? "+" : "−"}${pcs(Math.abs(V.kans))} trefkans` : null, V.gewicht ? `+${pcs(V.gewicht)} uithouding per klap` : null, V.tweehandig ? "tweehandig (geen schild)" : null, V.herladen ? "1 beurt herladen" : null].filter(Boolean).join(", ");
  p(GEGENEREERD);
  p();
  p("# Spullen per gebied");
  p();
  p("Elk gebied heeft per categorie drie stukken: A gebalanceerd, B zwaar, C specialist. Het gebied is de tier (T): zelfde tier is zelfde prijsklasse. Alle getallen komen uit `src/spel/balans.js`; ontwerp in [schaal.md](schaal.md).");
  p();
  tabel(["T", "Gebied", "Level"], GEBIEDEN.map((g, i) => [i + 1, g, levelVoorGebied(i + 1)]));
  for (const c of ["speer", "zwaard", "knots", "bijl", "afstand"]) {
    const C = WAPEN[c];
    p(`## ${C.naam}`);
    p();
    if (c === "afstand") p(`Raakt van verre, maar −${pcs(-AFSTAND.dichtbij)} trefkans zodra de ander er met zijn wapen bij kan.`), p();
    const soort = (d) => Object.entries(d).map(([k, x]) => (x === 1 ? k : `${pcs(x)} ${k}`)).join(" + ");
    tabel(["Variant", "Schade tier 1", "Soort", "Bereik", "Eigenschappen"], [..."ABC"].map((v) => { const W = wapenVan(c, v, 1), V = { ...C.v[v], kans: W.kans, gewicht: W.gewicht }; return [`${v}${V.naam ? ` (${V.naam})` : ""}`, n1(W.schade), soort(W.delen), W.bereik, eig(V)]; }));
    tabel(["T", "A", "B", "C"], SPULLEN[c].map((namen, i) => [i + 1, ...namen.map((nm, j) => `${nm}: ${n1(wapenVan(c, "ABC"[j], i + 1).schade)}`)]));
  }
  for (const pl of ["helm", "borst", "armen", "benen"]) {
    p(`## ${pl[0].toUpperCase() + pl.slice(1)}`);
    p();
    p("Bescherming tegen snij / prik / stomp, en stevigheid (S): zoveel ruwe schade × breek kan het stuk hebben voor het eraf ligt.");
    p();
    tabel(["T", "A", "B", "C"], SPULLEN[pl].map((namen, i) => [i + 1, ...namen.map((nm, j) => { const st = pantserVan(pl, "ABC"[j], i + 1); return `${nm}: ${pcs(st.b.snij)}/${pcs(st.b.prik)}/${pcs(st.b.stomp)} · S ${Math.round(st.S)}`; })]));
  }
  p("## Schild");
  p();
  p("Blok: kans dat een klap helemaal op het schild komt als je verdedigt. B: +4% uithouding per klap, C: +5% trefkans.");
  p();
  tabel(["T", "A", "B", "C"], SPULLEN.schild.map((namen, i) => [i + 1, ...namen.map((nm, j) => { const st = schildVan("ABC"[j], i + 1); return `${nm}: blok ${pcs(st.blok)} · S ${Math.round(st.S)}`; })]));
  p("Zwaar pantser (B) kost uithouding: helm, armen en benen +2% per klap, borst +4%.");
}
if (process.argv.includes("--spullen")) { spullen(); process.exit(0); }

// ── 1. wat een klap doet tegen elk pantser (zonder toeval) ─────────────────────────────────
p(GEGENEREERD);
p();
p(`# Balansrapport, gebied ${TIER} (${GEBIEDEN[TIER - 1]}), level ${levelVoorGebied(TIER)}`);
p();
p("Hoofdstuk 1 t/m 5 rekenen met het balansmodel (`src/spel/balans.js`), hoofdstuk 6 met de echte motor en de spullen die nu in het spel zitten. Ontwerp en grenzen: [balancing.md](balancing.md).");
p();
p("## 1. Een normale klap op de romp, per wapen en borststuk");
p();
p("Ruwe schade, hoeveel er door elk borststuk komt, en na hoeveel klappen het stuk eraf ligt.");
p();
{
  const L = levelVoorGebied(TIER), km = 1 + 0.008 * (L - 1);
  const rijen = [];
  for (const w of WAPENS) {
    const W = wapenVan(w[0], w[1], TIER), ruw = W.schade * km;
    const cel = (v) => { const st = pantserVan("borst", v, TIER, { dracht: L }); return `${n1(ruw * (1 - tegen(st, W)))} · ${Math.ceil(st.S / (ruw * W.breek))}×`; };
    rijen.push([wnaam(w), n1(ruw), cel("A"), cel("B"), cel("C"), n1(kost({ gewicht: W.gewicht, kostMaal: 1 + 0.01 * (L - 1) }, "normaal"))]);
  }
  tabel(["Wapen", "Ruw", "Leer: door · klappen", "Metaal", "Gewatteerd", "Uithouding per klap"], rijen);
}

// ── 2. elke uitrusting tegen elke uitrusting ─────────────────────────────────────────────────
const L = levelVoorGebied(TIER);
const lo = [];
for (const w of WAPENS) for (const s of "ABC") lo.push({ w, s, f: strijder({ level: L, T: TIER, wapen: w, ...set(s) }) });
const M = lo.map((a) => lo.map((b) => simuleer(a.f, b.f, N, 3)));
const score = (r) => r.winA + r.gelijk / 2;
p("## 2. Iedereen tegen iedereen, zelfde level en tier");
p();
p(`${lo.length} uitrustingen (${WAPENS.length} wapens × 3 pantsersets met schild als het wapen één hand vrij laat), elk paar ${N} keer, beide spelen slim. Winst = gemiddelde winstkans tegen alle anderen.`);
p();
{
  const perW = WAPENS.map((w) => { const ix = lo.map((x, i) => [x, i]).filter(([x]) => x.w === w).map(([, i]) => i); return [w, ix.reduce((t, i) => t + M[i].reduce((u, r) => u + score(r), 0) / lo.length, 0) / ix.length]; });
  const perS = [..."ABC"].map((s) => { const ix = lo.map((x, i) => [x, i]).filter(([x]) => x.s === s).map(([, i]) => i); return [s, ix.reduce((t, i) => t + M[i].reduce((u, r) => u + score(r), 0) / lo.length, 0) / ix.length]; });
  // wapen tegen pantser van de tegenstander
  const tegenS = (w, s) => { let t = 0, c = 0; lo.forEach((a, i) => { if (a.w !== w) return; lo.forEach((b, j) => { if (b.s === s) { t += score(M[i][j]); c++; } }); }); return t / c; };
  tabel(["Wapen", "Winst", "tegen leer", "tegen metaal", "tegen gewatteerd"], perW.map(([w, x]) => [wnaam(w), pc(x), ...[..."ABC"].map((s) => pc(tegenS(w, s)))]));
  tabel(["Pantserset", "Winst"], perS.map(([s, x]) => [SETS[s], pc(x)]));
  for (const [w, x] of perW) eis(x > 0.42 && x < 0.58, `${wnaam(w)} wint gemiddeld ${pc(x)}: moet tussen 42% en 58% liggen`);
  for (const [s, x] of perS) eis(x > 0.44 && x < 0.56, `${SETS[s]} wint gemiddeld ${pc(x)}: moet tussen 44% en 56% liggen`);
  // counters: per wapen het grootste verschil tussen pantsersets
  const sterk = (c, goed, slecht) => tegenS(WAPENS.find((w) => w[0] === c && w[1] === "A"), goed) - tegenS(WAPENS.find((w) => w[0] === c && w[1] === "A"), slecht);
  p(`Counters: zwaard doet het ${pc(sterk("zwaard", "C", "B"))} beter tegen gewatteerd dan tegen metaal, knots ${pc(sterk("knots", "B", "C"))} beter tegen metaal dan tegen gewatteerd.`);
  p();
  eis(sterk("zwaard", "C", "B") >= 0.05, "een zwaard moet duidelijk beter zijn tegen gewatteerd dan tegen metaal");
  eis(sterk("knots", "B", "C") >= 0.05, "een knots moet duidelijk beter zijn tegen metaal dan tegen gewatteerd");
  // uitschieters
  const paren = [];
  lo.forEach((a, i) => lo.forEach((b, j) => { if (i < j) paren.push([a, b, score(M[i][j])]); }));
  paren.sort((x, y) => Math.abs(y[2] - 0.5) - Math.abs(x[2] - 0.5));
  p("Grootste verschillen tussen twee uitrustingen:");
  p();
  tabel(["Uitrusting", "tegen", "Winstkans"], paren.slice(0, 8).map(([a, b, x]) => (x >= 0.5 ? [`${wnaam(a.w)} + ${SETS[a.s]}`, `${wnaam(b.w)} + ${SETS[b.s]}`, pc(x)] : [`${wnaam(b.w)} + ${SETS[b.s]}`, `${wnaam(a.w)} + ${SETS[a.s]}`, pc(1 - x)])));
  eis(SNEL || Math.abs(paren[0][2] - 0.5) < 0.35, "geen enkele uitrusting mag een andere van dezelfde tier vaker dan 85% verslaan");
}

// ── 3. tactieken ─────────────────────────────────────────────────────────────────────────────
p("## 3. Tactiek: steeds hetzelfde of afwisselen");
p();
p("Twee keer hetzelfde zwaard en leer; alleen de tactiek verschilt. Rij tegen kolom = winstkans van de rij.");
p();
{
  const T = Object.keys(TACTIEKEN);
  const mk = (t) => strijder({ level: L, T: TIER, wapen: ["zwaard", "A"], ...set("A"), tactiek: t });
  const R = T.map((a) => T.map((b) => simuleer(mk(a), mk(b), N * 8, 5)));
  tabel(["Tactiek", ...T], T.map((a, i) => [a, ...T.map((b, j) => pc(score(R[i][j])))]));
  const st = T.map((a) => { const r = simuleer(mk(a), mk("slim"), N * 8, 6); return [a, pc(r.trefA), n1(r.raakA), n1(r.rustA), n1(r.beurten)]; });
  tabel(["Tactiek (tegen slim)", "Trefkans", "Treffers", "Keer gerust", "Beurten"], st);
  const i = T.indexOf("slim"), j = T.indexOf("afwisselen");
  for (const t of ["snel", "normaal", "zwaar"]) eis(score(R[j][T.indexOf(t)]) > 0.5, `afwisselen moet het winnen van steeds ${t}`);
  for (const t of T) if (t !== "slim") eis(score(R[i][T.indexOf(t)]) > 0.52, `slim moet het winnen van ${t}`);
}

// ── 4. uithouding ────────────────────────────────────────────────────────────────────────────
p("## 4. Hoeveel uithouding heb je nodig?");
p();
p("Winstkans met meer of minder uithouding dan normaal voor je level, tegen dezelfde uitrusting met normale uithouding. Zwaar = hamer B + metaal (veel gewicht), licht = zwaard C + gewatteerd.");
p();
{
  const maal = [0.6, 0.8, 1, 1.25, 1.5];
  const bouw = { licht: { wapen: ["zwaard", "C"], ...set("C") }, zwaar: { wapen: ["knots", "B"], ...set("B") } };
  const rijen = Object.entries(bouw).map(([k, b]) => {
    const ref = strijder({ level: L, T: TIER, ...b });
    return [k, n1(ref.maxSta), n1(kost(ref, "normaal")), ...maal.map((m) => pc(score(simuleer(strijder({ level: L, T: TIER, ...b, staMaal: m }), ref, N * 8, 7))))];
  });
  tabel(["Bouw", "Uithouding", "Kost normaal", ...maal.map((m) => `×${String(m).replace(".", ",")}`)], rijen);
  p("Gemiddeld verbruik in een gevecht (slim tegen slim), en hoe vaak je moet rusten:");
  p();
  tabel(["Bouw", "Verbruikt", "Keer gerust"], Object.entries(bouw).map(([k, b]) => { const f = strijder({ level: L, T: TIER, ...b }); const r = simuleer(f, f, N * 8, 8); return [k, n1(r.staA), n1(r.rustA)]; }));
}

// ── 5. tier en level ─────────────────────────────────────────────────────────────────────────
p("## 5. Voorsprong door tier en level");
p();
p("Zwaard A + leer tegen hetzelfde, met een tier hoger (beter spul) of 10 levels hoger.");
p();
{
  const rijen = [];
  for (let T = 1; T <= 10; T++) {
    const Lt = levelVoorGebied(T);
    const basis = strijder({ level: Lt, T, wapen: ["zwaard", "A"], ...set("A") });
    const tier = T < 10 ? score(simuleer(strijder({ level: Lt, T: T + 1, wapen: ["zwaard", "A"], ...set("A") }), basis, N * 8, 9)) : null;
    const lvl = score(simuleer(strijder({ level: Lt + 10, T, wapen: ["zwaard", "A"], ...set("A") }), basis, N * 8, 10));
    const r = simuleer(basis, basis, N * 4, 11);
    rijen.push([T, Lt, n1(basis.hp), n1(basis.W.schade * basis.krachtMaal), n1(r.raakA), tier == null ? "–" : pc(tier), pc(lvl)]);
    if (tier != null) eis(tier > 0.58 && tier < 0.8, `gebied ${T}: een tier hoger wint ${pc(tier)}, moet tussen 58% en 80% liggen`);
    eis(lvl > 0.55 && lvl < 0.9, `gebied ${T}: 10 levels hoger wint ${pc(lvl)}, moet tussen 55% en 90% liggen`);
  }
  tabel(["Gebied", "Level", "Leven", "Wapenschade", "Treffers per gevecht", "Tier hoger", "10 levels hoger"], rijen);
}

// ── 6. de spullen die nu in het spel zitten ────────────────────────────────────────────────
p("## 6. Spullen in het spel (echte motor)");
p();
p(`Elk item uit \`data/items.js\` op een strijder met ${PUNTEN} punten in elke stat in een leren basisuitrusting (${Object.values(BASIS).join(", ")}); alleen dat ene slot verschilt. Winstkans tegen ${Object.keys(TEGEN).length} vaste tegenstanders. Regels: duurder mag hooguit ${pc(REGELS.marge)} zwakker zijn dan ${REGELS.prijsVerschil}+ sestertii goedkoper in hetzelfde slot, en niets wint gemiddeld meer dan ${pc(REGELS.max)}.`);
p();
{
  const r = rekenSpel(SNEL ? 100 : 200);
  for (const slot of new Set(r.items.map((i) => i.slot))) {
    p(`### ${slot[0].toUpperCase() + slot.slice(1)}`);
    p();
    tabel(["Item", "Prijs", ...Object.keys(TEGEN), "Gemiddeld"], r.items.filter((i) => i.slot === slot).sort((a, b) => a.prijs - b.prijs).map((i) => [i.naam, i.prijs, ...i.tegen.map(pc), `**${pc(i.gem)}**`]));
  }
  p("### Pantser tegen zwaard of knots");
  p();
  p(`Een strijder met hasta en een volle pantserset tegen een tegenstander zonder pantser met alleen een zwaard (${AANVALLERS.zwaard.join(", ")}) of alleen een knots (${AANVALLERS.knots.join(", ")}). Voordeel = winstkans min die zonder pantser (${pc(r.kaal.zwaard)} tegen zwaard, ${pc(r.kaal.knots)} tegen knots). Eisen: elke set gemiddeld ≥ ${pc(REGELS.telt)} voordeel; metaal ≥ ${pc(REGELS.counter)} meer voordeel tegen zwaarden dan tegen knotsen; gewatteerd tegenover leer samen ≥ ${pc(REGELS.wambuis)} beter tegen knotsen dan tegen zwaarden.`);
  p();
  const sg = (x) => `${x >= 0 ? "+" : "−"}${pc(Math.abs(x))}`;
  tabel(["Set", "Stukken", "tegen zwaard", "tegen knots", "Gemiddeld", "Zwaard − knots"], r.pantser.map((x) => [x.naam, Object.values(x.set).join(", "), sg(x.voor.zwaard), sg(x.voor.knots), `**${sg(x.gem)}**`, sg(x.verschil)]));
  for (const f of r.fouten) eis(false, f);
  for (const k of r.opgelost) p(`ℹ ${k} staat in scripts/balans/bekend.js maar klopt nu: haal hem weg.`);
  if (r.opgelost.length) p();
}

p(fouten ? `✗ ${fouten} controle(s) mislukt` : "OK: de balans klopt binnen de grenzen.");
if (VOL) {
  fs.writeFileSync(new URL("rapport.md", DOCS), uit.join("\n") + "\n");
  uit = []; const log = console.log; console.log = () => {}; spullen(); console.log = log;
  fs.writeFileSync(new URL("spullen.md", DOCS), uit.join("\n") + "\n");
  if (!fouten) zetStempel({ vingerafdruk: await vingerafdruk(), let_op: "Gezet door npm run balans. Niet met de hand aanpassen." });
  console.log(fouten ? "Geen stempel: los eerst de fouten op." : "Rapporten en stempel bijgewerkt (docs/balans/).");
}
process.exit(fouten ? 1 : 0);
