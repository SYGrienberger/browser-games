// Rusten in je kamp: hoe je ervoor staat, je bed (één keer kopen, daarna slaap je er gratis) en drankjes.
// klaar(): er veranderde iets (geld, leven), teken het kamp opnieuw.
import { save } from "../../kern/opslag.js";
import { handel, Nee } from "../../kern/handel.js";
import { levenNu, heeftBed, prijsBed, prijsDrank } from "../../spel/reizen.js";
import { MAX_DRANK } from "../../spel/tocht.js";
import { DRANK } from "../../spel/strijd/getallen.js";
import { kaartje, kaartjes, knop, chip, uitlegregel } from "../../ui/onderdelen.js";
import { vuurkaartje } from "./vuur.js";
import { toestand } from "../kaart/reis.js";
import * as S from "../../kern/geluid.js";

export function rusten(P, klaar, scherm) {
  const doe = (soort, geluid) => () => {
    try { handel(soort); S.speel(geluid, { vol: 0.5 }); } catch (e) { if (!(e instanceof Nee)) throw e; }
    klaar();
  };
  const g = save.tocht.gebied, { hp, max } = levenNu(save), n = save.tocht.drank, bed = heeftBed(save), pb = prijsBed(g), pd = prijsDrank(g);
  P.kop("RUSTEN");
  P.vul(toestand(), kaartjes(
    bed ? kaartje({ naam: "Je bed", tekst: "Stro, een deken en een dak. Je wordt helemaal heel wakker.", voet: [
      knop(hp < max ? "Slapen" : "Je bent uitgerust", doe("slaap", "ritsel"), { hoofd: hp < max, uit: hp >= max, icoon: "bed", toets: "enter" })] })
      : kaartje({ naam: "Een bed", tekst: "Zonder bed slaap je op de grond, en daar geneest niemand van. Eén keer kopen, daarna slaap je hier altijd gratis.", voet: [
        chip(`${pb} sestertii`, save.goud >= pb ? "goud" : "rood"), knop("Koop het bed", doe("koopbed", "winst"), { hoofd: hp < max, uit: save.goud < pb, icoon: "bed", titel: save.goud < pb ? "Te duur" : "Een bed in dit kamp", toets: "enter" })] }),
    kaartje({ naam: `Drankjes · ${n}/${MAX_DRANK}`, tekst: `Bitter spul van kruiden en honing. Drink het in een gevecht: +${Math.round(DRANK.deel * 100)}% leven, maar het kost je beurt en daarna moet je ${DRANK.afkoel} beurten wachten.`, voet: [
      chip(`${pd} sestertii`, save.goud >= pd ? "goud" : "rood"), knop(n >= MAX_DRANK ? "Je tas is vol" : "Koop een drankje", doe("koopdrank", "klik"), { uit: n >= MAX_DRANK || save.goud < pd, icoon: "fles", toets: "2" })] }),
    vuurkaartje(scherm, g, klaar)),
    uitlegregel("Ga je dood, dan kost dat een Soulpoint (of een kwart van je geld als je er geen hebt) en word je hier wakker."));
}
