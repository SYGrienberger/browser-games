// Wat een gevecht oplevert als je wint, in korte woorden (voor de ontmoeting, voordat je kiest).
import { REGELS } from "./gevechten.js";
import { MISSIES } from "./missies.js";
import { missieGedaan } from "./modi/missie.regels.js";
import { golfVan } from "./modi/overleven.regels.js";
import { GOLF_BELONING } from "./modi/golven.js";
import { overvaller } from "./hinderlaag.js";

export function beloningVan(save, gebied, n) {
  const G = REGELS[gebied];
  if (n?.modus === "missie") { const B = MISSIES[n.id].beloning ?? {}; return missieGedaan(save, n.id) ? ["Alleen ervaring"] : [`+${B.goud ?? 0}`, B.item && "een bijzonder wapen", B.kist && "een kist"].filter(Boolean); }
  if (n?.modus === "overleven") return [`golf ${golfVan(save)}: +${GOLF_BELONING * golfVan(save)}`];
  if (n?.modus === "hinderlaag") return [`+${overvaller(save, gebied).beloning}`];
  const T = G.tegen(save, n), eerste = n === "vrij" || n === G.stand(save);
  return [`+${eerste ? T.beloning : Math.round(T.beloning / 2)}`, T.baas && eerste && "een kist"].filter(Boolean);
}
