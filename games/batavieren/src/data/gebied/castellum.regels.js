// Gebied 3, Castellum: wie je tegenkomt in het legerkamp en wat het oplevert (zonder beeld; zie
// castellum.js). Ook gebruikt door de server (worker/scheidsrechter.js).
import { LEGER } from "../verhaal/castellum.js";
import { metMoves } from "../vijandmoves.js";
import { vrijTegen } from "../vrijspel.js";
import { verhaalVerwerk, vrijVerwerk } from "./beloning.js";

const ijzer = (id) => ({ id, stof: "ijzer" });
const v = (save) => save.voortgang.castellum ?? 0;     // aantal verhaalgevechten gewonnen (LEGER.length = de eed afgelegd)

export default {
  id: "castellum", nr: 3,
  verhaal: LEGER, stand: v,
  open: (save) => save.voortgang.noviomagus >= 4,
  klaar: (save) => v(save) >= LEGER.length,
  // vrij spel: soldaten en hulptroepen, ongeveer zo sterk als Ursus de Beer
  vrij: {
    niveau: { hp: 112, sta: 70, kracht: 8, beh: 6, pantser: 1, charisma: 4 }, beloning: 95,
    namen: {
      voor: ["Marcellus", "Longinus", "Petronius", "Sabinus", "Vitalis", "Primus", "Secundus", "Crispinus", "Hagano", "Baudio", "Chariovald", "Viromar", "Cato", "Maturus"],
      achter: ["van de Tweede Cohort", "de Ruiter", "van de Nachtwacht", "uit Hispania", "Eeltvoet", "de Tentenbouwer", "IJzeren Kaak", "de Vaandeldrager", "Dubbele Soldij", "de Pionier"],
    },
    wapens: ["gladius", "spatha", "pugio", "hasta", "pilum", "bijl", "knots"].map(ijzer),     // zoals bij de smid van dit gebied
    spullen: { pantser: [null, ijzer("malien"), ijzer("malien"), ijzer("lorica"), "wambuis"], helm: [null, ijzer("brons"), ijzer("brons"), ijzer("galea")], schild: [null, ijzer("rond"), ijzer("rond"), ijzer("scutum"), ijzer("scutum")] },
  },
  prijzen: { bed: 300, drank: 30 },
  vrijOpen: (save) => v(save) >= 1,
  baan: (save, n) => (n === "vrij" ? 11 : [11, 11, 11, 13][n] ?? 11),
  tegen(save, n) { return n === "vrij" ? vrijTegen(save, this) : metMoves("castellum", n, LEGER[n]); },
  volgende: (save) => (v(save) < LEGER.length ? v(save) : null),
  verwerk(save, n, uit) { return n === "vrij" ? vrijVerwerk(this, save, uit.gewonnen) : verhaalVerwerk(this, save, n, uit.gewonnen, { uit }); },
};
