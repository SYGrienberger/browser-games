// Wat er in je buidel zit: dranken en runenstenen die je in een gevecht één keer gebruikt (spel/strijd/buidel.js). Puur,
// ook voor de server. Ze zijn met opzet peperduur: bewaar ze voor een baas waar je niet langs komt.
//
//   DRANKEN[soort] = { naam, icoon, kleur, trappen: [I, II, III], wat(kracht) }
//     trappen   hoe sterk elke trap is; wat dat getal betekent, staat in strijd/buidel.js (BROUW)
//   STENEN      spreuken die in een runensteen passen. Je hebt er geen bezieling, uithouding of uitrusting voor nodig
//   BUIDEL[id]  alles bij elkaar: { soort, trap } of { steen }, met naam, kort, icoon, map (kleuren), tekst, maat (prijs)
//   HIER(nr)    wat er in gebied nr te koop is
// De gewone geneesdrank (Geneesdrank I) staat hier niet in: dat is save.tocht.drank, met een eigen knop in het gevecht.
import { VAARDIGHEDEN } from "../spel/vaardigheden.js";

const pct = (x) => `${Math.round(x * 100)}%`;
export const TRAPNAAM = ["I", "II", "III"];
export const TRAPMAAT = [6, 16, 45];            // de prijs per trap, keer de maat (spel/proviand.js: rijksteMaat)
export const STEENMAAT = 14;
export const STEENKRACHT = 1.6;                 // zoveel keer zo hard als dezelfde spreuk als move
export const REGENBEURTEN = 6;

export const DRANKEN = {
  heel: { naam: "Geneesdrank", icoon: "fles", kleur: ["#d8343c", "#8a1e24"], trappen: [0.4, 0.65, 1], wat: (k) => (k === 1 ? "Al je leven terug" : `${pct(k)} van je leven terug`) },
  kracht: { naam: "Berenbloed", icoon: "fles", kleur: ["#ff8a2a", "#b0501c"], trappen: [0.15, 0.25, 0.4], wat: (k) => `Je klappen doen ${pct(k)} meer schade, het hele gevecht` },
  energie: { naam: "Vossenadem", icoon: "fles", kleur: ["#f2c84a", "#b07a1c"], trappen: [3, 5, 8], wat: (k) => `Al je uithouding terug, en elke beurt ${k} erbij` },
  verdediging: { naam: "Eikenbast", icoon: "fles", kleur: ["#9a6a3a", "#6a4426"], trappen: [0.12, 0.2, 0.33], wat: (k) => `Je krijgt ${pct(k)} minder schade van klappen, het hele gevecht` },
  leven: { naam: "Reuzenhart", icoon: "fles", kleur: ["#8a4ad8", "#5a2a9a"], trappen: [0.2, 0.35, 0.55], wat: (k) => `${pct(k)} extra leven, het hele gevecht` },
  regen: { naam: "Bronwater", icoon: "fles", kleur: ["#5fbf5a", "#2f6f36"], trappen: [0.05, 0.08, 0.12], wat: (k) => `Elke beurt ${pct(k)} van je leven terug, ${REGENBEURTEN} beurten lang` },
};
// welke spreuk in een steen past, en vanaf welk gebied je hem vindt
const GLOED = { vuurbal: "#ff6a2a", levenslied: "#5fbf5a", wortelstrik: "#9a6a3a", wintergreep: "#4aa8e8", zielendief: "#8a4ad8", bliksemschicht: "#f2c84a", ravenzwerm: "#2e2a34" };   // de kleur van de rune
export const STENEN = { vuurbal: 1, levenslied: 1, wortelstrik: 2, wintergreep: 3, zielendief: 4, bliksemschicht: 5, ravenzwerm: 6 };

export const BUIDEL = {
  ...Object.fromEntries(Object.entries(DRANKEN).flatMap(([soort, D]) => D.trappen.map((kracht, trap) => [`${soort}${trap + 1}`, {
    soort, trap, kracht, naam: `${D.naam} ${TRAPNAAM[trap]}`, kort: D.naam, icoon: D.icoon, map: { R: D.kleur[0], r: D.kleur[1] }, tekst: `${D.wat(kracht)}.`, maat: TRAPMAAT[trap] }])).filter(([id]) => id !== "heel1")),
  ...Object.fromEntries(Object.entries(STENEN).map(([id, vanaf]) => { const V = VAARDIGHEDEN[id]; return [`steen-${id}`, { steen: id, vanaf, naam: `Runensteen: ${V.naam}`, kort: V.naam, icoon: "rune", map: { V: GLOED[id] }, tekst: V.uitleg, maat: STEENMAAT }]; })),
};
// trap I koop je in de eerste vijf gebieden, trap II vanaf het vierde, trap III vanaf het zevende
const TRAP_HIER = [[1, 5], [4, 10], [7, 10]];
const trapHier = (trap, nr) => nr >= TRAP_HIER[trap][0] && nr <= TRAP_HIER[trap][1];
export const drankenIn = (nr) => Object.keys(BUIDEL).filter((id) => BUIDEL[id].soort && trapHier(BUIDEL[id].trap, nr));
export const stenenIn = (nr) => Object.keys(BUIDEL).filter((id) => BUIDEL[id].steen && BUIDEL[id].vanaf <= nr);
