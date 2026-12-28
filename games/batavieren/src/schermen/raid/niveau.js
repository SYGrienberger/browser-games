// Samen op één niveau (spel/gelijk.js), in woorden: in de lobby, op de kaart en in het kamp.
import { kaartje } from "../../ui/onderdelen.js";

export const GELIJK = "Iedereen vecht op het level van de sterkste, dus verschil in level maakt niet uit.";
export const metLevel = (s, tekst) => (s.lv ? `level ${s.lv} · ${tekst}` : tekst);
// Zijn de levels in deze lobby verschillend? Dan een kaartje dat zegt op welk level jullie vechten, anders null.
export function samenOp(spelers) {
  const lvs = spelers.map((s) => s.lv).filter(Boolean), L = Math.max(...lvs);
  if (lvs.length < 2 || lvs.every((x) => x === L)) return null;
  return kaartje({ naam: `Jullie vechten allemaal op level ${L}`, tekst: "Wie lager zit, krijgt er voor dit gevecht punten bij, en zijn spullen tellen als spullen van de sterkste. Goede en verbeterde spullen blijven beter." });
}
