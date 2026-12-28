// De server als scheidsrechter: hij deelt elk gevecht uit (met een eigen seed), speelt het na
// afloop na met de acties van de speler en rekent zelf uit wat het oplevert. Dezelfde code als het
// spel (src/spel/ en src/data/gevechten.js), dus de uitkomst is precies dezelfde als in beeld.
//
// Wat de server zo zelf bijhoudt, staat in het grootboek (src/spel/grootboek.js): overwinningen,
// voortgang, vlaggen, geld, je spullen (en hoe heel ze zijn), je level en je punten. Het spel rekent hetzelfde
// uit en neemt daarna de stand van de server over.
//
// Dit bestand kent geen Durable Objects of HTTP; worker/speler.js bewaart de toestand. Zo is het
// in scripts/check.js te testen.
import { bouwOpzet, soortVan, geldigeSleutel, uitkomstVan, geefOp } from "../src/data/gevechten.js";
import { speelNa } from "../src/spel/naspel.js";
import { naGevecht } from "../src/spel/tocht.js";
import { telGevecht } from "../src/spel/tellers.js";
import { leegStijl, noteer } from "../src/spel/speelstijl.js";
import { geefXp } from "../src/spel/level.js";
import { xpUit } from "../src/data/ervaring.js";
import { GROOTBOEK, grootboekVan, metGrootboek } from "../src/spel/grootboek.js";
import { ITEM } from "../src/data/items.js";

export { GROOTBOEK, grootboekVan, metGrootboek };

export const MAX_DUUR = 2 * 3600_000;      // een gevecht dat langer open staat, telt niet meer

export class Ongeldig extends Error {}

// Een nieuw gevecht. data: de save zoals de speler hem nu heeft; boek: het grootboek. Geeft wat
// de server bewaart (lopend) en wat de speler terugkrijgt (de opzet, en wie er meedoen).
export function begin(data, boek, gebied, n, seed, nu = Date.now()) {
  if (!geldigeSleutel(gebied, n)) throw new Ongeldig("Onbekend gevecht.");
  const save = metGrootboek(data, boek);
  if (!soortVan(gebied, n).mag(save)) throw new Ongeldig("Dat gevecht heb je (volgens de server) nog niet vrijgespeeld.");
  const { opzet, bron, aan, T } = bouwOpzet(save, gebied, n, seed);
  // aan: wat je droeg; naakt: zonder uitrusting (proloog)
  return { lopend: { gebied, n, opzet, save, aan, naakt: !!T?.naakt, t: nu }, antwoord: { opzet, bron } };
}

// Er stond nog een gevecht open (het antwoord kwam nooit aan, of hij brak het af): dat telt als opgegeven. Maar hij
// is intussen verder gereisd, dus waar hij nu staat blijft staan. Anders is hij in het kamp en mag zijn nieuwe gevecht nooit.
export function sluitOud(lopend, boek, nu = Date.now()) {
  const { gebied, plek, val } = boek.tocht ?? {};
  const na = beoordeel(lopend, boek, null, { opgegeven: true, nu }).boek;
  if (boek.tocht) Object.assign(na.tocht, { gebied, plek, val });
  return na;
}

// Het gevecht is klaar (of opgegeven): naspelen en het grootboek bijwerken.
// Geeft { boek, uitkomst, nieuw, stijl } met nieuw: de exemplaren die de speler erbij kreeg, en stijl: hoe hij in
// dit gevecht speelde (voor zijn ghost: spel/speelstijl.js).
export function beoordeel(lopend, boek, acties, { opgegeven = false, nu = Date.now() } = {}) {
  const save = metGrootboek(lopend.save, boek);
  const voor = new Set((save.inventaris ?? []).map((x) => x.uid));
  const ai = lopend.opzet.strijders.filter((x) => x.besturing !== "speler").map((x) => x.id);
  if (opgegeven || nu - lopend.t > MAX_DUUR) {
    geefOp(save, lopend.gebied, lopend.n, nu);
    return { boek: grootboekVan(save), uitkomst: { klaar: true, gewonnen: false, opgegeven: true }, nieuw: [] };
  }
  if (!Array.isArray(acties)) throw new Ongeldig("Geen acties.");
  const stijl = leegStijl(), g = speelNa(lopend.opzet, acties, { ai, kijk: (h, ik, a) => noteer(stijl, h, ik, a) });
  if (g.fout) throw new Ongeldig(`Dat gevecht klopt niet: ${g.fout}`);
  const uitkomst = uitkomstVan(g);
  if (!uitkomst.klaar) throw new Ongeldig("Dat gevecht is nog niet afgelopen.");
  geefXp(save, xpUit(save, lopend.gebied, lopend.n, uitkomst));    // eerst: verwerk past de voortgang aan
  telGevecht(save, lopend.gebied, lopend.n, uitkomst, nu);         // het prikbord en je moves
  naGevecht(save, lopend.gebied, lopend.n, uitkomst, nu);          // je wonden, of doodgaan
  soortVan(lopend.gebied, lopend.n).verwerk(save, uitkomst);
  const nieuw = (save.inventaris ?? []).filter((x) => !voor.has(x.uid));
  return { boek: grootboekVan(save), uitkomst, nieuw, stijl };
}

// Een gevecht dat de server niet uitdeelde (geen verbinding, of hij was te laat): achteraf naspelen met de seed van het
// spel. Mag het volgens het grootboek, dan telt het gewoon mee. (De speler kent de seed ook bij een uitgedeeld gevecht.)
export function begonnen(data, boek, gebied, n, seed, nu = Date.now()) {
  if (!Number.isInteger(seed) || seed < 0 || seed >= 2 ** 32) throw new Ongeldig("Geen geldige seed.");
  if (n?.modus === "oorlog") throw new Ongeldig("Een clanoorlog kan alleen met de server.");
  return begin(data, boek, gebied, n, seed, nu).lopend;
}

// Tot eind 2026 kende de server de proloog niet: wie hem won, bleef hier voorgoed "in het bos" en mocht niet reizen.
// Aan de keuze erna zie je dat hij gewonnen is: alsnog verwerken. Geeft het nieuwe grootboek, of null.
export function herstelProloog(boek, data) {
  if (boek?.verhaal !== "bos" || !boek.keuzes?.hrodulf || !data?.ch) return null;
  const save = metGrootboek(data, boek), uit = { klaar: true, gewonnen: true, deel: 1 };
  geefXp(save, xpUit(save, "woud", 0, uit));
  soortVan("woud", 0).verwerk(save, uit);
  return grootboekVan(save);
}

// Unieke items (ITEMS met uniek: true) bestaan maar één keer in de hele wereld: wie ze het
// eerst verdient, krijgt ze. worker/speler.js houdt bij wie (claim); hier alleen welke het zijn.
export const uniekeIn = (nieuw) => nieuw.filter((x) => ITEM[x.basis]?.uniek).map((x) => x.basis);
