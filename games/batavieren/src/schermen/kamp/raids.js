// Samen vechten met vrienden (2 tot 4): samen overleven, dat kan in elk kamp, en de raids van dit gebied. Maak er een, of doe mee met een code. Ze staan ook op de
// kaart (data/plaatsen.js, schermen/raid/oproep.js).
import { save } from "../../kern/opslag.js";
import { RAIDS, GOLVEN } from "../../data/raids.js";
import { GOLVEN_ID, samenRecord } from "../../data/modi/samen.regels.js";
import { legendeRij, meedoen, verzamel } from "../raid/oproep.js";
import { GELIJK } from "../raid/niveau.js";
import { knop, chip, kaartje, kaartjes, uitlegregel } from "../../ui/onderdelen.js";

// open(): is er een raid? sub(): wat eronder staat. teken(P): vult het paneel.
export function raidbord(G) {
  const raids = () => Object.entries(RAIDS).filter(([, R]) => R.gebied === G.id).map(([id, R]) => ({ id, ...R }));
  const open = () => GOLVEN.open(save) || raids().some((R) => R.open(save)), sub = () => "Samen vechten";
  function teken(P) {
    P.kop("RAIDS");
    let nr = 0; const cijfer = () => (++nr <= 9 ? String(nr) : null);    // sneltoetsen 1, 2, 3 …
    const fout = (t) => P.vul(kaartjes(uitlegregel(t)));
    const golven = () => kaartje({ naam: GOLVEN.naam, klas: "raid", tekst: GOLVEN.tekst, voet: [
      chip(samenRecord(save) ? `Record: golf ${samenRecord(save)}` : `${GOLVEN.min}-${GOLVEN.max} spelers`, "goud"),
      knop("Verzamel vrienden", () => verzamel(GOLVEN_ID, fout, G.id), { hoofd: true, icoon: GOLVEN.icoon, titel: "Maak een lobby voor samen overleven", toets: cijfer() })] });
    P.vul(uitlegregel(`Hiervoor heb je minstens één vriend nodig. ${GELIJK} Je begint met al je leven, en verliezen kost je niets.`), kaartjes(
      GOLVEN.open(save) ? golven() : null,
      ...raids().map((R) => {
        const mag = R.open(save);
        return kaartje({ naam: `Raid: ${R.naam}`, klas: `raid${mag ? "" : " dicht"}`, tekst: mag ? R.tekst : "Nog dicht: kom verder in het verhaal.", inhoud: mag ? legendeRij(R.id) : null, voet: [
          chip(`${R.min}-${R.max} spelers · +${R.beloning.goud} + kist`, "goud"),
          mag ? knop("Nieuwe raid", () => verzamel(R.id, fout), { hoofd: true, icoon: R.icoon, titel: `Maak een raid: ${R.naam}`, toets: cijfer() }) : null] });
      }),
      meedoen(G.id)));
  }
  return { open, sub, teken };
}
