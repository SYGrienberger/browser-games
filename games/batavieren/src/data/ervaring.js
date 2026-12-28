// Hoeveel ervaring (xp) een gevecht geeft, en daarmee het tempo van het spel. Puur en zonder toeval:
// het spel en de server (worker/scheidsrechter.js, worker/speler.js) rekenen precies hetzelfde.
//
// Elk gebied (nr 1 tot 10) is goed voor ongeveer tien levels: gebied r brengt je tot level 10 · r.
//   - Net aangekomen (level 11 in gebied 2) heb je aan één of twee gewonnen gevechten genoeg.
//   - Elk level daarna kost KROMME keer zoveel gevechten; bij de grens zijn het er PER_GRENS
//     (ongeveer een uur vechten). Verder kan ook, maar dat duurt steeds langer: het volgende gebied
//     geeft veel meer.
//   - Het verhaal alleen geeft ongeveer vijf levels per gebied: elke eerste overwinning is
//     PER_VERHAAL levels waard (spel/level.js).
// docs/progressie.md heeft de tabel; scripts/check.js bewaakt het tempo.
import { REGELS, versteGebied } from "./gevechten.js";
import { RAIDS } from "./raids.js";
import { HINDERLAAG } from "./hinderlaag.js";
import { missieGedaan } from "./modi/missie.regels.js";
import { golfVan } from "./modi/overleven.regels.js";
import { inRonde, rondeVan } from "./ronde.js";
import { clanXp } from "../spel/clan.js";
import { heeftVlag } from "../spel/vlaggen.js";
import { raidVlag } from "./modi/raid.regels.js";
import { levelNu, nodig, stand, xpOp, PER_VERHAAL } from "../spel/level.js";

export const LEVELS_PER_GEBIED = 10;
export const PER_GRENS = 24, KROMME = 1.36, MIN_GEVECHTEN = 1.2;
export const TROOST = 0.4;                 // verloren: hoogstens zoveel van een overwinning, naar hoe ver je kwam

export const grensVan = (nr) => nr * LEVELS_PER_GEBIED;
// Hoeveel gewonnen gewone gevechten in gebied nr je nodig hebt van level L naar L + 1.
export const gevechtenVoor = (L, nr) => Math.max(MIN_GEVECHTEN, PER_GRENS * KROMME ** (L - grensVan(nr)));

// Hoeveel een overwinning waard is, in gewone gevechten (vrij spel = 1). deel: hoeveel van het leven
// van de vijand(en) eraf is.
const missie = (save, id) => (missieGedaan(save, id) ? 1.5 : 2.5);
const golfWaarde = (golf) => Math.min(1.5, 0.75 + 0.08 * golf);              // latere golven zijn zwaarder
const overleven = (save) => golfWaarde(golfVan(save));
const raid = (save, id) => (heeftVlag(save, raidVlag(id)) ? 2 : 3);
const DUEL_WAARDE = 0.75, OORLOG_WAARDE = 2, MAKKER_WAARDE = 2.5;

// Roep dit aan vóór verwerk(): of het de eerste keer is, ziet hij aan de save.
// n: zoals in gevechten.js (een getal, "vrij" of { modus, id }); uit: van uitkomstVan().
export function xpUit(save, gebiedId, n, uit) {
  if (uit.opgegeven || !uit.klaar) return 0;
  const L = levelNu(save), deel = Math.max(0, Math.min(1, uit.deel ?? 0)), duel = n?.modus === "raid" && n.id === "duel", oorlog = n?.modus === "oorlog", golven = n?.modus === "raid" && n.id === "golven";
  // een tweegevecht, samen overleven of een clanoorlog hoort bij het verste gebied waar je bent
  const nr = duel || oorlog || golven ? versteGebied(save).nr : REGELS[n?.modus === "raid" ? RAIDS[n.id].gebied : gebiedId].nr;
  const gewoon = nodig(L) / gevechtenVoor(L, inRonde(save, n) || ((duel || oorlog || golven) && rondeVan(save)) ? REGELS.vetera.nr : nr);
  if (uit.gewonnen && Number.isInteger(n) && n === REGELS[gebiedId].stand(save)) return Math.max(Math.round(gewoon), xpOp(stand(save) + PER_VERHAAL) - (save.ervaring ?? 0));
  const waarde = duel ? DUEL_WAARDE : golven ? golfWaarde(uit.golf ?? 1) : oorlog ? OORLOG_WAARDE : n?.modus === "missie" ? missie(save, n.id) : n?.modus === "makker" ? MAKKER_WAARDE : n?.modus === "overleven" ? overleven(save) : n?.modus === "raid" ? raid(save, n.id) : n?.modus === "hinderlaag" ? (save.tocht.val?.vete ? HINDERLAAG.vete.xp : HINDERLAAG.xp) : 1;
  // geeft de ander snel op in een tweegevecht, dan leer je er ook minder van
  return Math.round(gewoon * waarde * (!uit.gewonnen ? TROOST * deel : duel ? deel : 1) * (duel ? 1 : clanXp(save)));
}
