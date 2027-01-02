// De afdeling "Verbeteren" van een winkel: de smid maakt je wapens, schilden en pantser sterker, de kleermaakster je
// kleren en sieraden (spel/smeden.js). Links je spullen, wat je draagt eerst; eronder wat de volgende stap verandert.
//   maakSmederij({ save, soort, plaatje, doe, teken, klaar, scherm, stage }) → { vul(P), kies(x), blader(d) }
//     doe(handeling, args) → gelukt?    klaar(): na een geslaagde stap (geluid, stem)
// Het smeden zelf is een kaart over het scherm: winkel/smeedkaart.js.
import { ITEM } from "../../spel/winkel.js";
import { MAX_NIVEAU } from "../../spel/niveau.js";
import { winkelVoor, teVerbeteren, betaling, eenBeter } from "../../spel/smeden.js";
import { openKeuze } from "../../spel/extras.js";
import { zeldzaamVan, draagt } from "../../spel/inventaris.js";
import { knop, chip, chips, waar, waren, bladzijden, detail, detailtekst, uitlegregel, hint, balk } from "../../ui/onderdelen.js";
import { itemStats, soortTekst } from "../../ui/stats.js";
import { beterTekst } from "../../ui/stats/beter.js";
import { betaalTekst, smeedKaart } from "./smeedkaart.js";

const PER = 8;
const UITLEG = { smid: "De smid maakt je wapens en pantser sterker. Het lukt altijd, maar elke stap is duurder. Vanaf Lv 4 glanst het, op Lv 6 gloeit het. Op die twee levels kies je er een extra bij.", kleermaker: "Dubbel gestikt en beter gevoerd. Het lukt altijd, maar elke stap is duurder. Vanaf Lv 4 glanst het, op Lv 6 gloeit het." };

export function maakSmederij({ save, gebied, soort, plaatje, doe, teken, klaar, scherm, stage }) {
  let uid = null, blad = 0;
  const lijst = () => save.inventaris.filter((x) => teVerbeteren(x) && winkelVoor(x) === soort)
    .sort((a, b) => draagt(save, b) - draagt(save, a) || ITEM[b.basis].prijs - ITEM[a.basis].prijs);
  const kies = (x) => { const l = lijst(); uid = x.uid; blad = Math.max(0, Math.floor(l.findIndex((i) => i.uid === uid) / PER)); teken(); };
  const blader = (d) => { const l = lijst(); if (l.length) kies(l[(l.findIndex((x) => x.uid === uid) + d + l.length) % l.length]); };

  const smeed = (x) => smeedKaart({ scherm, stage, save, soort, plaatje, x, teken, klaar, stap: () => doe("verbeter", { uid: x.uid, gebied }), kies: (extra) => doe("extra", { uid: x.uid, extra }) });
  function uitgelicht(x) {
    const it = ITEM[x.basis], B = betaling(save, x), n = x.niveau ?? 0, keus = openKeuze(x);
    return detail({ naam: `${it.naam}${n ? ` Lv ${n + 1}` : ""}`, kleur: zeldzaamVan(x).kleur, titel: soortTekst(x), chips: [draagt(save, x) ? chip("draag je", "groen") : null],
      knoppen: [keus ? knop("Kies een extra", () => smeed(x), { hoofd: true, icoon: "ster", sub: "gratis", toets: "enter" }) : !B ? knop("Beter kan niet", null, { uit: true })
        : knop(`Naar Lv ${n + 2}`, () => smeed(x), { hoofd: true, icoon: "munt", sub: betaalTekst(B), klas: B.goud > save.goud ? "teduur" : "", toets: "enter" })] },
    balk("Level", (n + 1) / (MAX_NIVEAU + 1), `${n + 1}/${MAX_NIVEAU + 1}`, "Elke stap is een level erbij"),
    !B ? null : detailtekst(`Level ${n + 2}: ${beterTekst(x, eenBeter(x))}`), itemStats(x, save));
  }
  function vul(P) {
    const l = lijst(), x = l.find((i) => i.uid === uid) ?? l[0]; uid = x?.uid ?? null;
    const { deel, balk: bladbalk } = bladzijden(l, PER, blad, (n) => { blad = n; teken(); });
    P.kop("VERBETEREN");
    P.vul(uitlegregel(UITLEG[soort]), chips(chip(`${save.schroot} schroot`, save.schroot ? "goud" : "", "Sloop oude spullen in je tas. Met schroot betaal je tot de helft van een stap.")), l.length ? waren(...deel.map((i) => {
      const B = betaling(save, i), n = i.niveau ?? 0;
      return waar(ITEM[i.basis].naam, () => kies(i), { beeld: plaatje(i), kleur: zeldzaamVan(i).kleur, aan: draagt(save, i), gekozen: i.uid === uid, duur: B?.goud > save.goud, sub: openKeuze(i) ? `Lv ${n + 1} · kies een extra` : !B ? `Lv ${n + 1} · klaar` : `Lv ${n + 1} · ${B.goud}` });
    })) : hint("Je hebt nog niets dat hier beter kan."), bladbalk, x ? uitgelicht(x) : null);
  }
  return { vul, kies, blader };
}
