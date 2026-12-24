// De knop "Lees voor": de opnames van een stuk achter elkaar, en het blad scrolt mee. Een regel zonder opname (wat jij
// zei, en veel van de missies) slaat hij over. Nog een keer tikken, terug of een ander blad: hij stopt.
import { hier } from "../../kern/schermen.js";
import { knop } from "../../ui/onderdelen.js";
import * as S from "../../kern/geluid.js";

export function leesVoor(regels, beelden) {
  const actief = hier();
  let bezig = false;
  const b = knop("Lees voor", async () => {
    if (bezig) { bezig = false; S.stil(); return; }
    bezig = true; tekst("Stop");
    let gehoord = false;
    for (const [i, r] of regels.entries()) {
      if (r.jij) continue;
      beelden[i].scrollIntoView({ block: "nearest", behavior: "smooth" });
      gehoord = (await S.zeg(r.tekst)) || gehoord;
      if (!bezig || !actief() || !b.isConnected) return tekst("Lees voor");
    }
    bezig = false; tekst(gehoord ? "Lees voor" : "Geen stem: staat het geluid aan?");
  }, { icoon: "roep", klas: "vol", titel: "Lees dit stuk voor, met de stemmen uit het spel", toets: "enter" });
  const tekst = (t) => { b.querySelector("span").textContent = t; };
  return b;
}
