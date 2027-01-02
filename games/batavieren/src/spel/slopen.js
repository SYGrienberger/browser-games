// Wat je met oude spullen kunt, behalve verkopen. Puur: de server doet het na (spel/handelingen.js).
//   sloop  { uid }              het ding wordt schroot (save.schroot). De smid en de kleermaakster nemen dat aan voor hoogstens
//                               de helft van een stap (betaling in smeden.js). Het is meer waard dan het geld dat je ervoor
//                               zou krijgen, maar je kunt er alleen mee verbeteren.
//   ruil   { basis, uids }      drie epische stukken voor één stuk uit een set dat je zelf kiest. Ze moeten alle drie uit het
//                               gebied van die set komen, of van later: zo ruil je vroege vondsten niet voor het sterkste spul.
import { ITEM } from "../data/items.js";
import { nrVan } from "./achterstand.js";
import { geef, neem, draagt, kanVerkopen, verkoopPrijs, zeldzaamVan, ZELDZAAM } from "./inventaris.js";
import { Nee } from "./nee.js";

const MEER = 1.5;                       // schroot is zoveel keer de verkoopprijs waard (de stappen die erin zitten: één keer)
export const RUIL = 3;                  // zoveel epische stukken kost één setstuk

export function schrootVoor(x) {
  const kaal = verkoopPrijs({ ...x, niveau: 0 });
  return Math.round(kaal * MEER) + verkoopPrijs(x) - kaal;
}
// Kun je dit setstuk krijgen door te ruilen? (elk stuk van een set; losse stukken en legendes niet)
export const teRuilen = (it) => it?.zeldzaam === "episch" && !!it.set;
// Wat je ervoor mag inleveren: epische stukken uit dat gebied of later, die je niet draagt. Wat het minst waard is eerst.
export const inTeLeveren = (save, it) => save.inventaris.filter((x) => zeldzaamVan(x) === ZELDZAAM.episch && !draagt(save, x) && nrVan(ITEM[x.basis]) >= nrVan(it))
  .sort((a, b) => nrVan(ITEM[a.basis]) - nrVan(ITEM[b.basis]) || !!ITEM[a.basis].set - !!ITEM[b.basis].set || verkoopPrijs(a) - verkoopPrijs(b));

const nee = (t) => { throw new Nee(t); };
export const SLOOPHANDELINGEN = {
  sloop(save, { uid }) {
    const x = save.inventaris.find((i) => i.uid === uid); if (!x) nee("Dat heb je niet.");
    if (!kanVerkopen(x)) nee("Daar zit niets in dat de smid kan gebruiken.");
    const erbij = schrootVoor(x);
    neem(save, uid); save.schroot += erbij;
    return { schroot: erbij };
  },
  ruil(save, { basis, uids }) {
    const it = Object.hasOwn(ITEM, basis) ? ITEM[basis] : null;
    if (!teRuilen(it)) nee("Daar kun je niet voor ruilen.");
    if (!Array.isArray(uids) || uids.length !== RUIL || new Set(uids).size !== RUIL) nee(`Kies ${RUIL} epische stukken.`);
    const mag = new Set(inTeLeveren(save, it).map((x) => x.uid));
    if (!uids.every((u) => mag.has(u))) nee("Een van die stukken mag je hier niet voor inruilen.");
    for (const u of uids) neem(save, u);
    return { exemplaar: geef(save, basis, { zeldzaam: it.zeldzaam, mods: structuredClone(it.mods) }) };
  },
};
