// Keuzes in het verhaal die je nooit kreeg (een save van voor de keuzes, of je stopte er middenin):
// in het kamp krijg je ze alsnog, één voor één. Sluit je de kaart, dan komt de vraag de volgende keer terug.
import { save } from "../../kern/opslag.js";
import { handel, Nee } from "../../kern/handel.js";
import { KEUZES } from "../../data/keuzes.js";
import { gemist } from "../../spel/keuzes.js";
import { menukaart, menuknoppen, knop, uitlegregel, kopje } from "../../ui/onderdelen.js";

export function herinner(scherm, gebied, klaar) {
  const [id] = gemist(save, gebied); if (!id) return;
  const { vraag, terug, opties } = KEUZES[id];
  const kies = (optie) => {
    try { handel("kies", { keuze: id, optie }); } catch (e) { if (!(e instanceof Nee)) throw e; return L.sluit(); }
    L.sluit(); klaar(); herinner(scherm, gebied, klaar);
  };
  const L = menukaart(scherm, "WEET JE NOG?", uitlegregel(terug), kopje(vraag),
    menuknoppen(...Object.entries(opties).map(([o, { tekst }], i) => knop(tekst, () => kies(o), { toets: String(i + 1) }))));
}
