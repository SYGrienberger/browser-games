import { el } from "../../../kern/dom.js";
import { draaitafel } from "../../draaitafel.js";

const KLAS = { tegel: "iplaatje", klein: "iplaatje klein", vak: "celbeeld", groot: "detbeeld" };
// Het plaatje van een ding (3D, zonder poppetje). maat: "tegel" (winkel), "klein" (lijst), "vak" (tas) of
// "groot" (het gekozen ding). snel: hoe hard het draait (0: stil).
export function itemplaatje(slot, look, { maat = "tegel", snel = 2.2, yaw = 30 } = {}) {
  const doek = el("canvas", { className: KLAS[maat] });
  draaitafel(doek, slot, look, { snel, yaw });
  return doek;
}
