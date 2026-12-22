// Het kampvuur: 's avonds praat je met één van je makkers. Per gebied één gesprek (data/kampvuur.js); met wie, kies jij.
import { save, bewaar } from "../../kern/opslag.js";
import { bijVuur, vuurOpen, praatte } from "../../data/kampvuur.js";
import { menukaart, menuknoppen, knop, uitlegregel, kaartje, chip } from "../../ui/onderdelen.js";
import * as S from "../../kern/geluid.js";

// het kaartje in het paneel Rusten (schermen/kamp/rusten.js); null als er geen vuur is
export function vuurkaartje(scherm, gebied, klaar) {
  if (!vuurOpen(save, gebied)) return null;
  const wie = praatte(save, gebied), M = bijVuur(save, gebied).find((m) => m.id === wie);
  return kaartje({ naam: "Het kampvuur", tekst: wie ? `Je praatte hier met ${M?.naam ?? "een makker"}. In het volgende kamp is er weer een avond.` : "Je makkers zitten bij het vuur. Er is tijd voor één gesprek. Met wie?", voet: [
    wie ? chip("gepraat") : null, knop(wie ? "Hoor het nog eens" : "Ga erbij zitten", () => (M ? praat(scherm, M) : kies(scherm, gebied, klaar)), { icoon: "vuur", toets: "3" })] });
}
function kies(scherm, gebied, klaar) {
  const L = menukaart(scherm, "KAMPVUUR", uitlegregel("Naast wie ga je zitten?"), menuknoppen(...bijVuur(save, gebied).map((M, i) => knop(M.naam, () => {
    (save.gezien ??= {})[`vuur:${gebied}`] = M.id; bewaar(); L.sluit(); klaar(); praat(scherm, M);
  }, { toets: String(i + 1) }))));
}
async function praat(scherm, M) {
  let open = true;
  const L = menukaart(scherm, M.naam.toUpperCase(), ...M.regels.map((r) => uitlegregel(r)), menuknoppen(knop("Welterusten", () => L.sluit(), { hoofd: true, toets: "enter" })));
  L.bijSluiten(() => { open = false; S.stil(); });
  for (const r of M.regels) { if (!open) return; await S.zeg(r); }
}
