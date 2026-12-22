// De raids van dit gebied: samen met andere spelers (2 tot 4). Maak er een, of doe mee met een code. (Missies
// en overleven vind je op de kaart: data/plaatsen.js.)
import { ga } from "../../kern/schermen.js";
import { save } from "../../kern/opslag.js";
import { maakRaid } from "../../kern/raid.js";
import { RAIDS } from "../../data/raids.js";
import { knop, chip, kaartje, kaartjes, uitlegregel, invoer } from "../../ui/onderdelen.js";

// open(): is er een raid? sub(): wat eronder staat. teken(P): vult het paneel.
export function raidbord(G) {
  const raids = () => Object.entries(RAIDS).filter(([, R]) => R.gebied === G.id).map(([id, R]) => ({ id, ...R }));
  const open = () => raids().some((R) => R.open(save)), sub = () => "Samen vechten";
  function teken(P) {
    P.kop("RAIDS");
    let nr = 0; const cijfer = () => (++nr <= 9 ? String(nr) : null);    // sneltoetsen 1, 2, 3 …
    P.vul(uitlegregel("Voor een raid ben je altijd uitgerust: je begint met al je leven, en verliezen kost je niets."), kaartjes(
      ...raids().map((R) => kaartje({ naam: `Raid: ${R.naam}`, klas: `raid${R.open(save) ? "" : " dicht"}`, tekst: R.open(save) ? R.tekst : "Nog dicht: kom verder in het verhaal.", voet: [
        chip(`${R.min}-${R.max} spelers · +${R.beloning.goud} + kist`, "goud"),
          R.open(save) ? knop("Nieuwe raid", () => nieuweRaid(G, P, R.id), { hoofd: true, icoon: "zwaard", titel: `Maak een raid: ${R.naam}`, toets: cijfer() }) : null] })),
      raids().length ? meedoen(G) : null));
  }
  return { open, sub, teken };
}

// meedoen aan een raid van iemand anders: de code van 5 tekens
function meedoen(G) {
  const code = invoer("CODE", "codeinvoer", { maxLength: 5 });
  const ga_ = () => { const c = code.value.trim().toUpperCase(); if (/^[A-Z0-9]{5}$/.test(c)) ga("raid", c, G.id); else code.focus(); };
  code.onkeydown = (e) => { if (e.key === "Enter") ga_(); };
  return kaartje({ naam: "Meedoen aan een raid", tekst: "Heeft iemand je een code gegeven? Typ hem hier.", voet: [code, knop("Doe mee", ga_, { hoofd: true, icoon: "zwaard" })] });
}
async function nieuweRaid(G, P, id) {
  try { ga("raid", await maakRaid(id), G.id); }
  catch (e) { P.vul(kaartjes(uitlegregel(`Dat lukte niet: ${e.message}`))); }
}
