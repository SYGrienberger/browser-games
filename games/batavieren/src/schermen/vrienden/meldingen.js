// Alleen voor de beheerder (BEHEER in wrangler.jsonc): gemelde gesprekken lezen en afhandelen.
import { hier } from "../../kern/schermen.js";
import { haalMeldingen, meldingKlaar, wanneer } from "../../kern/berichten.js";
import { knop, kaartje, kaartjes, wolken, tekstwolk, detailtekst } from "../../ui/onderdelen.js";

// ingesteld(): kijk je nog naar dit deel?
export async function meldingen(P, ingesteld) {
  const nogHier = hier(), kijkt = () => nogHier() && ingesteld();
  P.vul(detailtekst("Laden…"));
  const klaar = (m, stil) => async () => { try { await meldingKlaar(m.id, stil); } catch (e) { if (kijkt()) return P.vul(detailtekst(e.message), knop("Opnieuw", () => meldingen(P, ingesteld))); } if (kijkt()) meldingen(P, ingesteld); };
  try {
    const lijst = await haalMeldingen(); if (!kijkt()) return;
    P.vul(lijst.length ? kaartjes(...lijst.map((m) => kaartje({ naam: `${m.door} meldt ${m.over} · ${wanneer(m.t)}`,
      inhoud: wolken(...m.berichten.map((b) => tekstwolk({ tekst: b.tekst, tijd: `${b.naam ?? (b.mijn ? m.door : m.over)} · ${wanneer(b.t)}`, mijn: b.mijn }))),
      voet: [knop("Niets aan de hand", klaar(m, false)), knop("Week stil", klaar(m, true), { hoofd: true, titel: `${m.over} kan een week geen berichten sturen` })] })))
      : detailtekst("Er zijn geen meldingen."));
  } catch (e) { if (kijkt()) P.vul(detailtekst(e.message)); }
}
