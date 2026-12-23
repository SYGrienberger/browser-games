// Je prestaties en je titel (de lijst: data/prestaties.js). GROOTBOEK: de server houdt ze bij.
//   save.prestaties = { gehad: [ids], titel: id | null, tel: { gaaf: 2, … } }
import { PRESTATIES, TELLERS } from "../data/prestaties.js";
import { versteGebied, REGELS } from "../data/gevechten.js";
import { rondeVan } from "../data/ronde.js";
import { blijvend } from "./tocht.js";
import { bijnaam } from "./keuzes.js";
import { Nee } from "./nee.js";

export const legePrestaties = () => ({ gehad: [], titel: null, tel: {} });
// Na een gevecht (spel/tellers.js). Alleen gevechten die je pijn kunnen doen, dus niet de proloog of een oefening.
export function telPrestaties(save, gebied, n, uit) {
  if (!blijvend(gebied, n)) return;
  const { tel } = save.prestaties;
  for (const [k, f] of Object.entries(TELLERS)) if (f(uit, save, n)) tel[k] = (tel[k] ?? 0) + 1;
}
const kan = (save, id) => PRESTATIES[id].stand(save) >= PRESTATIES[id].doel;
export const gehad = (save, id) => save.prestaties.gehad.includes(id);
// Alles op een rij: { id, titel, tekst, stand, doel, kan, gehad }; wat je kunt ophalen eerst, dan wat het dichtstbij is.
export const prestatieLijst = (save) => Object.entries(PRESTATIES).map(([id, P]) => ({ id, ...P, stand: Math.min(P.doel, P.stand(save)), kan: kan(save, id) && !gehad(save, id), gehad: gehad(save, id) }))
  .sort((a, b) => b.kan - a.kan || a.gehad - b.gehad || b.stand / b.doel - a.stand / a.doel);
export const opTeHalen = (save) => Object.keys(PRESTATIES).filter((id) => kan(save, id) && !gehad(save, id)).length;
export const loonVan = (save) => (rondeVan(save) ? REGELS.vetera : versteGebied(save)).vrij.beloning * 2;
// Hoe je heet: de titel die je koos, en anders wat je keuzes van je maakten.
export const titelVan = (save) => PRESTATIES[save.prestaties?.titel]?.titel ?? bijnaam(save);

export const PRESTATIEHANDELINGEN = {
  prestatie(save, { id }) {
    if (!Object.hasOwn(PRESTATIES, id)) throw new Nee("Die prestatie bestaat niet.");
    if (gehad(save, id)) throw new Nee("Die heb je al.");
    if (!kan(save, id)) throw new Nee("Zover ben je nog niet.");
    const goud = loonVan(save);
    save.prestaties.gehad = [...save.prestaties.gehad, id]; save.goud += goud;
    return { goud };
  },
  titel(save, { id = null }) {
    if (id !== null && !save.prestaties.gehad.includes(id)) throw new Nee("Die titel heb je niet.");
    save.prestaties.titel = id;
    return {};
  },
};
