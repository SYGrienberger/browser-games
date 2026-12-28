// De balansstempel: een vingerafdruk van alle getallen die de balans bepalen. `npm run balans`
// zet hem (docs/balans/stempel.json) als alle controles slagen; scripts/check.js weigert als de
// getallen sindsdien veranderd zijn. Zo gaat geen wijziging aan wapens of pantser live zonder balansrun.
import fs from "node:fs";
import crypto from "node:crypto";

export const STEMPEL = new URL("../../docs/balans/stempel.json", import.meta.url);

// alles wat geen functie is: de data van een module
const data = (mod) => Object.fromEntries(Object.entries(mod).filter(([, v]) => typeof v !== "function"));
// alleen de velden van een item die in een gevecht meetellen (naam en tekst niet)
const VELDEN = ["id", "slot", "prijs", "eis", "bonus", "blok", "aanpassingen", "zwaar", "look", "wapen", "pantser", "mods", "kunst", "niveau"];

export async function vingerafdruk() {
  const [regels, strijd, ai, model, items, spullen, episch, niveau, V, moves, level, X, K] = await Promise.all([
    import("../../src/spel/regels.js"), import("../../src/spel/strijd.js"), import("../../src/spel/ai.js"),
    import("../../src/spel/balans.js"), import("../../src/data/items.js"), import("../../src/data/spullen.js"), import("../../src/data/items/episch.js"), import("../../src/spel/niveau.js"),
    import("../../src/spel/vaardigheden.js"), import("../../src/data/moves.js"), import("../../src/spel/level.js"), import("../../src/spel/extras.js"), import("../../src/spel/mods/kunsten.js"),
  ]);
  // van een move telt ook wat hij doet (de getallen staan in de functie; bij een spreuk in zijn recept)
  const move = (id) => { const { kost, eis, kenmerken, bereik, ai, doe, recept: R, kracht } = V.VAARDIGHEDEN[id]; return [id, kost, eis, kenmerken, ...[bereik, ai, doe].map(String), kracht, ...(R ? [{ ...R, naam: 0, kort: 0, tekst: 0, beeld: 0, leer: 0 }] : [])]; };
  // extra's van de smid en eigen trucs: de getallen staan in de functies
  const doen = (L) => Object.entries(L).map(([id, X]) => [id, ...Object.entries(X).filter(([k]) => !["naam", "icoon"].includes(k)).map(([k, f]) => k + String(f))]);
  const invoer = {
    regels: data(regels), strijd: data(strijd), ai: data(ai), model: data(model), spullen: spullen.SPULLEN, niveau: niveau.PER, stappen: [0, 1, 2, 3, 4].map((n) => niveau.stapPrijs({ prijs: 1000 }, n)), extras: doen(X.EXTRAS), kunsten: doen(K.KUNSTEN), sets: Object.values(episch.SETS).map((S) => [S.id, S.bonus]),
    moves: Object.values(moves.MOVESETS).map((M) => [M.aanpassingen, M.moves.map(move)]),
    stats: Object.entries(level.STATS).map(([id, K]) => [id, K.per(1), K.mijlpalen]),
    items: items.ITEMS.map((i) => Object.fromEntries(VELDEN.filter((k) => k in i).map((k) => [k, i[k]]))),
  };
  return crypto.createHash("sha256").update(JSON.stringify(invoer)).digest("hex").slice(0, 16);
}

export const leesStempel = () => (fs.existsSync(STEMPEL) ? JSON.parse(fs.readFileSync(STEMPEL, "utf8")) : null);
export const zetStempel = (inhoud) => fs.writeFileSync(STEMPEL, JSON.stringify(inhoud, null, 2) + "\n");
