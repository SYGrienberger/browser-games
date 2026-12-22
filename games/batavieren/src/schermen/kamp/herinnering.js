// Keuzes in het verhaal die je nooit kreeg (een save van voor de keuzes, of je stopte er middenin):
// in het kamp krijg je ze alsnog, één voor één. Sluit je de kaart, dan komt de vraag de volgende keer terug.
import { save } from "../../kern/opslag.js";
import { handel, Nee } from "../../kern/handel.js";
import { KEUZES } from "../../data/keuzes.js";
import { gemist, metMeter, meter, bijnaam } from "../../spel/keuzes.js";
import { menukaart, menuknoppen, knop, uitlegregel, kopje, volksmeter, volkskant, chip } from "../../ui/onderdelen.js";

export function herinner(scherm, gebied, klaar) {
  const [id] = gemist(save, gebied); if (!id) return;
  const { vraag, terug, opties } = KEUZES[id];
  const kies = (optie) => {
    try { handel("kies", { keuze: id, optie }); } catch (e) { if (!(e instanceof Nee)) throw e; return L.sluit(); }
    L.sluit(); klaar(); herinner(scherm, gebied, klaar);
  };
  const L = menukaart(scherm, "WEET JE NOG?", uitlegregel(terug), kopje(vraag),
    metMeter(id) && volksmeter({ stand: meter(save), naam: bijnaam(save), kansen: Object.values(opties).map((o) => o.schuif) }),
    menuknoppen(...Object.entries(opties).map(([o, { tekst, schuif, goud }], i) => knop(tekst, () => kies(o), { sub: schuif ? volkskant(schuif) : goud ? chip(`+${goud} sestertii`, "goud") : null, toets: String(i + 1) }))));
}
