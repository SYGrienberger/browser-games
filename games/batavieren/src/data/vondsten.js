// Waar je een bijzonder stuk vindt, in woorden, en de bladzijden van de verzameling (schermen/verzameling.js).
import { ITEMS } from "./items.js";
import { EPISCH, SETS } from "./items/episch.js";
import { KISTEN } from "./kisten.js";
import { MISSIES } from "./missies.js";
import { RAIDS } from "./raids.js";
import { PLEKKEN } from "./kaart.js";
import { EINDES } from "./verhaal/eindes.js";
import { TRAP } from "./spullen.js";

// Elk gebied een bladzijde (de set, de losse stukken en het legendarische stuk), en één met de rest van de legendes.
export const BLADEN = [
  ...TRAP.map((G) => ({ gebied: G.id, naam: PLEKKEN[G.id].naam, set: Object.values(SETS).find((S) => S.gebied === G.id).id, items: EPISCH.filter((it) => it.vondst === G.id) })),
  { gebied: null, naam: "Legendes", set: null, items: ITEMS.filter((it) => it.zeldzaam === "legendarisch" && !it.vondst) },
];
export const AANTAL = BLADEN.reduce((n, B) => n + B.items.length, 0);

const kans = (k) => `1 op ${Math.round(1 / k)}`;
export function bronVan(it) {
  const uit = [];
  for (const R of Object.values(RAIDS)) if (KISTEN[R.beloning.kist].vast[0].basis === it.id) return `bij ${R.naam}, in een raid met vrienden`;
  for (const M of Object.values(MISSIES)) if (M.beloning?.item?.basis === it.id) uit.push(`verstopt achter een zijmissie in ${PLEKKEN[M.gebied].naam}`);
  if (Object.values(EINDES).some((E) => E.item.basis === it.id)) return "een van de drie eindes van het verhaal";
  // eerst de kist van het gebied, dan die van de raids
  for (const K of Object.values(KISTEN).sort((a, b) => !!b.gebied - !!a.gebied)) {
    const V = K.vast.find((v) => v.basis === it.id);
    if (V) uit.push(`${K.naam} (${kans(V.kans)})`);
    else if (it.zeldzaam === "episch" && K.streek === it.vondst) uit.push(K.naam);
  }
  return uit.join(" · ");
}
