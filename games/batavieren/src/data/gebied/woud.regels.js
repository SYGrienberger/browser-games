// Gebied 1, het woud: wie je tegenkomt en wat het oplevert (zonder beeld; zie woud.js voor het
// verhaal in beeld). Ook gebruikt door de server (worker/scheidsrechter.js).
import { WOUD, bosman } from "../verhaal.js";
import { lookUitrusting } from "../../spel/winkel.js";
import { metMoves } from "../vijandmoves.js";
import { vrijTegen } from "../vrijspel.js";
import { verhaalVerwerk, vrijVerwerk } from "./beloning.js";

const v = (save) => save.voortgang.woud;
// de proloog is kort: je hebt in dat gevecht minder leven en uithouding dan later
export const PROLOOG_SPELER = { hp: 30, sta: 34 };      // volgende gevecht; WOUD.length = baas verslagen

export default {
  id: "woud", nr: 1,                                 // nr: het hoeveelste gebied (voor de xp: data/ervaring.js)
  verhaal: WOUD, herhaal: 1,                          // de proloog (0) speel je niet opnieuw
  stand: v, begin: 1,                                 // begin: save.voortgang van een nieuwe strijder (weggelaten: 0)
  open: () => true,
  proloog: (save) => save.verhaal !== "klaar",          // zolang hij niet gewonnen is, mag gevecht 0 (de server vraagt het ook)
  klaar: (save) => v(save) >= WOUD.length,
  // vrij spel: vechters uit het woud, ongeveer zo sterk als Ansgar en Lucius
  vrij: {
    niveau: { hp: 54, sta: 55, kracht: 4, beh: 5, pantser: 0, charisma: 2 }, beloning: 12,
    namen: {
      voor: ["Wodo", "Hrok", "Ingomar", "Sigmar", "Brand", "Adalwolf", "Theudo", "Eburwin", "Gunthar", "Arnulf", "Liudger", "Folkwin", "Ratbod", "Odo"],
      achter: ["de Jager", "Berenklauw", "Zwartbaard", "de Houthakker", "IJzerhand", "Eikenhart", "de Wilde", "Ravenoog", "de Smokkelaar", "Bijlbreker"],
    },
    wapens: ["steenspeer", "everspies", "steenmes", "steenknots", "keihamer", "steenbijl"],     // wat er in de winkels van dit gebied te koop is
    spullen: { pantser: [null, { id: "leer", stof: "been" }, { id: "leer", stof: "been" }, "wambuis"], helm: [null, null, { id: "kap", stof: "hout" }, { id: "kap", stof: "hout" }, "wolf"], schild: [null, { id: "rond", stof: "hout" }, { id: "rond", stof: "hout" }] },
  },
  prijzen: { bed: 25, drank: 8 },                     // in het kamp (spel/reizen.js)
  vrijOpen: (save) => v(save) >= 1,
  baan: (save, n) => (n === "vrij" ? 11 : WOUD[n]?.baas ? 11 : 9),       // de baas vecht op een grote open plek
  tegen(save, n) {
    if (n === "vrij") return vrijTegen(save, this);
    return n === 0 ? { ...bosman(save, (aan) => lookUitrusting(save, aan)), naakt: true, vakken: { a: 2, b: 6 }, speler: PROLOOG_SPELER } : metMoves("woud", n, WOUD[n]);
  },
  volgende: (save) => (v(save) < WOUD.length ? v(save) : null),
  // de proloog (n = 0): gewonnen = je kleren terug en het verhaal begint echt
  verwerk(save, n, uit) {
    if (n === "vrij") return vrijVerwerk(this, save, uit.gewonnen);
    if (n === 0) {
      if (!uit.gewonnen) return { buit: 0 };
      const T = this.tegen(save, 0);
      save.goud += T.beloning; save.verhaal = "klaar"; save.voortgang.woud = Math.max(v(save), 1);
      return { buit: T.beloning, eerste: true };
    }
    return verhaalVerwerk(this, save, n, uit.gewonnen, { uit });
  },
};
