// Het begin van een gevecht: wie, waar en tegen wie. Het resultaat is B ("beeld"), het ene object dat alle
// delen van het gevechtsscherm delen. Elk deel (maakWereld, maakHud …) zet erbij wat de andere nodig hebben:
//   opzet       g (de motor), ik, IK (mijn id), G (gebied of modus), T (tegenstander), n, vooraf (raid), publiek (wie er kijkt: data/publiek.js)
//   wereld      stage, scherm, wereld, F (id → figuur), figs, plek(id), lookNu(id), weg
//   besturing   doel, gekozen, vriend, mik, wachten, kiesDoel(id), kiesSpeler(), doelBij(a), zoneBij(a)
//   lessen      lessen (tips: beurt, gekozen)
//   camera      camera(), toonPlannen          hud        H, ploeg, hudBij(), zetBanner(t), roep(t)
//   effecten    fx, vonken, vlammen, confetti, schud, sterretjes, rustPose(id), benIk(id)
//   raid        kreten, raidZet(x)             verloop    schrijf(e), nieuweBeurt(x), toonVeld()
//   verhaal     ctx (voor het gebied), toonXp  animaties  speel(B, ev)
import { publiekBij } from "../../data/publiek.js";
import { save } from "../../kern/opslag.js";
import { BAAN } from "../../spel/regels.js";
import { bouwOpzet } from "../../data/gevechten.js";
import { scheidsrechter, onthoudGevecht } from "../../kern/scheidsrechter.js";
import { blijvend } from "../../spel/tocht.js";
import { maakGevecht } from "../../spel/strijd.js";
import { heelAan } from "../../spel/winkel.js";
import { GEBIED } from "../../data/gebieden.js";
import { modusVan } from "../../data/modi/index.js";

// vak → x op het podium; elke strijder staat een stukje terug in zijn vak, zodat ze elkaar niet
// overlappen. team: "a" of "b"; grootte: een groot monster staat midden in zijn vakken.
export const vakX = (v, team = "a", grootte = 1) => 64 + (v + (grootte - 1) / 2) * 64 + (team === "a" ? -14 : 14);

// De opzet van een raid zoals de server hem stuurt, voor dit scherm: jij bestuurt je eigen strijder,
// alle anderen (spelers en computer) komen via de verbinding ("afstand").
function alsRaid({ opzet, bron, ik }) {
  return { bron, opzet: { ...opzet, strijders: opzet.strijders.map((x) => ({ ...x, besturing: x.id === ik ? "speler" : "afstand" })) } };
}

// Zet het gevecht op en geeft B terug (null: de speler is al naar een ander scherm).
export async function zetOp(actief, gebiedId, n, vooraf) {
  n ??= GEBIED[gebiedId].volgende(save) ?? 0;
  // G: het gebied, of een spelmodus eroverheen (missie, overleven: data/modi/)
  const G = modusVan(GEBIED[gebiedId], n);
  // wie er vechten en waar (data/gevechten.js). Is er verbinding, dan deelt de server het gevecht
  // uit (kern/scheidsrechter.js) en speelt hij het na afloop na; anders zetten we het zelf op, met
  // precies dezelfde code. bron[id]: de tegenstander-data van een strijder (voor zijn uiterlijk).
  // viaServer (een clanoorlog): alleen de server weet wie de tegenstander is; lukt het niet, dan terug met de reden.
  const lokaal = vooraf || G.viaServer ? null : bouwOpzet(save, gebiedId, n), aan = lokaal?.aan ?? heelAan(save);
  let scheids = null, nee = null;
  if (!vooraf && !G.oefenen) try { scheids = await scheidsrechter.start(gebiedId, n, { moet: !!G.viaServer }); } catch (e) { nee = e.message; }
  if (!actief()) return null;
  if (nee) { G.gaatNiet(nee); return null; }
  const { opzet, bron } = vooraf ? alsRaid(vooraf) : scheids ?? lokaal;
  if (!vooraf && blijvend(gebiedId, n)) onthoudGevecht({ gebied: gebiedId, n, id: scheids?.id ?? null });
  // wie jij bent (in een tweegevecht kan dat ook rechts zijn: "b") en wie je tegenstanders zijn
  const IK = vooraf?.ik ?? "a", mijnTeam = opzet.strijders.find((x) => x.id === IK)?.team ?? "a";
  const tegenIds = opzet.strijders.filter((x) => x.team !== mijnTeam).map((x) => x.id);
  const T = bron[tegenIds[0]] ?? bron.b, vijandData = tegenIds.map((id) => bron[id]).filter(Boolean);
  // de baan: standaard 9 vakken (precies het beeld), grotere arena's meer (dan zoomt de camera uit)
  const baan = opzet.baan ?? BAAN;
  const BREED = 64 * (baan + 1);                    // breedte van de wereld in podiumpixels
  const publiek = publiekBij(gebiedId, n, T.naam, G.bg(n, save));
  const g = maakGevecht(opzet);
  const ik = g.s[IK];
  // zonder server begonnen: zo kan hij het achteraf naspelen (kern/scheidsrechter.js: klaar)
  const los = vooraf || scheids || G.oefenen ? null : { gebied: gebiedId, n, seed: g.seed };
  return { actief, gebiedId, n, vooraf, G, publiek, meterNaam: (publiek?.wie ?? "Overwicht").toUpperCase(), aan, scheids, los, bron, IK, tegenIds, T, vijandData, BREED, g, ik };
}
