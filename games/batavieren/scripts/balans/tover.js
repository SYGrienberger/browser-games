// Hoofdstuk 12: spreukkunst en toverkleding (data/items/tover.js), met de echte motor. Twee strijders van hetzelfde level met dezelfde twee
// spreuken: de een zet zijn vrije punten in spreukkunst (en draagt toverkleding), de ander in kracht (en draagt gewoon
// pantser). Geen van beide mag de baas zijn: het is een keuze, geen moeten. (Twee spreuken, ook als er vier mee mogen: dan meten we de kracht.)
import { p, pc, SNEL, tabel, eis } from "./schrijf.js";
import { winst } from "./spel.js";
import { vulAan, vechtwaarden } from "../../src/spel/winkel.js";
import { geef } from "../../src/spel/inventaris.js";
import { leer } from "../../src/spel/moves.js";
import { TRAP } from "../../src/data/spullen.js";
import { trapVan } from "../../src/data/items/gebied/trappen.js";
import { verdeel } from "./verdeel.js";

export const TOVEREISEN = { punten: [0.37, 0.62], alles: [0.42, 0.65], kaal: 0.47 };     // kaal: toverkleding zonder spreuken hoort zwakker te zijn
const TIERS = [3, 5, 7, 10], PAREN = [["bliksemschicht", "vuurbal"], ["gifkus", "zonnestraal"], ["levenslied", "ijspegel"]], WAPENS = ["speer", "zwaard", "knots"];
const GEWOON = { pantser: "borst-a", helm: "helm-a" };

export function strijder(T, { spreuk = false, kleed = false, moves = [], wapen = "speer" }) {
  const g = TRAP[T - 1].id, e = trapVan(T).eis, s = vulAan({}), vrij = Math.min(25, 2 * T + e);
  s.ervaring = 1e9;
  s.punten = { aanval: e, verdediging: e, gezondheid: T, behendigheid: T, ...(spreuk ? { spreukkunst: vrij } : { pantserdracht: Math.min(e, vrij), kracht: vrij - Math.min(e, vrij) }) };
  const aan = { wapen: `${g}-${wapen}-a`, schild: `${g}-schild-a`, armen: `${g}-armen-a`, benen: `${g}-benen-a`, ...Object.fromEntries(Object.entries(GEWOON).map(([k, v]) => [k, `${g}-${v}`])), sieraad: "torques", mantel: "mantel", ...(kleed ? { pantser: `${g}-gewaad`, helm: `${g}-kap`, sieraad: `${g}-amulet` } : {}) };
  for (const [slot, id] of Object.entries(aan)) s.aan[slot] = geef(s, id, { niveau: 2 }).uid;
  for (const id of moves) leer(s, id);
  s.moves.gekozen = [...moves];
  return vechtwaarden(s);
}
const SOORTEN = [["Alleen punten", { spreuk: true }, true], ["Punten en toverkleding", { spreuk: true, kleed: true }, true], ["Hetzelfde, maar zonder spreuken", { spreuk: true, kleed: true }, false]];
export function meetTover(i, n) {
  const T = TIERS[i % TIERS.length], [, wat, met] = SOORTEN[Math.floor(i / TIERS.length)]; let w = 0;
  PAREN.forEach((moves, j) => { const mee = met ? moves : [], o = { moves: mee, wapen: WAPENS[j] }; w += winst(strijder(T, { ...o, ...wat }), strijder(T, o), n, 101 + 13 * j); });
  return w / PAREN.length;
}
export async function tover() {
  p("## 12. Spreukkunst en toverkleding (echte motor)");
  p();
  p("Twee strijders van hetzelfde level, met dezelfde twee spreuken. De een zet zijn punten in spreukkunst, de ander in kracht en pantserdracht. Hoe vaak wint de tovenaar? Regels: met spreuken ongeveer gelijk (37 tot 65%), zonder spreuken duidelijk minder.");
  p();
  const r = await verdeel(TIERS.length * SOORTEN.length, SNEL ? 200 : 700, "tover"), rij = (k) => r.slice(k * TIERS.length, (k + 1) * TIERS.length), gem = (l) => l.reduce((a, b) => a + b) / l.length;
  tabel(["De tovenaar", ...TIERS.map((T) => `Gebied ${T}`), "Gemiddeld"], SOORTEN.map(([naam], k) => [naam, ...rij(k).map(pc), `**${pc(gem(rij(k)))}**`]));
  const [punten, alles, kaal] = [0, 1, 2].map(rij), { punten: P, alles: A } = TOVEREISEN;
  punten.forEach((w, i) => eis(w >= P[0] && w <= P[1], `spreukkunst in gebied ${TIERS[i]}: ${pc(w)} (hoort ${pc(P[0])} tot ${pc(P[1])})`));
  alles.forEach((w, i) => eis(w >= A[0] && w <= A[1], `spreukkunst met toverkleding in gebied ${TIERS[i]}: ${pc(w)} (hoort ${pc(A[0])} tot ${pc(A[1])})`));
  eis(gem(kaal) <= TOVEREISEN.kaal, `toverkleding is ook zonder spreuken goed: ${pc(gem(kaal))}`);
}
