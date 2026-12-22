// Gebieden die al op de kaart staan (PLEKKEN met later: true) maar nog niet speelbaar zijn. Werk je er een
// uit, haal dan daar "later" weg.
import { PLEKKEN } from "../kaart.js";

export const LATER = Object.keys(PLEKKEN).filter((id) => PLEKKEN[id].later)
  .map((id) => ({ id, later: true, open: () => false, klaar: () => false, slot: "Nog niet ontdekt. Dit gebied komt later." }));
