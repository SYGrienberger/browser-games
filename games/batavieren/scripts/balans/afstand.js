// Hoofdstuk 7: de afstandswapens in alle tien de gebieden, met de echte motor. Per gebied twee gelijke strijders
// (level en spullen van dat gebied, data/items/reeks.js); de een heeft er een afstandswapen bij, de ander niet.
// Het rekenwerk draait op alle kernen (verdeel.js).
import { p, pc, n1, SNEL, tabel, eis } from "./schrijf.js";
import { maakStrijder } from "../../src/spel/regels.js";
import { maakGevecht, doe, opties } from "../../src/spel/strijd.js";
import { kiesActie } from "../../src/spel/ai.js";
import { GEBIEDEN, levelVoorGebied } from "../../src/spel/balans.js";
import { vulAan, vechtwaarden } from "../../src/spel/winkel.js";
import { geef } from "../../src/spel/inventaris.js";
import { VECHTSTATS } from "./stats.js";
import { ITEM } from "../../src/data/items.js";
import { TRAP } from "../../src/data/spullen.js";
import { AFSTAND } from "../../src/data/items/afstand.js";
import { trapVan } from "../../src/data/items/gebied/trappen.js";
import { hangErbij } from "../../src/data/items/proef.js";
import { reeks } from "../../src/data/items/reeks.js";
import { verdeel } from "./verdeel.js";
import { onthoud } from "../geheugen.js";

export const EISEN = {
  min: 0.55, max: 0.68,   // zoveel wint wie er een bij heeft van een verder gelijke strijder zonder
  samen: 0.1,             // zoveel mogen de drie van één gebied hoogstens uit elkaar liggen
  weg: 0.74,              // zoveel wint hoogstens wie alleen wegloopt en schiet: dat mag niet de beste tactiek zijn
};
// de strijders: wapen + pantserset, zodat elke wapensoort en elk pantser meedoet
const KITS = [["speer", "A"], ["zwaard", "B"], ["knots", "C"]];

function waardenMet(T, [wapen, v], afstand) {
  const s = vulAan({}), id = (soort) => `proef-${T}-${soort}-${v.toLowerCase()}`;
  for (const st of VECHTSTATS) s.punten[st] = Math.round(levelVoorGebied(T) / VECHTSTATS.length);
  const kit = { wapen: id(wapen).replace(/.$/, "a"), schild: id("schild"), helm: id("helm"), pantser: id("borst"), armen: id("armen"), benen: id("benen"), ...(afstand ? { afstand } : {}) };
  for (const [slot, it] of Object.entries(kit)) s.aan[slot] = geef(s, it).uid;
  return vechtwaarden(s);
}
// n gevechten van a (met) tegen b (zonder): winst, deel van de schade van ver, schoten en beurten per gevecht
// tactiek (g) → actie van a, of null: laat de AI kiezen
const meet = (a, b, n, seed, tactiek = () => null) => onthoud([speel, tactiek], [a, b, seed], n, () => speel(a, b, n, seed, tactiek));
function speel(a, b, n, seed, tactiek) {
  const r = { winst: 0, ver: 0, dicht: 0, schoten: 0, beurten: 0, n };
  for (let i = 0; i < n; i++) {
    seed = (seed * 16807) % 2147483647;
    const g = maakGevecht({ strijders: [maakStrijder({ id: "a", team: "a", naam: "A", ...a, x: 1 }), maakStrijder({ id: "b", team: "b", naam: "B", ...b, x: 7 })], baan: 9, seed });
    if (i % 2) g.beurt = "b";
    for (let k = 0; !g.klaar && k < 800; k++) {
      if (g.beurt === "a") r.beurten++;
      for (const e of doe(g, (g.beurt === "a" && tactiek(g)) || kiesActie(g, g.beurt))) if (e.type === "aanval" && e.wie === "a") { if (e.schot) { r.schoten++; r.ver += e.schade ?? 0; } else r.dicht += e.schade ?? 0; }
    }
    r.winst += g.klaar === "a" ? 1 : g.klaar ? 0 : 0.5;
  }
  return r;
}
// De speler die er misbruik van maakt: altijd schieten als het kan, en anders achteruit tot het weer kan.
const wegloper = (g) => {
  const o = opties(g, "a");
  if (o.schiet?.mag && !o.schiet.dicht) return "schiet";
  if (g.s.a.munitie > 0) for (const t of ["renterug", "terug"]) if (o[t]?.mag && g.s.a.x > 0) return t;
  return o.schiet?.mag ? "schiet" : null;
};
const som = (rijen) => rijen.reduce((t, r) => { for (const k in r) t[k] = (t[k] ?? 0) + r[k]; return t; }, {});

const MET = AFSTAND.filter((i) => i.wapen), gebiedVan = (it) => TRAP.findIndex((t) => t.id === it.waar[0]) + 1;
// Eén afstandswapen (het zoveelste van MET), met de spullen zoals de smid van dat gebied ze heeft.
export function meetAfstand(i, n) {
  const it = MET[i], T = gebiedVan(it), haalWeg = hangErbij(reeks({ gebied: "woud", T, sterk: trapVan(T).sterk, prijs: 100 }).map((x) => ({ ...x, id: x.id.replace("woud", `proef-${T}`) })));
  try {
    const reken = (n, seed, tactiek) => som(KITS.map((k, j) => meet(waardenMet(T, k, it.id), waardenMet(T, k), n, seed + T * 7 + j, tactiek)));
    const r = reken(n, 11), w = reken(n / 2, 911, wegloper);
    return { T, id: it.id, winst: r.winst / r.n, deel: r.ver / (r.ver + r.dicht), schoten: r.schoten / r.n, beurten: r.beurten / r.n, weg: w.winst / w.n, wegSchoten: w.schoten / w.n };
  } finally { haalWeg(); }
}

export async function afstand() {
  p("## 7. Afstandswapens in elk gebied (echte motor)");
  p();
  p(`Twee gelijke strijders met het level en de spullen van het gebied; de een heeft er een afstandswapen bij, de ander niet. Winst = hoe vaak de schutter wint (50% = je hebt er niets aan). Regels: tussen ${pc(EISEN.min)} en ${pc(EISEN.max)}, en de drie van een gebied hoogstens ${pc(EISEN.samen)} uit elkaar. Laatste kolom: een speler die alleen maar wegloopt en schiet; dat wint hoogstens ${pc(EISEN.weg)}.`);
  p();
  const ruis = SNEL ? 0.03 : 0, meting = await verdeel(MET.length, SNEL ? 100 : 300, "afstand");
  // wat net buiten de grenzen valt, meten we na met veel meer gevechten (zoals in spel.js): toeval is geen fout
  const buiten = meting.flatMap((r, i) => (r.winst < EISEN.min - ruis || r.winst > EISEN.max + ruis || r.weg > EISEN.weg + ruis ? [i] : []));
  (await verdeel(buiten, 1500, "afstand")).forEach((r, k) => { meting[buiten[k]] = r; });
  const rijen = meting.map((r) => ({ ...r, it: ITEM[r.id] }));
  tabel(["Gebied", "Wapen", "Schade", "Schoten", "Winst", "Geschoten per gevecht", "Deel van de schade", "Beurten", "Weglopen en schieten"], rijen.map((r) =>
    [`${r.T} · ${GEBIEDEN[r.T - 1]}`, r.it.naam, r.it.wapen.schade.join("–"), r.it.wapen.munitie, `**${pc(r.winst)}**`, n1(r.schoten), pc(r.deel), n1(r.beurten), `${pc(r.weg)} (${n1(r.wegSchoten)} schoten)`]));
  for (const r of rijen) {
    eis(r.winst >= EISEN.min - ruis && r.winst <= EISEN.max + ruis, `${r.it.naam} (gebied ${r.T}) wint ${pc(r.winst)} (moet tussen ${pc(EISEN.min)} en ${pc(EISEN.max)})`);
    eis(r.weg <= EISEN.weg + ruis, `${r.it.naam} (gebied ${r.T}): alleen weglopen en schieten wint ${pc(r.weg)} (hoogstens ${pc(EISEN.weg)})`);
  }
  for (let T = 1; T <= GEBIEDEN.length; T++) {
    const w = rijen.filter((r) => r.T === T).map((r) => r.winst), d = Math.max(...w) - Math.min(...w);
    eis(d <= EISEN.samen + ruis * 1.5, `gebied ${T}: de afstandswapens liggen ${pc(d)} uit elkaar (hoogstens ${pc(EISEN.samen)})`);
  }
}
