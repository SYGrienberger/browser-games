// Hoofdstuk 11: de sterkste combinaties. Een speler halverwege een gebied zoekt de drie moves die het best samengaan, uit
// alles wat hij dan al kan leren, en vecht daarmee tegen de baas. Zo valt op wat elkaar te veel versterkt: hoofdstuk 10 meet
// moves los en in drietallen die we zelf bedachten, dit hoofdstuk zoekt ze.
//
//   node scripts/balans.js --combis          alleen dit hoofdstuk (met --snel: minder gevechten), schrijft niets
//   node scripts/balans.js --combis 5        alleen gebied 5
//
// Zoeken gaat in rondes, met steeds minder kandidaten en meer gevechten: elke move alleen, alle drietallen uit de beste TOP,
// en van de twee beste drietallen elke plek geruild voor elke move die los al iets doet of die pas werkt als er iets anders
// gebeurd is (mits). Wat overblijft telt pas na ECHT gevechten met andere worpen: wie van honderden pogingen de hoogste
// kiest, kiest anders vooral geluk.
import { p, pc, SNEL, tabel, eis } from "./schrijf.js";
import { REGELS } from "../../src/data/gevechten.js";
import { SETS } from "../../src/data/items/episch.js";
import { VAARDIGHEDEN } from "../../src/spel/vaardigheden.js";
import { ALLE_MOVES, BRONNEN, leer, past } from "../../src/spel/moves.js";
import { geef, LEEG } from "../../src/spel/inventaris.js";
import { draagtNu } from "../../src/spel/winkel.js";
import { halverwege, kansVan } from "../check/hulp/ver.js";
import { KERN, gewoon } from "./sets.js";
import { verdeel } from "./verdeel.js";

export const COMBIEISEN = {
  winkel: 0.85,     // het beste drietal met winkelspul (+3) wint hooguit zo vaak van de baas
  episch: 0.97,     // en met de hele epische set van dat gebied
};
const TOP = 7, ANDERS = 5000;
export const KITS = [
  { naam: "Zwaard en schild", wapen: "zwaard" }, { naam: "Speer en schild", wapen: "speer" }, { naam: "Knots en schild", wapen: "knots" },
  { naam: "Bijl, geen schild of helm, wel een boog", wapen: "bijl", kaal: true }, { naam: "Hele epische set", episch: true },
];
const METINGEN = [5, 10].flatMap((T) => KITS.map((K) => ({ T, ...K })));
const gebiedVan = (T) => Object.values(REGELS).find((G) => G.nr === T);

export function strijder({ T, wapen, kaal, episch }, moves) {
  const G = gebiedVan(T), s = halverwege(T), aan = (slot, id) => { if (id) s.aan[slot] = geef(s, id, { niveau: 3 }).uid; };
  for (const slot of ["mantel", "sieraad"]) aan(slot, gewoon(G.id, slot));
  if (episch) for (const slot of KERN) aan(slot, `${Object.values(SETS).find((S) => S.gebied === G.id).id}-${slot}`);
  else aan("wapen", `${G.id}-${wapen}-a`);
  if (kaal) { s.aan.schild = LEEG.schild; s.aan.helm = LEEG.helm; aan("afstand", `${G.id}-afstand-a`); }
  for (const id of moves) leer(s, id);
  s.moves.gekozen = [...moves];
  return s;
}
// ECHT: hoeveel gevechten de besten krijgen; in de eerste ronde is dat per kandidaat een vijfentwintigste
export function meetCombi(i, ECHT) {
  const ZOEK = ECHT / 25, m = METINGEN[i], G = gebiedVan(m.T), baas = G.verhaal.length - 1, kans = (moves, n, vanaf = 0) => kansVan(strijder(m, moves), G.id, baas, n, vanaf) / 100;
  const c = draagtNu(strijder(m, [])), kan = ALLE_MOVES.filter((id) => REGELS[BRONNEN[id].gebied]?.nr <= m.T && past(id, c));
  // de beste hoeveel van een lijst drietallen, na n gevechten elk
  const beste = (lijst, n, hoeveel, vanaf) => [...new Map(lijst.map((l) => [[...l].sort().join(), l])).values()].map((moves) => ({ moves, w: kans(moves, n, vanaf) })).sort((a, b) => b.w - a.w).slice(0, hoeveel);
  const los = beste(beste(kan.map((id) => [id]), ZOEK, 22).map((x) => x.moves), ZOEK * 3, 22).map((x) => x.moves[0]), top = los.slice(0, TOP);
  const drie = top.flatMap((x, a) => top.slice(a + 1).flatMap((y, b) => top.slice(a + b + 2).map((z) => [x, y, z])));
  const ruil = [...new Set([...los, ...kan.filter((id) => VAARDIGHEDEN[id].recept?.mits)])], eerst = beste(drie, ZOEK * 2, 6);
  const tweede = eerst.slice(0, 2).flatMap(({ moves }) => [0, 1, 2].flatMap((plek) => ruil.filter((id) => !moves.includes(id)).map((id) => moves.with(plek, id))));
  const over = beste([...eerst, ...beste(tweede, ZOEK, 10)].map((x) => x.moves), ZOEK * 5, 3, ANDERS), goed = beste(over.map((x) => x.moves), ECHT, 2, 2 * ANDERS);
  return { zonder: kans([], ECHT, 2 * ANDERS), passen: kan.length, ...goed[0], tweede: goed[1] };
}
export async function combis(alleen) {
  p("## 11. De sterkste combinaties (echte motor)");
  p();
  p(`De computer zoekt per uitrusting de drie moves waarmee een speler halverwege een gebied het vaakst van de baas wint, uit alles wat hij dan al kan leren (spullen op +3). Regels: met winkelspul hooguit ${pc(COMBIEISEN.winkel)}, met de hele epische set hooguit ${pc(COMBIEISEN.episch)}.`);
  p();
  const nrs = METINGEN.flatMap((m, i) => (!alleen || m.T === alleen ? [i] : [])), r = await verdeel(nrs, SNEL ? 200 : 400, "combi"), ruis = SNEL ? 0.03 : 0.015;
  const namen = (l) => l.map((id) => VAARDIGHEDEN[id].naam).join(", "), rijen = nrs.map((i, k) => ({ ...METINGEN[i], ...r[k] }));
  tabel(["Gebied", "Uitrusting", "Zonder moves", "Beste drietal", "Wint", "Daarna"], rijen.map((x) => { const G = gebiedVan(x.T); return [`${x.T} · ${G.id}`, x.naam, pc(x.zonder), namen(x.moves), `**${pc(x.w)}**`, `${namen(x.tweede.moves)} (${pc(x.tweede.w)})`]; }));
  for (const x of rijen) { const max = COMBIEISEN[x.episch ? "episch" : "winkel"]; eis(x.w <= max + ruis, `${namen(x.moves)} (gebied ${x.T}, ${x.naam.toLowerCase()}) wint ${pc(x.w)} van de baas: hooguit ${pc(max)}`); }
}
