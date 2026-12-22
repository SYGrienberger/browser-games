// Een spreuk op een ding laten leggen (data/betovering.js): de handeling "betover", en wat het scherm erover wil weten.
import { ITEM } from "../data/items.js";
import { MAGIE, spreukIn } from "../data/betovering.js";
import { Nee } from "./nee.js";
import { heeftVlag, zetVlag } from "./vlaggen.js";
import { isLeeg } from "./inventaris.js";

const nee = (tekst) => { throw new Nee(tekst); };
export const past = (spreuk, x) => !isLeeg(x.basis) && spreuk.op.includes(ITEM[x.basis]?.slot);
// de spreuk die je op dit ding kocht (of null)
export const gekocht = (x) => x.mods?.find((m) => m.gekocht) ?? null;
// zit deze spreuk er al van zichzelf op, of kocht je hem al?
export const heeftSpreuk = (spreuk, x) => !!x.mods?.some((m) => m.id === spreuk.id);
export const prijsVan = (save, spreuk) => (spreuk.gratis && !heeftVlag(save, `spreuk:${spreuk.id}`) ? 0 : spreuk.prijs);
export const alsMod = ({ id, kracht }) => ({ id, ...(kracht ? { kracht } : {}), gekocht: true });
// het ding zoals het na de spreuk is (om te laten zien; de handeling doet het echt)
export const metSpreuk = (x, spreuk) => ({ ...x, mods: [...(x.mods ?? []).filter((m) => !m.gekocht), alsMod(spreuk)] });

export const TOVERHANDELINGEN = {
  // { gebied, uid, spreuk }
  betover(save, { gebied, uid, spreuk }) {
    const S = spreukIn(gebied, spreuk); if (!S) nee("Die spreuk kennen ze hier niet.");
    if (!MAGIE[gebied].open(save)) nee("Hier legt nog niemand spreuken.");
    const x = save.inventaris.find((i) => i.uid === uid); if (!x) nee("Dat heb je niet.");
    if (!past(S, x)) nee("Die spreuk past daar niet op.");
    if (heeftSpreuk(S, x)) nee("Die spreuk zit er al op.");
    const prijs = prijsVan(save, S); if (save.goud < prijs) nee("Te duur.");
    save.goud -= prijs; if (S.gratis) zetVlag(save, `spreuk:${S.id}`, 1);
    x.mods = metSpreuk(x, S).mods;
    return { prijs };
  },
};
