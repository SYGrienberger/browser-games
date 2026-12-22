// Hoofdstuk 1 en 2: wat een klap doet tegen elk pantser, en elke uitrusting tegen elke uitrusting.
import { p, GEGENEREERD, TIER, WAPENS, n1, wnaam, tabel, N, pc, SETS, eis, SNEL, score } from "./schrijf.js";
import { GEBIEDEN, levelVoorGebied, wapenVan, pantserVan, tegen, kost, strijder, set, simuleer } from "../../src/spel/balans.js";

// ── 1. wat een klap doet tegen elk pantser (zonder toeval) ─────────────────────────────────
export function klappen() {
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
}

// ── 2. elke uitrusting tegen elke uitrusting ─────────────────────────────────────────────────
export function iedereen() {
  const L = levelVoorGebied(TIER);
  const lo = [];
  for (const w of WAPENS) for (const s of "ABC") lo.push({ w, s, f: strijder({ level: L, T: TIER, wapen: w, ...set(s) }) });
  const M = lo.map((a) => lo.map((b) => simuleer(a.f, b.f, N, 3)));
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
}
