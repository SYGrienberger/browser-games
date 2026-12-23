// Je moves bij de training: wat je meeneemt, en de knop naar het scherm waar je kiest (schermen/moves.js).
import { save } from "../../kern/opslag.js";
import { ga } from "../../kern/schermen.js";
import { MAX_GEKOZEN, past, rollenBij } from "../../spel/moves.js";
import { VAARDIGHEDEN } from "../../spel/vaardigheden.js";
import { draagtNu } from "../../spel/winkel.js";
import { knop, kopje, uitlegregel, chip, chips } from "../../ui/onderdelen.js";

export function moves(gebied) {
  const { geleerd, gekozen } = save.moves, aan = draagtNu(save, save.aan);
  const rollen = rollenBij(save, gebied).length;
  return [
    kopje(`MOVES · ${gekozen.length}/${MAX_GEKOZEN} MEE`, true),
    gekozen.length ? chips(...gekozen.map((id) => { const goed = past(id, aan); return chip(VAARDIGHEDEN[id].naam, goed ? "groen" : "rood", goed ? "Doet mee" : "Past niet bij wat je draagt"); })) : null,
    uitlegregel(geleerd.length ? `Je kent er ${geleerd.length}. Je neemt er hoogstens ${MAX_GEKOZEN} mee.` : "Bijzondere aanvallen en spreuken, die je onderweg leert.", "skilluitleg"),
    rollen ? uitlegregel(`In dit kamp ${rollen === 1 ? "is nog een spreukrol" : `zijn nog ${rollen} spreukrollen`} te koop.`, "skilluitleg") : null,
    knop("Kies je moves", () => ga("moves", gebied), { icoon: "vuur", klas: "vol", toets: "m" }),
  ];
}
// Ken je een move die nog mee kan? (de tip in het kamp)
export const moveVrij = () => save.moves.gekozen.length < Math.min(MAX_GEKOZEN, save.moves.geleerd.length);
