// Hoofdstuk 10: de moves (data/moves.js), met de echte motor. Twee gelijke strijders met het level en het winkelspul van
// een gebied, gekleed zoals de move het vraagt; de een neemt de move mee, de ander niets. Elke move moet ongeveer
// evenveel schelen (dan is kiezen een kwestie van stijl), en twee samen mogen een gevecht niet beslissen.
import { p, pc, SNEL, tabel, eis } from "./schrijf.js";
import { winst } from "./spel.js";
import { GEBIEDEN, levelVoorGebied } from "../../src/spel/balans.js";
import { vulAan, vechtwaarden } from "../../src/spel/winkel.js";
import { geef, wapenVanItem, LEEG } from "../../src/spel/inventaris.js";
import { VECHTSTATS } from "./stats.js";
import { ITEMS } from "../../src/data/items.js";
import { isTover } from "../../src/data/items/tover.js";
import { TRAP } from "../../src/data/spullen.js";
import { VAARDIGHEDEN } from "../../src/spel/vaardigheden.js";
import { ALLE_MOVES, MOVESETS, eisTekst, leer } from "../../src/spel/moves.js";
import { verdeel } from "./verdeel.js";

export const MOVEEISEN = {
  een: [0.55, 0.72],      // één move, gemiddeld over de gebieden
  spreiding: 0.14,        // zoveel schelen de sterkste en de zwakste move hoogstens
  twee: [0.6, 0.82],      // twee moves samen: ze delen één balk bezieling
};
const TIERS = [1, 5, 10];
// Twee moves die bij één uitrusting passen: verschillende manieren om te vechten.
const TWEETALLEN = [
  { naam: "Lijfwacht (speer, schild)", moves: ["speerdans", "levenslied"], eis: "speer" },
  { naam: "Legionair (zwaard, zwaar pantser)", moves: ["bloedhaal", "schildstoot"], eis: "zwaarGepantserd", wapen: "zwaard" },
  { naam: "Berserker (bijl, geen schild)", moves: ["bijlworp", "berserkergang"], eis: "zonderSchild", wapen: "bijl" },
  { naam: "Reus (knots, zwaar pantser)", moves: ["aardbeving", "stormram"], eis: "zwaarGepantserd", wapen: "knots" },
  { naam: "Ziener (sieraad)", moves: ["vuurbal", "bliksemschicht"], eis: "metSieraad" },
  { naam: "Druïde (mantel, licht)", moves: ["wortelstrik", "ravenzwerm"], eis: "lichtGekleed" },
  { naam: "Jager (boog)", moves: ["pijlenregen", "wortelstrik"], eis: "metAfstand" },
  { naam: "Vuurtovenaar (sieraad)", moves: ["offervuur", "aanwakkeren"], eis: "metSieraad" },
  { naam: "IJsheks (bijl, mantel)", moves: ["ijspegel", "glasijs"], eis: "metSieraad", wapen: "bijl" },
  { naam: "Gifmenger (sieraad, mantel)", moves: ["gifkus", "moerasdamp"], eis: "metSieraad" },
  { naam: "Bergreus (zwaar pantser)", moves: ["lawine", "wadworm"], eis: "zwaarGepantserd", wapen: "knots" },
  { naam: "Schaduw (zwaard, geen schild)", moves: ["nachtmes", "tempelvloek"], eis: "zonderSchild", wapen: "zwaard" },
  { naam: "Runenspeer (speer, licht)", moves: ["runekracht", "wodansspeer"], eis: "speer" },
  { naam: "Stille broeder (licht)", moves: ["handpalm", "vuistenregen"], eis: "lichtGekleed", wapen: "zwaard" },
];
const WAPENEIS = ["speer", "zwaard", "bijl", "knots"];

// Het middelste winkelspul van een gebied dat bij de eis past.
function kitVoor(T, eis, cat = WAPENEIS.includes(eis) ? eis : "speer") {
  const gebied = TRAP[T - 1].id, zwaar = eis === "zwaarGepantserd", kit = {};
  for (const slot of ["wapen", "schild", "helm", "pantser", "armen", "benen", "mantel", "sieraad", "afstand"]) {
    if ((slot === "schild" && eis === "zonderSchild") || (slot === "helm" && eis === "zonderHelm") || (slot === "afstand" && eis !== "metAfstand")) { kit[slot] = LEEG[slot]; continue; }
    const van = (g) => ITEMS.filter((i) => i.slot === slot && !i.buit && !isTover(i) && i.prijs > 0 && i.waar.includes(g)).sort((a, b) => a.prijs - b.prijs);
    // wat dit gebied niet verkoopt, neem je mee uit een ander
    const alle = [gebied, ...TRAP.map((t) => t.id)].map(van), goed = alle.map((l) => l.filter((i) => (slot === "wapen" ? wapenVanItem(i).cat === cat : !!i.zwaar === zwaar)));
    const uit = goed.find((l) => l.length) ?? (zwaar ? alle.find((l) => l.length) : null) ?? [];
    kit[slot] = uit[Math.floor(uit.length / 2)]?.id ?? LEEG[slot];
  }
  return kit;
}
function waardenMet(T, kit, moves = []) {
  const s = vulAan({});
  for (const st of VECHTSTATS) s.punten[st] = Math.round(levelVoorGebied(T) / VECHTSTATS.length);
  for (const [slot, id] of Object.entries(kit)) s.aan[slot] = Object.values(LEEG).includes(id) ? id : geef(s, id).uid;
  for (const id of moves) leer(s, id);
  s.moves.gekozen = [...moves];
  const w = vechtwaarden(s);
  if (moves.some((id) => !w.vaardigheden?.includes(id))) throw new Error(`gebied ${T}: ${moves} past niet bij ${JSON.stringify(kit)}`);
  return w;
}
const METINGEN = [
  // een move van vlakbij: met een kort wapen (met een speer blijft de computer liever op afstand); berserkergang ook:
  // met een speer trapt hij eerst, en dan is de woede op
  ...ALLE_MOVES.map((id) => ({ moves: [id], eis: VAARDIGHEDEN[id].eis, wapen: id === "berserkergang" || VAARDIGHEDEN[id].bereik?.({ schiet: null }) === 1 ? "zwaard" : undefined })), ...TWEETALLEN,
].flatMap((m) => TIERS.map((T) => ({ ...m, T })));
// De spreuken uit een recept zijn al op maat gemaakt (stel.js, met veel meer gevechten): die meten we hier met minder.
export function meetMove(i, n) {
  const m = METINGEN[i], kit = kitVoor(m.T, m.eis, m.wapen);
  return winst(waardenMet(m.T, kit, m.moves), waardenMet(m.T, kit), m.moves.length === 1 && VAARDIGHEDEN[m.moves[0]].recept ? Math.min(n, 600) : n, 91 + i);
}
// Eén move over alle gebieden, met een ander toeval dan het rapport (voor stel.js).
export const meetEen = (id, n) => METINGEN.filter((m) => m.moves.length === 1 && m.moves[0] === id).reduce((t, m, k) => { const kit = kitVoor(m.T, m.eis, m.wapen); return t + winst(waardenMet(m.T, kit, m.moves), waardenMet(m.T, kit), n, 5000 + k) / TIERS.length; }, 0);
export async function moves() {
  p("## 10. Moves (echte motor)");
  p();
  p(`Winstkans van wie de move meeneemt tegen precies dezelfde strijder zonder (50% = de move doet niets). Regels: één move gemiddeld ${MOVEEISEN.een.map(pc).join(" tot ")}, tussen de sterkste en de zwakste hoogstens ${pc(MOVEEISEN.spreiding)}, twee samen ${MOVEEISEN.twee.map(pc).join(" tot ")}.`);
  p();
  const r = await verdeel(METINGEN.length, SNEL ? 500 : 1600, "move"), ruis = SNEL ? 0.02 : 0;
  const rij = (k) => { const w = TIERS.map((_, j) => r[k * TIERS.length + j]); return { w, gem: w.reduce((a, b) => a + b) / w.length }; };
  const kop = [...TIERS.map((T) => `Gebied ${T} (${GEBIEDEN[T - 1]})`), "Gemiddeld"], cellen = (x) => [...x.w.map(pc), `**${pc(x.gem)}**`];
  const een = ALLE_MOVES.map((id, k) => ({ id, ...rij(k) })), twee = TWEETALLEN.map((D, k) => ({ ...D, ...rij(ALLE_MOVES.length + k) }));
  tabel(["Move", "Set", "Vraagt", ...kop], een.map((x) => [VAARDIGHEDEN[x.id].naam, MOVESETS[VAARDIGHEDEN[x.id].set].naam, eisTekst(x.id), ...cellen(x)]));
  tabel(["Twee samen", "Moves", ...kop], twee.map((x) => [x.naam, x.moves.map((id) => VAARDIGHEDEN[id].naam).join(", "), ...cellen(x)]));
  const buiten = (x, [min, max], naam) => eis(x.gem >= min - ruis && x.gem <= max + ruis, `${naam} wint ${pc(x.gem)}: moet tussen ${pc(min)} en ${pc(max)}`);
  for (const x of een) buiten(x, MOVEEISEN.een, VAARDIGHEDEN[x.id].naam);
  for (const x of twee) buiten(x, MOVEEISEN.twee, x.naam);
  const gem = een.map((x) => x.gem), ver = Math.max(...gem) - Math.min(...gem);
  eis(ver <= MOVEEISEN.spreiding + ruis, `de sterkste en de zwakste move schelen ${pc(ver)} (hoogstens ${pc(MOVEEISEN.spreiding)})`);
}
