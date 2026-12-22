// Het missiebord in een kamp: eenmalige missies van dit gebied (data/missies.js), overleven en raids.
import { ga } from "../../kern/schermen.js";
import { save } from "../../kern/opslag.js";
import { maakRaid } from "../../kern/raid.js";
import { missiesIn } from "../../data/missies.js";
import { missieGedaan } from "../../data/modi/missie.regels.js";
import { RAIDS } from "../../data/raids.js";
import { knop, chip, kaartje, kaartjes, uitlegregel, invoer } from "../../ui/onderdelen.js";

// open(): hangt er iets op? sub(): wat eronder staat. teken(P): vult het paneel.
export function missiebord(G) {
  const missies = () => missiesIn(save, G.id);
  const overlevenOpen = () => G.vrijOpen?.(save);
  const raids = () => Object.entries(RAIDS).filter(([, R]) => R.gebied === G.id).map(([id, R]) => ({ id, ...R }));
  const open = () => missies().length || overlevenOpen() || raids().some((R) => R.open(save));
  const sub = () => { const n = missies().filter((m) => !missieGedaan(save, m.id)).length; return n ? `${n} ${n === 1 ? "missie" : "missies"} open` : "Overleven en missies"; };
  function teken(P) {
    P.kop("MISSIEBORD");
    const S = save.overleven ?? {};
    let nr = 0; const cijfer = () => (++nr <= 9 ? String(nr) : null);    // sneltoetsen 1, 2, 3 … op het bord
    P.vul(kaartjes(
      ...missies().map((m) => {
        const gedaan = missieGedaan(save, m.id);
        return kaartje({ naam: m.naam, tekst: m.tekst, klas: gedaan ? "gedaan" : "", voet: [
          gedaan ? chip("Gedaan", "groen") : chip(`+${m.beloning?.goud ?? 0}${m.beloning?.item ? " + buit" : ""}${m.beloning?.kist ? " + kist" : ""}`, "goud"),
            knop(gedaan ? "Nog eens" : "Begin", () => ga("gevecht", G.id, { modus: "missie", id: m.id }), { hoofd: !gedaan, icoon: "zwaard", titel: m.naam, toets: cijfer() })] });
      }),
      overlevenOpen() ? kaartje({ naam: "Overleven", tekst: "Golf na golf, zonder te genezen. Hoe ver kom jij?", voet: [
        chip(S.run ? `Bezig: golf ${S.run.golf}` : `Record: golf ${S.beste ?? 0}`, "goud"),
          knop(S.run ? "Verder" : "Begin", () => ga("gevecht", G.id, { modus: "overleven" }), { hoofd: true, icoon: "beker", titel: "Overleven", toets: cijfer() })] }) : null,
      // raids: samen met andere spelers (2 tot 4). Maak er een, of doe mee met een code.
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
