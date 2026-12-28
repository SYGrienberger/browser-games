// Je moves bij de training: wat je meeneemt, en de knop naar het scherm waar je kiest (schermen/moves.js).
import { save } from "../../kern/opslag.js";
import { ga } from "../../kern/schermen.js";
import { plekken, past, moveLevel } from "../../spel/moves.js";
import { reizigerNu } from "../../spel/reiziger.js";
import { VAARDIGHEDEN } from "../../spel/vaardigheden.js";
import { draagtNu } from "../../spel/winkel.js";
import { knop, kopje, uitlegregel, chip, chips } from "../../ui/onderdelen.js";

export function moves(gebied) {
  const { geleerd, gekozen } = save.moves, aan = draagtNu(save, save.aan);
  const r = reizigerNu(save, gebied);
  return [
    kopje(`MOVES · ${gekozen.length}/${plekken(save)} MEE`, true),
    gekozen.length ? chips(...gekozen.map((id) => { const goed = past(id, aan); return chip(`${VAARDIGHEDEN[id].naam} ${moveLevel(save, id)}`, goed ? "groen" : "rood", goed ? "Doet mee" : "Past niet bij wat je draagt"); })) : null,
    uitlegregel(geleerd.length ? `Je kent er ${geleerd.length}. Je neemt er hoogstens ${plekken(save)} mee.` : "Bijzondere aanvallen en spreuken, voor als je bezield bent. Ze zijn zeldzaam: je leert ze van een paar mensen onderweg.", "skilluitleg"),
    r ? uitlegregel(`${r.naam} zit in dit kamp, en verkoopt een move: ${VAARDIGHEDEN[r.move].naam}.`, "skilluitleg") : null,
    knop("Kies je moves", () => ga("moves", gebied, null, "kamp"), { icoon: "vuur", klas: "vol", toets: "m" }),
  ];
}
// Ken je een move die nog mee kan, of zit er een reiziger? (de tip in het kamp)
export const moveVrij = () => !!reizigerNu(save, save.tocht.gebied) || save.moves.gekozen.length < Math.min(plekken(save), save.moves.geleerd.length);
