// Moves: wat je geleerd hebt, welke je meeneemt, en hoe goed je ze kent.
//   save.moves = { geleerd: [ids], gekozen: [ids], gebruikt: { id: keer }, reiziger: { deel, gebied, move } | null }
// Alles staat in het grootboek en verandert alleen door een gevecht (telMoves) of een handeling: kiezen, en kopen van een
// reiziger (spel/reiziger.js). Zo komt de server vanzelf op hetzelfde uit en is een move niet te vervalsen.
//
// Leren kan van een leermeester uit het verhaal (data/moves/leermeesters.js): hij moet de move in dit gevecht tegen je
// gebruiken, en jij moet winnen. Alleen je allereerste move leer je ook als hij hem niet liet zien. Elke move heeft een eigen level: hoe vaker je hem gebruikt, hoe harder hij aankomt en hoe
// minder hij kost.
import { MOVESETS, BRONNEN, SCHOLEN, MAX_GEKOZEN } from "../data/moves.js";
import { LEERMEESTERS } from "../data/moves/leermeesters.js";
import { VAARDIGHEDEN } from "./vaardigheden.js";
import { VOORWAARDEN } from "./kenmerken.js";
import { puntAanpassingen } from "./level.js";

export { MOVESETS, BRONNEN, SCHOLEN, MAX_GEKOZEN };
export const isMove = (id) => !!VAARDIGHEDEN[id]?.set && !!MOVESETS[VAARDIGHEDEN[id].set]?.moves.includes(id);
export const leeg = () => ({ geleerd: [], gekozen: [], gebruikt: {}, reiziger: null });
export const ALLE_MOVES = Object.values(MOVESETS).flatMap((M) => M.moves);

// Het eerste grootboek van iemand die al verder in het verhaal is: de moves van zijn leermeesters.
export const beginMoves = (voortgang = {}) => ({ ...leeg(), geleerd: Object.entries(LEERMEESTERS).flatMap(([g, L]) => Object.entries(L).filter(([n]) => (voortgang?.[g] ?? 0) > +n).map(([, id]) => id)) });
// Hoeveel moves je mee kunt nemen: MAX_GEKOZEN, en meer met spreukkunst (mijlpalen in spel/level.js).
export const plekken = (save) => MAX_GEKOZEN + puntAanpassingen(save).reduce((t, a) => t + (a.stat === "plekken" ? a.plus : 0), 0);
// Opruimen: alleen bestaande moves, gekozen ⊆ geleerd, niet te veel.
export function vulMoves(save) {
  const m = save.moves && typeof save.moves === "object" ? save.moves : leeg();
  const geleerd = [...new Set((Array.isArray(m.geleerd) ? m.geleerd : []).filter(isMove))];
  const gekozen = [...new Set((Array.isArray(m.gekozen) ? m.gekozen : []).filter((id) => geleerd.includes(id)))].slice(0, plekken(save));
  const gebruikt = Object.fromEntries(Object.entries(m.gebruikt ?? {}).filter(([id, n]) => geleerd.includes(id) && Number.isInteger(n) && n > 0));
  save.moves = { geleerd, gekozen, gebruikt, reiziger: m.reiziger ?? null };
  return save;
}
// Een move erbij. Geeft true als hij nieuw is.
export function leer(save, id) {
  vulMoves(save);
  if (!isMove(id) || save.moves.geleerd.includes(id)) return false;
  save.moves.geleerd.push(id);
  return true;
}

// ---- het level van een move
// STAPPEN[i]: zo vaak gebruikt voor level i + 1. Elk level: SCHADE erbij (ook gif en genezen) en KOST eraf.
export const STAPPEN = [0, 3, 7, 12, 18, 25, 33, 42, 53, 65], MAX_MOVE = STAPPEN.length, PER_LEVEL = { schade: 0.03, kost: 0.02 };
export const PER_GEVECHT = 2;                              // zo vaak telt een move in één gevecht: lang rekken helpt niet
export const moveLevel = (save, id) => STAPPEN.findLastIndex((n) => (save.moves?.gebruikt?.[id] ?? 0) >= n) + 1;
// { level, nu, van }: hoe ver je naar het volgende level bent (van: 0 = het hoogste)
export function moveStand(save, id) {
  const level = moveLevel(save, id), n = save.moves?.gebruikt?.[id] ?? 0;
  return { level, nu: n - STAPPEN[level - 1], van: level < MAX_MOVE ? STAPPEN[level] - STAPPEN[level - 1] : 0 };
}
const maalVan = (L) => ({ schade: Math.round((1 + PER_LEVEL.schade * (L - 1)) * 100) / 100, kost: Math.round((1 - PER_LEVEL.kost * (L - 1)) * 100) / 100 });
export const levelTekst = (L) => { const m = maalVan(L); return L < 2 ? "nog gewoon" : `+${Math.round((m.schade - 1) * 100)}% kracht, ${Math.round((1 - m.kost) * 100)}% goedkoper`; };
export const levelAanpassingen = (save, ids) => ids.map((id) => [id, moveLevel(save, id)]).filter(([, L]) => L > 1).map(([id, L]) => ({ kenmerk: id, ...maalVan(L) }));

// ---- na een gevecht (spel/tellers.js). uit: van uitkomstVan(), met deed (jouw acties) en zag (wat de vijand deed).
// Geeft { geleerd: id | null, gemist: id | null, hoger: [{ id, level }] }.
export function telMoves(save, gebied, n, uit) {
  vulMoves(save);
  const hoger = [];
  for (const id of save.moves.gekozen) {
    const keer = Math.min(PER_GEVECHT, uit.deed?.[id] ?? 0); if (!keer) continue;
    const voor = moveLevel(save, id); save.moves.gebruikt[id] = (save.moves.gebruikt[id] ?? 0) + keer;
    if (moveLevel(save, id) > voor) hoger.push({ id, level: moveLevel(save, id) });
  }
  const les = uit.gewonnen ? moveBij(save, gebied, n) : null, zag = !!les && (!save.moves.geleerd.length || !!uit.zag?.includes(les));   // je allereerste move leer je altijd
  if (zag) leer(save, les);
  return { geleerd: zag ? les : null, gemist: les && !zag ? les : null, hoger };
}
// Welke move kun je hier leren? n: zoals in ga("gevecht", gebied, n).
export function moveBij(save, gebied, n) {
  const id = Number.isInteger(n) ? LEERMEESTERS[gebied]?.[n] : null;
  return id && !save.moves?.geleerd.includes(id) ? id : null;
}

export const gekozenMoves = (save) => (save.moves?.gekozen ?? []).filter(isMove);
// Past deze move bij wat je draagt? c: de context van vechtwaarden (spel/winkel.js).
export const past = (id, c) => VOORWAARDEN[VAARDIGHEDEN[id].eis].als(c);
export const eisTekst = (id) => VOORWAARDEN[VAARDIGHEDEN[id].eis].tekst;
// De aanpassingen van elke set waar je een van deze moves uit meeneemt.
export const setAanpassingen = (ids) => [...new Set(ids.map((id) => VAARDIGHEDEN[id].set))].flatMap((s) => MOVESETS[s].aanpassingen);
