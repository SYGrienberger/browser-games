// Opwaarderen: drie epische stukken inruilen voor een stuk uit een set dat je zelf koos (spel/slopen.js). Een kaart over de
// Verzameling: wat je het minst mist staat al aangevinkt, en je kunt wisselen. Daarna zie je het nieuwe stuk, net als uit een kist.
//   ruilKaart({ scherm, stage, it, bij, juich })
import { menukaart, menuknoppen, knop, vak, vakken, bladzijden, uitlegregel } from "../../ui/onderdelen.js";
import { itemPlaatje } from "../../ui/strijder.js";
import { lvTekst } from "../../ui/stats.js";
import { KISTEN } from "../../data/kisten.js";
import { PLEKKEN } from "../../data/kaart.js";
import { itemVan, zeldzaamVan } from "../../spel/inventaris.js";
import { RUIL, inTeLeveren } from "../../spel/slopen.js";
import { kistVan } from "../../spel/buit.js";
import { save } from "../../kern/opslag.js";
import { handel } from "../../kern/handel.js";
import * as S from "../../kern/geluid.js";
import { openKaart } from "./openen.js";

const PER = 8;
export function ruilKaart({ scherm, stage, it, bij, juich }) {
  const L = menukaart(scherm, "INRUILEN"), plaatje = itemPlaatje(save), lijst = inTeLeveren(save, it), weg = new Set(lijst.slice(0, RUIL).map((x) => x.uid));
  let blad = 0, zeker = false;
  const ruil = () => {
    if (!zeker) { zeker = true; return teken(); }
    L.sluit();
    openKaart({ scherm, stage, bij, juich, D: { naam: it.naam, kleuren: KISTEN[kistVan(it.vondst)].kleuren }, nogEen: () => null, mis: "Dat lukte niet. Je stukken heb je nog.",
      haal: async () => handel("ruil", { basis: it.id, uids: [...weg] }) });
  };
  function teken() {
    const { deel, balk } = bladzijden(lijst, PER, blad, (n) => { blad = n; teken(); }), vol = weg.size === RUIL, kwijt = lijst.filter((x) => weg.has(x.uid) && x.niveau).length;
    L.vul(uitlegregel(`Lever ${RUIL} epische stukken in voor ${it.naam}. Ze moeten uit ${PLEKKEN[it.vondst].naam} komen, of van later op je reis.`),
      vakken(...deel.map((x) => vak({ beeld: plaatje(x, { maat: "vak", snel: 0, yaw: 35 }), kleur: zeldzaamVan(x).kleur, niveau: lvTekst(x), vink: weg.has(x.uid), titel: `${itemVan(x).naam} (${lvTekst(x)})`,
        onclick: () => { zeker = false; if (!weg.delete(x.uid) && weg.size < RUIL) weg.add(x.uid); S.speel("ritsel", { vol: 0.3 }); teken(); } }))),
      balk,
      uitlegregel(weg.size ? `Weg: ${lijst.filter((x) => weg.has(x.uid)).map((x) => itemVan(x).naam).join(", ")}.${kwijt ? " Hun levels van de smid ben je dan ook kwijt." : ""}` : "Nog niks gekozen."),
      menuknoppen(knop(!vol ? `Kies er nog ${RUIL - weg.size}` : zeker ? "Zeker? Ze zijn dan weg" : "Inruilen", ruil, { hoofd: vol, uit: !vol, icoon: "ster", toets: "enter" }), knop("Toch niet", L.sluit, { toets: "b" })));
  }
  teken();
}
