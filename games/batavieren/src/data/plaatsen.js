// De plekken binnen een gebied: het kamp, de uitdagers van het verhaal, en waar je vrij spel, overleven
// en missies vindt. Je reist ertussen op de kaart van het gebied (schermen/gebied.js); wie waar wacht, zie
// je pas als je er bent (schermen/ontmoeting.js). Ook voor de server: hier dus niets met beeld.
//
//   KAARTEN[gebied] = { bg, breed, hoog, paden, uit: { x, y }, plaatsen: { id: plaats } }
//   plaats = { x, y, naam (wat je ziet zolang je er niet was), tekst, vecht (de sleutel van het gevecht:
//              data/gevechten.js), label: "l" (het naambordje links in plaats van rechts) }
//   "kamp" bestaat altijd; "uit" is de weg naar de wereldkaart (geen plek waar je blijft staan).
//   paden: [van, naar, [tussenpunten]]; punten waar het pad splitst heten "k1", "k2" … (KRUISPUNTEN: kruis)
// De kaarten zelf staan in data/plaatsen/. Een nieuwe plek = een regel in plaatsen en een pad ernaartoe; npm run inhoud controleert het.
import { MISSIES } from "./missies.js";
import { RAIDS } from "./raids.js";
import { REGELS } from "./gevechten.js";
import { BEGIN } from "./plaatsen/begin.js";
import { NOORD } from "./plaatsen/noord.js";
import { OVERRIJN } from "./plaatsen/overrijn.js";
import { route as zoekRoute, lengte } from "./paden.js";

export const KAARTEN = {
  ...BEGIN, ...NOORD, ...OVERRIJN,
};

const puntVan = (K, id) => (id === "uit" ? K.uit : K.plaatsen[id] ?? K.kruis[id]);
export const padenIn = (gebied) => {
  const K = KAARTEN[gebied];
  return K.paden.map(([a, b, tussen]) => { const p = puntVan(K, a), q = puntVan(K, b); return { a, b, punten: [[p.x, p.y], ...tussen, [q.x, q.y]] }; });
};
export const routeIn = (gebied, van, naar) => zoekRoute(padenIn(gebied), van, naar);
export const afstandIn = (gebied, van, naar) => lengte(routeIn(gebied, van, naar));

export const plaatsVan = (gebied, id) => (Object.hasOwn(KAARTEN, gebied) && Object.hasOwn(KAARTEN[gebied].plaatsen, id) ? KAARTEN[gebied].plaatsen[id] : null);
const zelfde = (a, b) => a === b || (!!a && !!b && typeof a === "object" && typeof b === "object" && a.modus === b.modus && a.id === b.id);
// Waar je gevecht n van een gebied vindt (null: nergens, zoals de proloog).
export const plaatsBij = (gebied, n) => Object.entries(KAARTEN[gebied]?.plaatsen ?? {}).find(([, P]) => P.vecht !== undefined && zelfde(P.vecht, n))?.[0] ?? null;

// Hoe een plek ervoor staat: null (weet je nog niet van), "kamp", "nu" (het verhaal gaat hier verder),
// "gehad" (die versloeg je al) of "open" (vrij spel, overleven, een missie, een raid).
export function plaatsStand(save, gebied, id) {
  const P = plaatsVan(gebied, id), G = REGELS[gebied]; if (!P || !G) return null;
  if (id === "kamp") return "kamp";
  if (Number.isInteger(P.vecht)) { const s = G.stand(save); return P.vecht === s ? "nu" : P.vecht < s ? "gehad" : null; }
  if (P.vecht?.modus === "missie") return MISSIES[P.vecht.id].open(save) ? "open" : null;
  if (P.vecht?.modus === "raid") return RAIDS[P.vecht.id].open(save) ? "open" : null;
  return G.vrijOpen(save) ? "open" : null;
}
export const plaatsenOpen = (save, gebied) => Object.keys(KAARTEN[gebied]?.plaatsen ?? {}).filter((id) => plaatsStand(save, gebied, id));
