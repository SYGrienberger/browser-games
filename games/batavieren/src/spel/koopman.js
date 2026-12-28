// De kistenkoopman (data/koopman.js): wat een kist kost, hoeveel je er vandaag nog mag, en wat erin zit. Puur; alleen de
// server loot (LOOT in handelingen.js).
//   save.koopman = { dag, tel: { gewoon, duur } }   hoeveel je er op die dag kocht
import { ITEMS } from "../data/items.js";
import { WAREN, PER_DAG } from "../data/koopman.js";
import { KISTEN } from "../data/kisten.js";
import { kies, vondst, epischIn, kistVan } from "./buit.js";
import { MAX_TAS, geef, isLeeg, isBijzonder, heeft } from "./inventaris.js";
import { dagVan } from "./prikbord.js";
import { inKamp } from "./tocht.js";
import { Nee } from "./nee.js";

export const legeKoopman = () => ({ dag: 0, tel: {} });
const past = (W) => (it) => !W.slots || W.slots.includes(it.slot);
// Wat er in kist id van dit gebied kan zitten: ook wat de winkels verkopen, maar dan betoverd.
export const gewoneIn = (id, gebied) => ITEMS.filter((it) => it.waar?.includes(gebied) && it.prijs > 0 && !isLeeg(it.id) && !it.uniek && !isBijzonder(it) && past(WAREN[id])(it));
export const bijzondereIn = (id, gebied) => epischIn(KISTEN[kistVan(gebied)]).filter(past(WAREN[id]));

export function prijsVan(id, gebied) {
  const L = gewoneIn(id, gebied);
  return Math.round((WAREN[id].prijs * L.reduce((t, it) => t + it.prijs, 0)) / L.length / 5) * 5;
}
// Hoeveel je er vandaag nog mag kopen (kisten uit dezelfde pot tellen samen).
export function nogVandaag(save, pot, nu) {
  const K = save.koopman;
  return Math.max(0, PER_DAG[pot] - (K?.dag === dagVan(nu) ? K.tel[pot] ?? 0 : 0));
}
const nee = (t) => { throw new Nee(t); };
export const KOOPMANHANDELING = {
  // { kist }: een kist kopen in het kamp waar je bent; hij gaat meteen open
  gok(save, { kist }, nu, rnd) {
    if (!Object.hasOwn(WAREN, kist)) nee("Die kist verkoopt hij niet.");
    if (!inKamp(save)) nee("De koopman zit in het kamp.");
    const W = WAREN[kist], gebied = save.tocht.gebied, prijs = prijsVan(kist, gebied);
    if (!nogVandaag(save, W.pot, nu)) nee("Die zijn op voor vandaag. Kom morgen terug.");
    if (save.inventaris.length >= MAX_TAS) nee("Je tas is vol. Verkoop eerst iets.");
    if (save.goud < prijs) nee("Te duur.");
    const zeldzaam = kies(Object.keys(W.kans), (z) => W.kans[z], rnd);
    const { basis, mods } = vondst(zeldzaam, gewoneIn(kist, gebied), bijzondereIn(kist, gebied), rnd, (b) => heeft(save, b));
    const dag = dagVan(nu), tel = save.koopman?.dag === dag ? save.koopman.tel : {};
    save.koopman = { dag, tel: { ...tel, [W.pot]: (tel[W.pot] ?? 0) + 1 } };
    save.goud -= prijs;
    return { prijs, exemplaar: geef(save, basis, { zeldzaam, ...(mods.length ? { mods } : {}) }) };
  },
};
