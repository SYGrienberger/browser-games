// De makker die met je meeloopt (spel/makkers.js: mee) staat in je kamp naast je en zegt er iets van als er iets veranderd is.
// Onderweg praat hij ook af en toe. Wat hij zegt: data/kreten.js.
import { save, bewaar } from "../../kern/opslag.js";
import { figuur, lookTegen, GROND } from "../../kern/podium.js";
import { hulpVan } from "../../data/mening.js";
import { MAKKERS } from "../../data/makkers.js";
import { KRETEN, kampKreet, wegKreet } from "../../data/kreten.js";
import { tekstballon } from "../../ui/onderdelen.js";
import * as S from "../../kern/geluid.js";

export function maatInKamp(stage, K, figs) {
  const x = K.x + (K.pop[0] > K.x ? -58 : 58); let f = null, wie = null, bal = null;
  const bij = () => {
    const id = hulpVan(save)?.id ?? null; if (id === wie) return;
    if (f) { figs.splice(figs.indexOf(f), 1); f.canvas.remove(); f.schaduw.remove(); f = null; }
    wie = id; if (!id) return;
    f = figuur(stage, lookTegen(MAKKERS[id]), x, x > K.x ? -24 : 24, { schaal: 0.94 }); figs.push(f);
  };
  bij();
  return { bij, zeg(gevallen) {
    const soort = kampKreet(save, gevallen); bewaar();
    if (!wie || !soort) return;
    const t = KRETEN[wie].kamp[soort]; bal ??= tekstballon(stage, [x, GROND - 176]); bal.zeg(t); S.zeg(`"${t}"`);
  } };
}
// op reis: r is wat de reis opleverde (bij een hinderlaag of een ontmoeting houdt hij zijn mond)
export function wegpraat(scherm, r) {
  const wie = hulpVan(save)?.id, t = wie && !r.val && !r.weg ? wegKreet(wie, save.tocht.nr) : null; if (!t) return;
  tekstballon(scherm.querySelector(".stage") ?? scherm, [320, 96], { breed: 260 }).zeg(`${MAKKERS[wie].naam}: ${t}`); S.zeg(`"${t}"`);
}
