// Gesprekken bij het vuur (VERHAAL.md, hoofdstuk 5). Per gebied stelt elk van je makkers één vraag, en je antwoord doet
// iets met jullie band (data/mening.js). Soms praten er twee met elkaar, en dan kies jij wie gelijk heeft.
//   gesprekken/{romeinen,decimus,germanen}.js   { makker: { gebied: vraagt(…) } } (vorm: gesprekken/vorm.js)
//   gesprekken/onderling.js                     twee makkers samen
// Wat je zei, staat in save.band (spel/makkers.js). Puur: ook voor de server.
import { MAKKERS, romein, germaan } from "./makkers.js";
import { VERTELLER, ZEGT } from "./verhaal/regels.js";
import { ROMEINEN } from "./gesprekken/romeinen.js";
import { DECIMUS } from "./gesprekken/decimus.js";
import { GERMANEN } from "./gesprekken/germanen.js";
import { ONDERLING } from "./gesprekken/onderling.js";

export { ONDERLING };
export const VRAGEN = { ...ROMEINEN, ...DECIMUS, ...GERMANEN };
export const vraagVan = (id, gebied) => VRAGEN[id]?.[gebied] ?? null;
export const antwoordOp = (save, id, gebied) => save.band?.praat[`${gebied}:${id}`] ?? null;
// Waar hij op terugkomt: iets wat je eerder tegen hem zei, of null.
export function terugOp(save, id, gebied) {
  const T = vraagVan(id, gebied)?.terug;
  return T ? T[antwoordOp(save, id, T.van)] ?? null : null;
}
// De twee die in dit gebied met elkaar praten: { id, ...ONDERLING[id] } of null. Eén per gebied, en nooit twee keer dezelfde.
export function samenAan(save, gebied) {
  const al = save.band?.samen ?? {}, id = al[gebied]?.id ?? Object.keys(ONDERLING).find((k) => {
    const bij = [romein(save), "decimus", germaan(save)];
    return ONDERLING[k].wie.every((w) => bij.includes(w)) && !Object.values(al).some((x) => x.id === k);
  });
  return id ? { id, ...ONDERLING[id] } : null;
}

// ---- wie zegt het? Alleen wat helemaal tussen aanhalingstekens staat, zegt hij zelf; de rest is voor de verteller.
export const vuurStem = (id, t) => (/^"[^"]*"$/.test(t) ? MAKKERS[id].stem : VERTELLER);
// "titus: Tekst" → { wie, tekst: '"Tekst"' }; zonder naam is het de verteller (wie: null)
export const leesRegel = (r) => { const z = ZEGT.exec(r); return z && MAKKERS[z[1]] ? { wie: z[1], tekst: `"${z[3]}"` } : { wie: null, tekst: r }; };
export function gesprekRegels() {
  const uit = Object.entries(VRAGEN).flatMap(([id, G]) => Object.values(G).flatMap((V) => [V.vraag, V.opties.a.na, V.opties.b.na, V.terug?.a, V.terug?.b].flat().filter(Boolean).map((tekst) => ({ stem: vuurStem(id, tekst), tekst }))));
  const met = (r) => { const { wie, tekst } = leesRegel(r); return { stem: wie ? MAKKERS[wie].stem : VERTELLER, tekst }; };
  return [...uit, ...Object.values(ONDERLING).flatMap((O) => [...O.regels, O.opties.a.na, O.opties.b.na].flat().map(met))];
}
