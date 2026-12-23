// Het prikbord in je kamp: de drie klussen van vandaag en de baas van de week (spel/prikbord.js).
import { save } from "../../kern/opslag.js";
import { RAIDS } from "../../data/raids.js";
import { KISTEN } from "../../data/kisten.js";
import { VOLLE_WEEK } from "../../data/klussen.js";
import { kistVan } from "../../spel/buit.js";
import { klussen, klusGoud, totMorgen, weekbaas, weekbaasGehad, dagenTotMaandag, dagVan } from "../../spel/prikbord.js";
import { PLEKKEN } from "../../data/kaart.js";
import { icoon } from "../../ui/pixel.js";
import { chip, chips, kaartje, kaartjes, lijstrij, uitlegregel, knop, balk } from "../../ui/onderdelen.js";
import { opTeHalen } from "../../spel/prestaties.js";
import { roemkaarten, prestaties } from "./roem.js";
import { verzamel } from "../raid/oproep.js";

// Heb je vandaag nog niets gedaan, of ligt er een prestatie klaar, dan valt de knop op.
export const nieuweKlussen = () => save.prikbord?.dag !== dagVan(Date.now()) || opTeHalen(save) > 0;

export function prikbord(P, gebied, scherm, bij) {
  const terug = () => prikbord(P, gebied, scherm, bij);
  const nu = Date.now(), lijst = klussen(save, nu), af = lijst.filter((k) => k.klaar).length, vol = save.prikbord?.vol ?? 0, nog = VOLLE_WEEK - (vol % VOLLE_WEEK);
  const uren = Math.ceil(totMorgen(nu) / 3600_000), goud = klusGoud(save, nu), ver = save.prikbord?.dag === dagVan(nu) ? save.prikbord.gebied : null;
  P.kop("PRIKBORD");
  P.vul(uitlegregel(af === lijst.length ? `Alles af! Over ${uren} uur hangen er nieuwe klussen.` : `Drie klussen, nog ${uren} uur. Je hoeft niets op te halen: de beloning komt vanzelf.`),
    ...lijst.map((k) => lijstrij({ voor: icoon(k.klaar ? "ster" : k.icoon, 2), tekst: k.klaar ? "Gedaan" : `${k.stand} van ${k.doel}`, sub: k.tekst, klas: k.klaar ? "af" : "", na: k.klaar ? "✓" : chip(`+${goud}`, "goud") })),
    kaartjes(
      kaartje({ naam: "Alle drie op één dag", inhoud: [chips(chip(`een ${KISTEN[kistVan(ver ?? gebied)].naam.toLowerCase()}`, "goud")), balk("Volle dagen", (vol % VOLLE_WEEK) / VOLLE_WEEK, `${vol % VOLLE_WEEK}/${VOLLE_WEEK}`, "Dagen waarop je alles afhad")],
        tekst: `Nog ${nog} volle ${nog === 1 ? "dag" : "dagen"} en je krijgt er twee. Sla gerust een dag over: je raakt niets kwijt.` }),
      weekkaart(P, nu), ...roemkaarten(scherm, () => prestaties(P, terug, bij))));
}

function weekkaart(P, nu) {
  const id = weekbaas(nu), R = RAIDS[id], gehad = weekbaasGehad(save, nu), open = R.open(save), d = dagenTotMaandag(nu);
  return kaartje({
    naam: `Baas van de week: ${R.naam}`, klas: "raid", inhoud: chips(chip(gehad ? "Verslagen deze week" : "Een extra kist van hem", gehad ? "groen" : "goud"), chip(`nog ${d} ${d === 1 ? "dag" : "dagen"}`)),
    tekst: open ? `${gehad ? "Maandag staat er een ander." : "De eerste keer deze week laat hij twee kisten vallen."} Je hebt minstens één vriend nodig.` : `Hij wacht in ${PLEKKEN[R.gebied].naam}. Zover ben je nog niet, maar maandag staat er een ander.`,
    voet: open ? [knop("Nieuwe raid", () => verzamel(id, (t) => P.vul(kaartjes(uitlegregel(t)))), { hoofd: !gehad, icoon: R.icoon, titel: `Maak een raid: ${R.naam}`, toets: "1" })] : null,
  });
}
