// Opruimen vanuit je tas: aantikken wat weg mag en alles in één keer verkopen of slopen, na nog een keer "Zeker?". Verkopen
// voor dezelfde prijs als in de winkel (spel/inventaris.js), slopen voor schroot voor de smid (spel/slopen.js). Wat je draagt en wat niks waard is, staat er niet bij.
//   maakVerkopen({ save, teken }) → { kies(x), heeft(x), knoppen(lijst, weegt), leeg() }
import { handel } from "../../kern/handel.js";
import { verkoopPrijs, zeldzaamVan, ZELDZAAM } from "../../spel/inventaris.js";
import { schrootVoor } from "../../spel/slopen.js";
import { knop, plakvoet, uitlegregel } from "../../ui/onderdelen.js";
import * as S from "../../kern/geluid.js";

export function maakVerkopen({ save, teken }) {
  const weg = new Set(); let zeker = null;       // "verkoop" of "sloop": die knop wacht op de tweede tik
  const leeg = () => { weg.clear(); zeker = null; };
  const kies = (x) => { zeker = null; if (!weg.delete(x.uid)) weg.add(x.uid); teken(); };
  function doe(soort) {
    if (zeker !== soort) { zeker = soort; return teken(); }
    for (const uid of weg) handel(soort, { uid });
    leeg(); S.speel(soort === "sloop" ? "inslag" : "munten", { vol: 0.5 }); teken();
  }
  function knoppen(lijst, weegt) {
    const mee = save.inventaris.filter((x) => weg.has(x.uid)), som = mee.reduce((t, x) => t + verkoopPrijs(x), 0), schroot = mee.reduce((t, x) => t + schrootVoor(x), 0);
    // alleen gewone spullen: iets zeldzaams kies je altijd zelf
    const slecht = lijst.filter((x) => zeldzaamVan(x) === ZELDZAAM.gewoon && weegt(x) < 0);
    return plakvoet(weg.size ? uitlegregel(`Schroot is voor de smid: de helft van een stap. Je hebt er ${save.schroot}.`) : null,
      weg.size ? null : knop("Kies gewone slechtere", () => { for (const x of slecht) weg.add(x.uid); teken(); }, { uit: !slecht.length, titel: "Alle gewone spullen die slechter zijn dan wat je draagt" }),
      knop(!weg.size ? "Nog niks gekozen" : zeker === "verkoop" ? "Zeker?" : `Verkoop ${weg.size}`, () => doe("verkoop"), { hoofd: !!weg.size, uit: !weg.size, icoon: "munt", sub: weg.size ? `+${som}` : null, titel: `Verkopen voor ${som} sestertii`, toets: "enter" }),
      weg.size ? knop(zeker === "sloop" ? "Zeker?" : `Sloop ${weg.size}`, () => doe("sloop"), { icoon: "hamer", sub: `+${schroot} schroot`, titel: `Slopen: ${schroot} schroot. De smid neemt het aan voor de helft van een stap. Je hebt er nu ${save.schroot}.`, toets: "s" }) : null);
  }
  return { kies, heeft: (x) => weg.has(x.uid), knoppen, leeg };
}
