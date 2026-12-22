// Eén gebouw van het dorp: wat het doet, wat het volgende niveau geeft en kost, en beginnen met bouwen.
import { GEBOUWEN, MAX_NIVEAU, kosten, duur, duurTekst, bouwNee } from "../../data/clandorp.js";
import { doeClan } from "../../kern/clan.js";
import { knop, kaartje, kaartjes, chip, chips, uitlegregel, statusregel, voortgangsbalk } from "../../ui/onderdelen.js";

const getal = (n) => n.toLocaleString("nl-NL");

export function gebouw(P, D, { opnieuw, naar }, wat) {
  const C = D.clan, G = GEBOUWEN[wat], L = C.dorp[wat], bezig = C.bouw?.wat === wat ? C.bouw : null, status = statusregel();
  P.kop(G.naam.toUpperCase());
  const nee = bouwNee({ dorp: C.dorp, kas: C.kas, bezig: C.bouw }, wat), mag = C.rol !== "lid";
  const bouw = knop(L ? `Naar niveau ${L + 1}` : "Bouwen", async () => {
    bouw.disabled = true;
    try { await opnieuw(() => doeClan("bouw", { wat })); } catch (e) { status.meld(e.message, true); bouw.disabled = false; }
  }, { hoofd: true, icoon: "hamer", uit: !!nee || !mag, titel: nee ?? "Begin met bouwen", toets: "enter" });
  P.vul(kaartjes(
    kaartje({ naam: L ? `Niveau ${L}` : "Nog niet gebouwd", inhoud: uitlegregel(G.tekst), voet: L ? [chip(G.zegt(L), "goud")] : null }),
    bezig ? kaartje({ naam: `Niveau ${L + 1} wordt gebouwd`, inhoud: [voortgangsbalk((D.nu - bezig.van) / (bezig.klaar - bezig.van)), uitlegregel(`Klaar over ${duurTekst(bezig.klaar - D.nu)}. Daarna: ${G.zegt(L + 1)}.`)] })
      : L < MAX_NIVEAU ? kaartje({ naam: `Niveau ${L + 1}`, inhoud: [chips(chip(G.zegt(L + 1), "goud"), chip(`${getal(kosten(wat, L + 1))} sestertii`), chip(duurTekst(duur(L + 1)))),
        nee ? uitlegregel(nee) : mag ? null : uitlegregel("Er is genoeg in de kas. De leider of een oudste kan beginnen."), status.el],
      voet: [bouw, C.kas < kosten(wat, L + 1) ? knop("Geef aan de kas", () => naar("kas"), { icoon: "munt", toets: "g" }) : null].filter(Boolean) })
        : null));
}
