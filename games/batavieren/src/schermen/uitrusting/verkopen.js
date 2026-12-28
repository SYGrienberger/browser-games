// Verkopen vanuit je tas: aantikken wat weg mag en alles in één keer verkopen, na nog een keer "Zeker?". Voor dezelfde
// prijs als in de winkel (spel/inventaris.js). Wat je draagt en wat niks waard is, staat er niet bij.
//   maakVerkopen({ save, teken }) → { kies(x), heeft(x), knoppen(lijst, weegt), leeg() }
import { handel } from "../../kern/handel.js";
import { verkoopPrijs, zeldzaamVan, ZELDZAAM } from "../../spel/inventaris.js";
import { knop, plakvoet } from "../../ui/onderdelen.js";
import * as S from "../../kern/geluid.js";

export function maakVerkopen({ save, teken }) {
  const weg = new Set(); let zeker = false;
  const leeg = () => { weg.clear(); zeker = false; };
  const kies = (x) => { zeker = false; if (!weg.delete(x.uid)) weg.add(x.uid); teken(); };
  function verkoop() {
    if (!zeker) { zeker = true; return teken(); }
    for (const uid of weg) handel("verkoop", { uid });
    leeg(); S.speel("munten"); teken();
  }
  function knoppen(lijst, weegt) {
    const som = save.inventaris.filter((x) => weg.has(x.uid)).reduce((t, x) => t + verkoopPrijs(x), 0);
    // alleen gewone spullen: iets zeldzaams kies je altijd zelf
    const slecht = lijst.filter((x) => zeldzaamVan(x) === ZELDZAAM.gewoon && weegt(x) < 0);
    return plakvoet(null,
      weg.size ? knop("Kies niks", () => { leeg(); teken(); }) : knop("Kies gewone slechtere", () => { for (const x of slecht) weg.add(x.uid); teken(); }, { uit: !slecht.length, titel: "Alle gewone spullen die slechter zijn dan wat je draagt" }),
      knop(!weg.size ? "Nog niks gekozen" : zeker ? "Zeker?" : `Verkoop ${weg.size}`, verkoop, { hoofd: !!weg.size, uit: !weg.size, icoon: "munt", sub: weg.size ? `+${som}` : null, titel: `Verkopen voor ${som} sestertii`, toets: "enter" }));
  }
  return { kies, heeft: (x) => weg.has(x.uid), knoppen, leeg };
}
