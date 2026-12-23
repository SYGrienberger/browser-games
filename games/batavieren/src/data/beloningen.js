// Wat een gevecht oplevert als je wint, in korte woorden (voor de ontmoeting, voordat je kiest).
import { REGELS } from "./gevechten.js";
import { MISSIES } from "./missies.js";
import { RAIDS } from "./raids.js";
import { raidZeges } from "./modi/raid.regels.js";
import { missieGedaan } from "./modi/missie.regels.js";
import { makkerRegels } from "./modi/makker.regels.js";
import { golfVan } from "./modi/overleven.regels.js";
import { GOLF_BELONING } from "./modi/golven.js";
import { overvaller } from "./hinderlaag.js";
import { rondeGoud, rondeKist, rondeVan } from "./ronde.js";
import { moveBij } from "../spel/moves.js";
import { VAARDIGHEDEN } from "../spel/vaardigheden.js";

export function beloningVan(save, gebied, n) {
  const move = moveBij(save, gebied, n);
  const extra = rondeGoud(save, gebied, n);
  return [...goudEnZo(save, gebied, n), ...(extra ? [`+${extra} omdat dit ronde ${rondeVan(save) + 1} is`] : []), ...(rondeKist(save, gebied, n) ? ["een kist uit Vetera"] : []), ...(move ? [`leert je de ${VAARDIGHEDEN[move].school ? "spreuk" : "move"} ${VAARDIGHEDEN[move].naam}, als hij hem tegen je gebruikt`] : [])];
}
function goudEnZo(save, gebied, n) {
  const G = REGELS[gebied];
  if (n?.modus === "missie") { const B = MISSIES[n.id].beloning ?? {}; return missieGedaan(save, n.id) ? ["Alleen ervaring"] : [`+${B.goud ?? 0}`, B.item && "een bijzonder wapen", B.kist && "een kist"].filter(Boolean); }
  if (n?.modus === "makker") { const B = makkerRegels(G, n).beloning; return [`+${B.goud}`, B.kist && "een kist", B.aandenken && `aandenken: ${B.aandenken.naam}`].filter(Boolean); }
  if (n?.modus === "raid") { const { goud } = RAIDS[n.id].beloning; return [`+${raidZeges(save, n.id) ? Math.round(goud / 2) : goud}`, "een kist"]; }
  if (n?.modus === "overleven") return [`golf ${golfVan(save)}: +${GOLF_BELONING * golfVan(save)}`];
  if (n?.modus === "hinderlaag") return [`+${overvaller(save, gebied).beloning}`, save.tocht.val?.vete && "een kist"].filter(Boolean);
  const T = G.tegen(save, n), eerste = n === "vrij" || n === G.stand(save);
  return [`+${eerste ? T.beloning : Math.round(T.beloning / 2)}`, T.baas && eerste && "een kist"].filter(Boolean);
}
