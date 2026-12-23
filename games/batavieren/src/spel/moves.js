// Moves: wat je geleerd hebt en welke je meeneemt (save.moves = { geleerd: [ids], gekozen: [ids] }).
// Wat je kent, volgt uit je voortgang (BRONNEN in data/moves.js). Die staat in het grootboek, dus de server komt
// vanzelf op hetzelfde uit en een move is niet te vervalsen. Alleen een spreukrol koop je (de handeling leer). Welke je meeneemt, kies je altijd zelf.
import { MOVESETS, BRONNEN, SCHOLEN, MAX_GEKOZEN } from "../data/moves.js";
import { VAARDIGHEDEN } from "./vaardigheden.js";
import { VOORWAARDEN } from "./kenmerken.js";
import { heeftVlag } from "./vlaggen.js";
import { metClan } from "./clan.js";

export { MOVESETS, BRONNEN, SCHOLEN, MAX_GEKOZEN };
export const isMove = (id) => !!VAARDIGHEDEN[id]?.set && !!MOVESETS[VAARDIGHEDEN[id].set]?.moves.includes(id);
export const leeg = () => ({ geleerd: [], gekozen: [] });
export const ALLE_MOVES = Object.values(MOVESETS).flatMap((M) => M.moves);

// Heb je deze move verdiend?
export function verdiend(save, id) {
  const B = BRONNEN[id]; if (!B) return false;
  if (B.rol) return false;                                 // die koop je
  if (B.vrij) return (save.vrij?.[B.gebied]?.w ?? 0) >= B.vrij;
  if (B.raid) return !!save.raids?.[B.raid] || heeftVlag(save, `raid:${B.raid}`);
  if (B.golf) return (save.overleven?.beste ?? 0) >= B.golf;
  return B.missie ? heeftVlag(save, `missie:${B.missie}`) : (save.voortgang?.[B.gebied] ?? 0) > B.n;
}
// Opruimen en bijwerken: alleen bestaande moves, erbij wat je verdiend hebt, gekozen ⊆ geleerd, niet te veel.
export function vulMoves(save) {
  const m = save.moves && typeof save.moves === "object" ? save.moves : leeg();
  const geleerd = [...new Set([...(Array.isArray(m.geleerd) ? m.geleerd : []).filter(isMove), ...ALLE_MOVES.filter((id) => verdiend(save, id))])];
  const gekozen = [...new Set((Array.isArray(m.gekozen) ? m.gekozen : []).filter((id) => geleerd.includes(id)))].slice(0, MAX_GEKOZEN);
  save.moves = { geleerd, gekozen };
  return save;
}
// Een move leren zonder bron (de demo en de tests). Geeft true als hij nieuw is.
export function leer(save, id) {
  vulMoves(save);
  if (!isMove(id) || save.moves.geleerd.includes(id)) return false;
  save.moves.geleerd.push(id);
  return true;
}
// Alles wat een gevecht oplevert, loopt hierdoor: het geld van je clan erbij, en de moves die je ermee verdient
// (moves in het resultaat: [ids]). verwerk past de save aan en geeft terug wat er in beeld moet.
export function metBeloning(save, verwerk) {
  vulMoves(save);
  const kende = save.moves.geleerd, r = metClan(save, verwerk);
  vulMoves(save);
  const nieuw = save.moves.geleerd.filter((id) => !kende.includes(id));
  return nieuw.length && r && typeof r === "object" ? { ...r, moves: nieuw } : r;
}
// Welke move kun je hier nog verdienen? n: zoals in ga("gevecht", gebied, n); golf: de golf waar je nu voor staat.
export function moveBij(save, gebied, n, golf = 0) {
  const w = (save.vrij?.[gebied]?.w ?? 0) + 1;
  const hier = (B) => (n?.modus === "overleven" ? B.golf === golf : B.gebied === gebied && (n?.modus === "missie" ? B.missie === n.id : n?.modus === "raid" ? B.raid === n.id : n === "vrij" ? B.vrij === w : B.n !== undefined && B.n === n));
  return ALLE_MOVES.find((id) => hier(BRONNEN[id]) && !save.moves?.geleerd.includes(id)) ?? null;
}

// De spreukrollen die je in het kamp van dit gebied nog kunt kopen.
export const rollenBij = (save, gebied) => ALLE_MOVES.filter((id) => BRONNEN[id].rol && BRONNEN[id].gebied === gebied && !save.moves.geleerd.includes(id));

export const gekozenMoves = (save) => (save.moves?.gekozen ?? []).filter(isMove);
// Past deze move bij wat je draagt? c: de context van vechtwaarden (spel/winkel.js).
export const past = (id, c) => VOORWAARDEN[VAARDIGHEDEN[id].eis].als(c);
export const eisTekst = (id) => VOORWAARDEN[VAARDIGHEDEN[id].eis].tekst;
// De aanpassingen van elke set waar je een van deze moves uit meeneemt.
export const setAanpassingen = (ids) => [...new Set(ids.map((id) => VAARDIGHEDEN[id].set))].flatMap((s) => MOVESETS[s].aanpassingen);
