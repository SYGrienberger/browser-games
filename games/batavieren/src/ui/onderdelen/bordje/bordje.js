import { klassen } from "../../../kern/dom.js";
import { icoon } from "../../pixel.js";
import { drukknop } from "../knop/knop.js";

// Een houten bordje op het podium. Met { icoon } staat er een pixel-icoon op in plaats van tekst
// (de naam blijft als tooltip en voor schermlezers). Klasse tip: hier valt iets nieuws te doen.
export function bordje(stage, tekst, [x, y], onclick, { icoon: ic, toets = null } = {}) {
  const b = drukknop({ klas: klassen("bord", ic && "bord-icoon"), titel: ic ? tekst : "", naam: tekst, onclick, toets, stijl: { left: `${x}px`, top: `${y}px` } }, ic ? icoon(ic, 2) : tekst);
  stage.append(b); return b;
}
