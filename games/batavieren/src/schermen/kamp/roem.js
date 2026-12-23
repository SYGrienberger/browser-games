// Onderaan het prikbord: wie je zoekt (spel/vete.js), je prestaties en je titel (spel/prestaties.js), en na het verhaal: opnieuw (spel/opnieuw.js).
import { save, bewaar } from "../../kern/opslag.js";
import { handel } from "../../kern/handel.js";
import { ga } from "../../kern/schermen.js";
import { icoon } from "../../ui/pixel.js";
import { chip, chips, kaartje, kaartjes, knop, lijstrij, uitlegregel, balk, menukaart, menuknoppen } from "../../ui/onderdelen.js";
import { prestatieLijst, opTeHalen, loonVan, titelVan } from "../../spel/prestaties.js";
import { bijnaam } from "../../spel/keuzes.js";
import { veteWacht } from "../../spel/vete.js";
import { kanOpnieuw, vergeetVerhaal } from "../../spel/opnieuw.js";
import { rondeVan } from "../../data/ronde.js";

const keer = (n) => (n === 1 ? "Hij versloeg je één keer." : `Hij versloeg je al ${n} keer.`);
// De kaartjes op het prikbord. toon(): het prikbord opnieuw; prestaties(): de lijst.
export function roemkaarten(scherm, prestaties) {
  const V = save.vete, n = opTeHalen(save), L = prestatieLijst(save), af = L.filter((p) => p.gehad).length;
  return [
    V ? kaartje({ naam: `${V.naam} zoekt je`, inhoud: chips(chip(veteWacht(save) ? "Hij is in de buurt" : "Hij is je nog kwijt", veteWacht(save) ? "rood" : "")),
      tekst: `${keer(V.keer)} Onderweg kom je hem weer tegen. Versla hem, en je krijgt drie keer zoveel als van een struikrover, en een kist.` }) : null,
    kaartje({ naam: "Prestaties", inhoud: [balk("Gehaald", af / L.length, `${af}/${L.length}`)], tekst: `Je heet nu: ${save.ch.naam}, ${titelVan(save)}.`,
      voet: [n ? chip(`${n} op te halen`, "goud") : null, knop("Bekijk", prestaties, { hoofd: n > 0, icoon: "lauwer", toets: "2" })] }),
    kanOpnieuw(save) ? kaartje({ naam: `Ronde ${rondeVan(save) + 2}`, tekst: "Begin het verhaal opnieuw, met alles wat je hebt. Iedereen is dan zo sterk als hier, en je mag andere keuzes maken.",
      voet: [knop("Begin opnieuw", () => vraagOpnieuw(scherm), { icoon: "vuur", toets: "3" })] }) : null,
  ];
}
function vraagOpnieuw(scherm) {
  const K = menukaart(scherm, `RONDE ${rondeVan(save) + 2}`, uitlegregel("Je houdt je level, je geld, je spullen, je moves en je aandenkens."),
    uitlegregel("Het verhaal, je keuzes, de missies en de band met je makkers beginnen opnieuw. Je kunt niet terug."),
    menuknoppen(knop("Begin opnieuw", () => { handel("opnieuw"); vergeetVerhaal(save); bewaar(); K.sluit(); ga("kamp"); }, { hoofd: true, icoon: "vuur" }), knop("Nog niet", () => K.sluit(), { toets: "escape" })));
}
// De lijst: ophalen, en kiezen hoe je heet.
export function prestaties(P, terug, bij) {
  const opnieuw = () => { bij(); prestaties(P, terug, bij); }, nu = save.prestaties.titel;
  const heet = (id) => knop("Noem me zo", () => { handel("titel", { id }); opnieuw(); }, {});
  P.kop("PRESTATIES");
  P.vul(knop("Terug naar het prikbord", terug, { icoon: "terug", klas: "vol", toets: "2" }),
    uitlegregel(`Elke prestatie is een titel en ${loonVan(save)} sestertii waard. Anderen zien je titel op de ranglijst.`),
    nu ? knop(`Gewoon ${bijnaam(save)}`, () => { handel("titel", { id: null }); opnieuw(); }, { klas: "vol" }) : null,
    ...prestatieLijst(save).map((p) => lijstrij({ voor: icoon(p.gehad ? "ster" : p.icoon, 2), tekst: p.titel, sub: p.gehad || p.kan ? p.tekst : `${p.tekst} (${p.stand} van ${p.doel})`, klas: p.gehad ? "af" : "",
      na: p.kan ? knop("Haal op", () => { handel("prestatie", { id: p.id }); opnieuw(); }, { hoofd: true }) : !p.gehad ? null : nu === p.id ? chip("zo heet je", "groen") : heet(p.id) })));
}
