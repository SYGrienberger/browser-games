// De kas: sestertii geven, en de weekkist uit de voorraadschuur.
import { MIN_GIFT, duurTekst } from "../../data/clandorp.js";
import { KISTEN } from "../../data/kisten.js";
import { save } from "../../kern/opslag.js";
import { ga } from "../../kern/schermen.js";
import { geef, haalKist } from "../../kern/clan.js";
import { knop, keuzes, kaartje, kaartjes, chip, uitlegregel, statusregel, voortgangsbalk, kistbeeld } from "../../ui/onderdelen.js";

const BEDRAGEN = [50, 100, 250, 500, 1000], getal = (n) => n.toLocaleString("nl-NL");
let bedrag = 100;                                 // blijft staan zolang het spel open is

export function kas(P, D, hulp) {
  const { clan: C } = D, status = statusregel(), kist = statusregel(), rest = C.kist.tot - D.nu;
  const doe = (k, s, f) => async () => { k().disabled = true; try { await hulp.opnieuw(f); } catch (e) { s.meld(e.message, true); k().disabled = false; } };
  const alles = !BEDRAGEN.includes(bedrag), n = Math.min(alles ? save.goud : bedrag, save.goud);
  const kies = (v) => { bedrag = v; kas(P, D, hulp); };
  const geven = knop(`Geef ${getal(alles ? n : bedrag)}`, doe(() => geven, status, () => geef(n)), { hoofd: true, icoon: "munt", uit: n < 1 || (!alles && bedrag > save.goud), titel: `Geef ${getal(n)} sestertii aan de clan`, toets: "enter" });
  const halen = knop("Haal je kist", doe(() => halen, kist, async () => { const r = await haalKist(); hulp.gehaald = `${r.n > 1 ? `${r.n} keer` : "Je kreeg"} een ${KISTEN[r.kist].naam.toLowerCase()}.`; }), { hoofd: true, icoon: "kist", uit: !C.kist.mag, toets: "k" });
  P.vul(kaartjes(
    kaartje({ naam: `In de kas: ${getal(C.kas)} sestertii`, tekst: "Alles wat jullie bouwen, betaal je samen uit de kas. Wat je geeft, krijg je niet terug.",
      inhoud: keuzes([...BEDRAGEN.map((b) => ({ id: b, tekst: getal(b), dicht: b > save.goud })), { id: "alles", tekst: "Alles", dicht: save.goud < 1 }], alles ? "alles" : bedrag, kies), voet: [geven, status.el] }),
    kaartje({ naam: "Weekkist", inhoud: [C.kist.n ? kistbeeld() : null, uitlegregel(uitleg(C, rest)), C.kist.n && !C.kist.gehad ? voortgangsbalk(C.gift / MIN_GIFT, { titel: `${C.gift} van ${MIN_GIFT}` }) : null, hulp.gehaald ? uitlegregel(hulp.gehaald) : null, kist.el],
      voet: C.kist.n ? [chip(`${C.kist.n} per week`, "goud"), C.kist.gehad ? knop("Naar je kisten", () => ga("kisten"), { icoon: "kist", toets: "k" }) : halen] : null })));
}
function uitleg({ kist, gift }, rest) {
  if (!kist.n) return "Bouw een voorraadschuur. Dan krijgt iedereen die meebetaalt elke week een kist met buit.";
  if (kist.gehad) return `Je hebt hem deze week al. De volgende kan over ${duurTekst(rest)}.`;
  if (kist.mag) return "Je hebt genoeg meebetaald. Hij staat voor je klaar!";
  return `Geef deze week nog ${MIN_GIFT - gift} sestertii, dan is hij voor jou. De week duurt nog ${duurTekst(rest)}.`;
}
