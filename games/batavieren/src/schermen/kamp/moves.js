// Je moves bij de training (data/moves.js): alleen als je er een kent; tik om hem mee te nemen of thuis te
// laten. opnieuw(): teken het paneel opnieuw.
import { save } from "../../kern/opslag.js";
import { handel, Nee } from "../../kern/handel.js";
import { MOVESETS, MAX_GEKOZEN } from "../../spel/moves.js";
import { VAARDIGHEDEN } from "../../spel/vaardigheden.js";
import { aanpassingTekst } from "../../spel/kenmerken.js";
import { knop, kopje, uitlegregel, raster } from "../../ui/onderdelen.js";
import * as S from "../../kern/geluid.js";

export function moves(opnieuw) {
  const { geleerd = [], gekozen = [] } = save.moves ?? {};
  if (!geleerd.length) return [];
  const wissel = (id) => {
    const nu = gekozen.includes(id) ? gekozen.filter((x) => x !== id) : [...gekozen, id];
    if (nu.length > MAX_GEKOZEN) return S.speel("blok", { vol: 0.5 });
    try { handel("moves", { gekozen: nu }); } catch (e) { if (!(e instanceof Nee)) throw e; }
    opnieuw();
  };
  const sets = [...new Set(geleerd.map((id) => VAARDIGHEDEN[id].set))];
  return [
    kopje(`MOVES · ${gekozen.length}/${MAX_GEKOZEN} MEE`, true),
    ...sets.map((s) => uitlegregel(`${MOVESETS[s].naam}: ${MOVESETS[s].uitleg} ${MOVESETS[s].aanpassingen.map(aanpassingTekst).join(" · ")}.`, "skilluitleg")),
    raster({ smal: true }, ...geleerd.map((id) => {
      const V = VAARDIGHEDEN[id], mee = gekozen.includes(id);
      return knop(V.naam, () => wissel(id), { icoon: V.icoon, aan: mee, sub: `${mee ? "Mee · " : ""}${V.kost} uithouding`, titel: V.uitleg, klas: "move" });
    })),
  ];
}
