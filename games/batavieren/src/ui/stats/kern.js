// Je drie belangrijkste getallen: [icoon, tekst, uitleg]. De rest staat bij Details (ui/strijder.js).
import { WAPENS, bescherming } from "../../spel/regels.js";
import { vechtwaarden, heelAan, nrNu } from "../../spel/winkel.js";

export function kernGetallen(save) {
  const v = vechtwaarden(save, heelAan(save), nrNu(save)), W = v.W ?? WAPENS[v.wapen], b = bescherming(v.stukken), k = v.kracht * 0.5;
  return [["hart", `${v.hp}`, "leven"], ["zwaard", `${Math.round(W.schade[0] + k)}–${Math.round(W.schade[1] + k)}`, "schade"], ["pantser", `${Math.round((b.snij + b.doorboor + b.stomp) / 3)}%`, "pantser"]];
}
