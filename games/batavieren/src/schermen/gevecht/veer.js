// Squash & stretch: een figuur is niet van hout. Voor een klap zakt hij in elkaar (anticipatie), in de zwaai rekt hij uit, en
// als hij geraakt wordt of neerkomt veert hij. f.rek is hoe hoog hij nu is (1 = gewoon); wat hij aan hoogte verliest, wordt
// hij breder (kern/ruimte/figuren.js). Alleen beeld. Uit met de instelling "mooi", en bij minder beweging.
import { klok, tempo } from "../../kern/dom.js";
import { instelling } from "../../kern/instellingen.js";
import { stilBeeld } from "../../ui/telop.js";

const STIJF = 340, DEMP = 17, KLEINST = 0.86, GROOTST = 1.12;

export function maakVeer(B) {
  const rustig = stilBeeld();
  B.veer = {
    // naar deze hoogte veren, tot je iets anders zegt (klap.js)
    naar(f, hoogte) { f.rekdoel = hoogte; },
    frame(nu, dt) {
      const uit = rustig || !instelling("mooi"), d = dt * tempo() * (klok(nu) < 0.1 ? 0.05 : 1);
      for (const f of B.figs) {
        if (uit) { f.rek = 1; continue; }
        const v = (f.veer ??= { snel: 0, hoog: 0, flits: 0 }); f.rek ??= 1;
        if (v.hoog < 0.03 && f.dy >= 0.03) v.snel += 1.1;           // hij springt: lang
        if (v.hoog > 0.07 && f.dy < 0.03) v.snel -= 2.2;            // hij komt neer: plat
        if (f.flits > 0.9 && v.flits <= 0.9) v.snel -= 2;           // geraakt
        v.hoog = f.dy; v.flits = f.flits;
        const doel = f.val > 0.1 ? 1 : (f.rekdoel ?? 1);
        for (let i = 0; i < 4; i++) { v.snel += ((doel - f.rek) * STIJF - v.snel * DEMP) * (d / 4); f.rek += v.snel * (d / 4); }
        f.rek = Math.max(KLEINST, Math.min(GROOTST, f.rek));
      }
    },
  };
}
