// Gebied 2, Noviomagus: wie je tegenkomt in de arena en wat het oplevert (zonder beeld; zie
// noviomagus.js). Ook gebruikt door de server (worker/scheidsrechter.js).
import { STAD } from "../verhaal.js";
import { vrijTegen } from "../vrijspel.js";
import { verhaalVerwerk, vrijVerwerk, publiekBonus } from "./beloning.js";

const koper = (id) => ({ id, stof: "koper" }), brons = (id) => ({ id, stof: "brons" });
const v = (save) => save.voortgang.noviomagus;     // aantal verhaalgevechten gewonnen (STAD.length = kampioen)

export default {
  id: "noviomagus", nr: 2,
  verhaal: STAD, stand: v,
  open: (save) => save.voortgang.woud >= 4,
  klaar: (save) => v(save) >= STAD.length,
  // vrij spel: gladiatoren ongeveer zo sterk als Gerulf Wolfshoofd, de baas van het woud
  vrij: {
    niveau: { hp: 72, sta: 60, kracht: 4, beh: 4, pantser: 1, charisma: 4 }, beloning: 36,
    namen: {
      voor: ["Quintus", "Decimus", "Sextus", "Aulus", "Tiberius", "Felix", "Crixus", "Brennus", "Atticus", "Rufus", "Draco", "Spurius", "Nero", "Cassius"],
      achter: ["de Thraciër", "Leo", "de Murmillo", "uit Lugdunum", "de Snelle", "Zonder Genade", "de Retiarius", "de Stier", "van de Waal", "Gouden Helm"],
    },
    wapens: [brons("gladius"), brons("spatha"), koper("pugio"), koper("hasta"), brons("pilum"), brons("vleugel"), brons("knots"), koper("bijl")],     // zoals in de winkels van dit gebied
    afstand: { kans: 0.35, uit: [{ id: "hoornboog", munitie: 5 }, { ...brons("kruisboog"), munitie: 3 }, { ...brons("plumbata"), munitie: 3 }] },
    spullen: { pantser: [null, null, "leer", brons("malien"), brons("lorica")], helm: [null, null, "kap", koper("brons"), brons("galea"), "wolf"], schild: [null, koper("rond"), brons("rond"), brons("scutum")] },
  },
  prijzen: { bed: 120, drank: 15 },
  vrijOpen: (save) => v(save) >= 1,
  // de arena wordt groter naarmate je verder komt
  baan: (save, n) => (n === "vrij" ? 11 : [9, 11, 11, 13][n] ?? 11),
  tegen(save, n) { return n === "vrij" ? vrijTegen(save, this) : STAD[n]; },
  volgende: (save) => (v(save) < STAD.length ? v(save) : null),
  verwerk(save, n, uit) {
    const bonus = publiekBonus(uit);
    if (n === "vrij") return vrijVerwerk(this, save, uit.gewonnen, bonus);
    return verhaalVerwerk(this, save, n, uit.gewonnen, { bonus });
  },
};
