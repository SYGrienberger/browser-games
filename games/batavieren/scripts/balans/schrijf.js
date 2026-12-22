// Het rapport schrijven: tekst gaat naar het scherm en wordt bewaard; een eis die niet klopt, telt als fout.
import { WAPEN } from "../../src/spel/balans.js";

const arg = (k) => { const i = process.argv.indexOf(k); return i < 0 ? null : process.argv[i + 1] ?? true; };
export const SNEL = process.argv.includes("--snel");
export const N = SNEL ? 25 : 60;                  // duels per paar
export const TIER = +(arg("--tier") ?? 1);
export const GEGENEREERD = "<!-- Gegenereerd door `npm run balans`. Niet met de hand aanpassen. -->";

let regels = [], fouten = 0, stil = false;
export const p = (s = "") => { regels.push(s); if (!stil) console.log(s); };
export const aantalFouten = () => fouten;
export const eis = (ok, tekst) => { if (!ok) { fouten++; p(`✗ ${tekst}`); } };
// Alles wat tot nu toe geschreven is; daarna begint een nieuw stuk (stil: zonder het te laten zien).
export const neemTekst = (daarna = {}) => { const t = regels.join("\n") + "\n"; regels = []; stil = !!daarna.stil; return t; };

export const pc = (x) => `${Math.round(x * 100)}%`;
export const n1 = (x) => (Math.round(x * 10) / 10).toString().replace(".", ",");
export const tabel = (kop, rijen) => { p(`| ${kop.join(" | ")} |`); p(`|${kop.map(() => "---").join("|")}|`); for (const r of rijen) p(`| ${r.join(" | ")} |`); p(); };

// De uitrustingen die we vergelijken: elk wapen in elke variant, elke pantserset.
export const SETS = { A: "leer (A)", B: "metaal (B)", C: "gewatteerd (C)" };
export const WAPENS = [];
for (const c of ["speer", "zwaard", "knots", "bijl", "afstand"]) for (const v of "ABC") WAPENS.push([c, v]);
export const wnaam = ([c, v]) => (c === "afstand" ? WAPEN.afstand.v[v].naam : `${WAPEN[c].naam.toLowerCase()} ${v}`);
export const score = (r) => r.winA + r.gelijk / 2;
