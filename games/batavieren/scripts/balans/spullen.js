// De tabel met alle spullen per gebied (docs/balans/spullen.md).
import { p, GEGENEREERD, tabel, n1 } from "./schrijf.js";
import { GEBIEDEN, levelVoorGebied, WAPEN, AFSTAND, wapenVan, pantserVan, schildVan } from "../../src/spel/balans.js";
import { SPULLEN } from "../../src/data/spullen.js";

// ── alle spullen per gebied ──────────────────────────────────────────────────────────────────
export function spullen() {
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
