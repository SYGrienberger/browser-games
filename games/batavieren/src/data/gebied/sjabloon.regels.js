// De regels van een verhaalgebied (vanaf gebied 4), uit de gegevens die per gebied verschillen. Zonder beeld: ook
// voor de server. Het beeld erbij: sjabloon.js.
//
//   id, nr        zoals op de kaart (data/kaart.js)
//   na            [gebied, n]: open als je daar n verhaalgevechten won
//   lijst         de tegenstanders (data/verhaal/<id>.js), de baas als laatste. Op een plek mag ook staan
//                 { wie(save) → sleutel, of: { sleutel: tegenstander } }: wie het is, hangt af van je keuzes.
//                 pas(save, T) op een tegenstander past hem aan (sterker, zwakker, een andere intro)
//   mee           { n: (save) => [bondgenoten] }
//   erbij         { n: (save) => [vijanden die aan zijn kant vechten] }
//   banen, vrij, prijzen, vrijOpen: zie data/gebieden.js
import { vrijTegen } from "../vrijspel.js";
import { verhaalVerwerk, vrijVerwerk } from "./beloning.js";
import { niveau } from "./niveau.js";
import { metMoves } from "../vijandmoves.js";
import { TRAP } from "../spullen.js";

export const kiesTegen = (T, save) => { const t = T.of ? T.of[T.wie(save)] : T; return t.pas ? { ...t, ...t.pas(save, t) } : t; };
// iedereen die ergens in de lijst staat
export const alleTegen = (lijst) => lijst.flatMap((T) => (T?.of ? Object.values(T.of) : T ? [T] : []));

export function maakRegels({ id, nr, na, lijst, mee = {}, erbij = {}, banen = [], vrij, prijzen }) {
  const v = (save) => save.voortgang[id] ?? 0, N = niveau(nr), stof = TRAP[nr - 1].stof;
  const van = (l) => l.map((x) => (typeof x === "string" ? { id: x, stof } : x));
  return {
    id, nr, verhaal: lijst, stand: v,
    open: (save) => (save.voortgang[na[0]] ?? 0) >= na[1],
    klaar: (save) => v(save) >= lijst.length,
    vrij: {
      niveau: { hp: Math.round(N.hp * 1.15), sta: N.sta, kracht: N.kracht, beh: N.beh, pantser: N.pantser, charisma: 4 }, beloning: Math.round((N.beloning * 0.62) / 5) * 5,
      namen: vrij.namen, wapens: van(vrij.wapens ?? ["gladius", "spatha", "pugio", "hasta", "bijl", "knots", "framea"]),
      spullen: { pantser: van(vrij.pantser ?? [null, "leer", "malien", "schubben", "wambuis"]), helm: van(vrij.helm ?? [null, "kap", "brons", "galea"]), schild: van(vrij.schild ?? [null, "rond", "rond", "scutum"]) },
    },
    prijzen, vrijOpen: (save) => v(save) >= 1,
    baan: (save, n) => (n === "vrij" ? 11 : banen[n] ?? 11),
    tegen(save, n) { return n === "vrij" ? vrijTegen(save, this) : metMoves(id, n, kiesTegen(lijst[n], save)); },
    ploeg(save, n) { const [B, Z] = [mee, erbij].map((x) => (Number.isInteger(n) ? x[n]?.(save) ?? [] : [])); return B.length || Z.length ? { vijanden: [this.tegen(save, n), ...Z], bondgenoten: B } : null; },
    volgende: (save) => (v(save) < lijst.length ? v(save) : null),
    verwerk(save, n, uit) { return n === "vrij" ? vrijVerwerk(this, save, uit.gewonnen) : verhaalVerwerk(this, save, n, uit.gewonnen, { uit }); },
  };
}
