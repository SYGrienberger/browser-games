// De afdeling "Verbeteren" van een winkel: de smid maakt je wapens, schilden en pantser sterker, de kleermaakster je
// kleren en sieraden (spel/smeden.js). Links je spullen, wat je draagt eerst; eronder wat de volgende stap verandert.
//   maakSmederij({ save, soort, plaatje, doe, teken, klaar }) → { vul(P), kies(x), blader(d) }
//     doe(handeling, args) → gelukt?    klaar(): na een geslaagde stap (geluid, stem)
import { ITEM } from "../../spel/winkel.js";
import { MAX_NIVEAU } from "../../spel/niveau.js";
import { winkelVoor, teVerbeteren, prijsVoor, eenBeter } from "../../spel/smeden.js";
import { zeldzaamVan, draagt } from "../../spel/inventaris.js";
import { knop, chip, waar, waren, bladzijden, detail, detailtekst, uitlegregel, hint, balk } from "../../ui/onderdelen.js";
import { itemStats, soortTekst } from "../../ui/stats.js";
import { beterTekst } from "../../ui/stats/beter.js";

const PER = 8;
const UITLEG = { smid: "De smid maakt je wapens en pantser sterker. Het lukt altijd, maar elke stap is duurder dan de vorige.", kleermaker: "Dubbel gestikt en beter gevoerd. Het lukt altijd, maar elke stap is duurder dan de vorige." };

export function maakSmederij({ save, gebied, soort, plaatje, doe, teken, klaar }) {
  let uid = null, blad = 0;
  const lijst = () => save.inventaris.filter((x) => teVerbeteren(x) && winkelVoor(x) === soort)
    .sort((a, b) => draagt(save, b) - draagt(save, a) || ITEM[b.basis].prijs - ITEM[a.basis].prijs);
  const kies = (x) => { const l = lijst(); uid = x.uid; blad = Math.max(0, Math.floor(l.findIndex((i) => i.uid === uid) / PER)); teken(); };
  const blader = (d) => { const l = lijst(); if (l.length) kies(l[(l.findIndex((x) => x.uid === uid) + d + l.length) % l.length]); };

  function uitgelicht(x) {
    const it = ITEM[x.basis], prijs = prijsVoor(x), n = x.niveau ?? 0;
    return detail({ naam: `${it.naam}${n ? ` +${n}` : ""}`, kleur: zeldzaamVan(x).kleur, titel: soortTekst(x), chips: [draagt(save, x) ? chip("draag je", "groen") : null],
      knoppen: [prijs == null ? knop("Beter kan niet", null, { uit: true })
        : knop(`Naar +${n + 1}`, () => { if (doe("verbeter", { uid: x.uid, gebied })) { teken(); klaar(); } }, { hoofd: true, icoon: "munt", sub: `${prijs}`, klas: prijs > save.goud ? "teduur" : "", toets: "enter" })] },
    balk("Verbeterd", n / MAX_NIVEAU, `${n}/${MAX_NIVEAU}`, "Zoveel stappen beter is dit ding al"),
    prijs == null ? null : detailtekst(`Stap ${n + 1}: ${beterTekst(x, eenBeter(x))}`), itemStats(x, save));
  }
  function vul(P) {
    const l = lijst(), x = l.find((i) => i.uid === uid) ?? l[0]; uid = x?.uid ?? null;
    const { deel, balk: bladbalk } = bladzijden(l, PER, blad, (n) => { blad = n; teken(); });
    P.kop("VERBETEREN");
    P.vul(uitlegregel(UITLEG[soort]), l.length ? waren(...deel.map((i) => {
      const prijs = prijsVoor(i), n = i.niveau ?? 0;
      return waar(ITEM[i.basis].naam, () => kies(i), { beeld: plaatje(i), kleur: zeldzaamVan(i).kleur, aan: draagt(save, i), gekozen: i.uid === uid, duur: prijs > save.goud, sub: prijs == null ? `+${n} · klaar` : `${n ? `+${n} · ` : ""}${prijs}` });
    })) : hint("Je hebt nog niets dat hier beter kan."), bladbalk, x ? uitgelicht(x) : null);
  }
  return { vul, kies, blader };
}
