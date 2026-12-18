// Moves: wat je geleerd hebt en welke je meeneemt (save.moves = { geleerd: [ids], gekozen: [ids] }).
// Hoort bij het grootboek: alleen de server mag je een move leren (spel/grootboek.js).
import { MOVESETS, MAX_GEKOZEN } from "../data/moves.js";
import { VAARDIGHEDEN } from "./vaardigheden.js";

export { MOVESETS, MAX_GEKOZEN };
export const isMove = (id) => !!VAARDIGHEDEN[id]?.set && !!MOVESETS[VAARDIGHEDEN[id].set]?.moves.includes(id);
export const leeg = () => ({ geleerd: [], gekozen: [] });

// Opruimen: alleen bestaande moves, gekozen ⊆ geleerd, niet te veel.
export function vulMoves(save) {
  const m = save.moves && typeof save.moves === "object" ? save.moves : leeg();
  const geleerd = [...new Set((Array.isArray(m.geleerd) ? m.geleerd : []).filter(isMove))];
  const gekozen = [...new Set((Array.isArray(m.gekozen) ? m.gekozen : []).filter((id) => geleerd.includes(id)))].slice(0, MAX_GEKOZEN);
  save.moves = { geleerd, gekozen };
  return save;
}
// Een move leren (een beloning); zolang er plek is, neem je hem meteen mee. Geeft true als hij nieuw is.
export function leer(save, id) {
  vulMoves(save);
  if (!isMove(id) || save.moves.geleerd.includes(id)) return false;
  save.moves.geleerd.push(id);
  if (save.moves.gekozen.length < MAX_GEKOZEN) save.moves.gekozen.push(id);
  return true;
}
export const gekozenMoves = (save) => (save.moves?.gekozen ?? []).filter(isMove);
// De aanpassingen van elke set waar je een move uit meeneemt.
export const setAanpassingen = (save) => [...new Set(gekozenMoves(save).map((id) => VAARDIGHEDEN[id].set))].flatMap((s) => MOVESETS[s]?.aanpassingen ?? []);
