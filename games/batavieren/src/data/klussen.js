// Het prikbord in je kamp: elke dag drie klussen, en elke week een andere raidbaas met een extra kist.
// Welke het zijn volgt uit de datum, dus iedereen ziet er dezelfde (en niemand kan ze omwisselen); de telling
// houdt de server bij (spel/prikbord.js). Een dag overslaan kost je niets.
//
// Een klus:
//   soort        elke dag één van elke soort: "veel" (vaak winnen), "hoe" (op een bepaalde manier), "waar" (in een gebied)
//   doel         hoe vaak
//   tekst        wat je moet doen ({gebied}: naam van het gebied van een "waar"-klus)
//   icoon        ui/pixel.js
//   telt(uit, n, save)  telt deze overwinning mee? uit: van uitkomstVan() (data/gevechten.js), n: welk gevecht
//   kan(save)    alleen als dit al kan (weggelaten: altijd)
// Een nieuwe klus = een regel hier.
import { MISSIES } from "./missies.js";
import { RAIDS } from "./raids.js";

export const KLUSSEN = {
  winst: { soort: "veel", doel: 4, icoon: "lauwer", tekst: "Win 4 gevechten", telt: () => true },
  vrij: { soort: "veel", doel: 3, icoon: "zwaard", tekst: "Win 3 gevechten in vrij spel", telt: (uit, n) => n === "vrij" },
  golven: { soort: "veel", doel: 3, icoon: "schild", tekst: "Versla 3 golven bij Overleven", telt: (uit, n) => n?.modus === "overleven" || n?.id === "golven" },
  missie: { soort: "veel", doel: 1, icoon: "rol", tekst: "Win een missie. Een oude mag ook", telt: (uit, n) => n?.modus === "missie", kan: (save) => Object.values(MISSIES).some((M) => M.open(save)) },
  heel: { soort: "hoe", doel: 1, icoon: "hart", tekst: "Win en houd driekwart van je leven over", telt: (uit) => uit.hp >= uit.maxHp * 0.75 },
  juich: { soort: "hoe", doel: 1, icoon: "duim", tekst: "Win terwijl het publiek juicht", telt: (uit) => uit.publiek >= 40 },
  vlug: { soort: "hoe", doel: 1, icoon: "ren", tekst: "Win binnen 12 ronden", telt: (uit) => uit.ronde <= 12 },
  droog: { soort: "hoe", doel: 2, icoon: "fles", tekst: "Win 2 keer zonder drankje", telt: (uit, n, save) => !uit.gepakt && (uit.drank == null || uit.drank >= (save.tocht?.drank ?? 0)) },
  plek: { soort: "waar", doel: 2, icoon: "kaart", tekst: "Win 2 gevechten in {gebied}", telt: () => true },
};
export const SOORTEN = ["veel", "hoe", "waar"];
export const PER_KLUS = 1.5;         // een klus is zoveel vrije overwinningen waard, in het gebied waar je bent
export const VOLLE_WEEK = 7;         // elke zoveelste dag waarop je alles afhad: een kist extra. Het hoeft niet achter elkaar
export const WEEKBAZEN = Object.keys(RAIDS);
