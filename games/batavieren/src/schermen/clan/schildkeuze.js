// Een schild kiezen: twee kleuren en een patroon, met het voorbeeld erboven. bij(wapen) bij elke wijziging.
import { vulMet, el } from "../../kern/dom.js";
import { WAPENKLEUREN } from "../../spel/wapenschild.js";
import { PATTERNS } from "../../spel/kleuren.js";
import { kleurenVan } from "../../kern/clan.js";
import { keuzes, stalen, kopje, wapenschild } from "../../ui/onderdelen.js";

export function schildkeuze(wapen, bij) {
  const doos = el("div"), zet = (o) => { Object.assign(wapen, o); teken(); bij(wapen); };
  function teken() {
    vulMet(doos, wapenschild(kleurenVan(wapen), { maat: "groot" }),
      kopje("Kleur"), stalen(WAPENKLEUREN, wapen.kleur, (i) => zet({ kleur: i })),
      kopje("Tweede kleur"), stalen(WAPENKLEUREN, wapen.kleur2, (i) => zet({ kleur2: i })),
      kopje("Patroon"), keuzes(PATTERNS.map((p) => [p, p[0].toUpperCase() + p.slice(1)]), wapen.patroon, (patroon) => zet({ patroon })));
  }
  teken();
  return doos;
}
