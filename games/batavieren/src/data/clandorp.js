// Het clandorp: wat je er samen bouwt, wat dat kost, hoe lang het duurt en wat de leden eraan hebben. Puur,
// zonder scherm: het spel toont het, de server (worker/sociaal/clandorp.js) rekent ermee.
//
//   naam, tekst   op het kaartje
//   kosten        keer zoveel als KOSTEN
//   geeft(L)      wat dit gebouw op niveau L doet: { leden, goud, xp, kisten } (procenten bij goud en xp)
//   zegt(L)       hetzelfde als tekst
// Een nieuw gebouw = een regel hier, en zijn model in spel/dorp/ (MODEL en PLEK in spel/dorp.js).
export const MAX_NIVEAU = 10;
// Sestertii voor niveau 1, 2, 3 … en hoe lang de bouw duurt.
const KOSTEN = [100, 300, 700, 1500, 3000, 5000, 8000, 12000, 17000, 24000];
const MIN = 60_000, UUR = 60 * MIN;
const DUUR = [5 * MIN, 30 * MIN, UUR, 2 * UUR, 4 * UUR, 8 * UUR, 12 * UUR, 16 * UUR, 20 * UUR, 24 * UUR];
const LEDEN = [10, 12, 14, 16, 18, 20, 22, 24, 27, 30];
const kisten = (L) => (L ? Math.ceil(L / 3) : 0);           // 1 vanaf niveau 1, 2 vanaf 4, 3 vanaf 7, 4 op 10

export const GEBOUWEN = {
  hal: { naam: "Grote hal", tekst: "Hier komt de clan bij elkaar. De andere gebouwen worden nooit hoger dan de hal.", kosten: 1.5, geeft: (L) => ({ leden: LEDEN[L - 1] ?? 0 }), zegt: (L) => `plaats voor ${LEDEN[L - 1]} leden` },
  handelspost: { naam: "Handelspost", tekst: "Kooplui over de Rijn betalen jullie beter voor buit.", kosten: 1, geeft: (L) => ({ goud: 2 * L }), zegt: (L) => `${2 * L}% meer sestertii uit gevechten` },
  oefenveld: { naam: "Oefenveld", tekst: "Samen oefenen op palen en schijven.", kosten: 1, geeft: (L) => ({ xp: L }), zegt: (L) => `${L}% meer ervaring uit gevechten` },
  voorraad: { naam: "Voorraadschuur", tekst: "Op palen, tegen de muizen. Elke week een kist voor wie meebetaalt.", kosten: 1.2, geeft: (L) => ({ kisten: kisten(L) }), zegt: (L) => `${kisten(L)} ${kisten(L) === 1 ? "kist" : "kisten"} per week` },
};
export const BEGIN_DORP = { hal: 1, handelspost: 0, oefenveld: 0, voorraad: 0 };

export const OPRICHTEN = 300;               // sestertii om een clan te beginnen
export const MIN_GIFT = 100;                // zoveel gegeven deze week: dan krijg je de weekkist
export const MAX_GIFT = 1_000_000;          // in één keer

export const kosten = (wat, L) => Math.round((KOSTEN[L - 1] * GEBOUWEN[wat].kosten) / 10) * 10;      // om niveau L te bouwen
export const duur = (L) => DUUR[L - 1];

// Wat de leden aan een dorp hebben, alles bij elkaar: { leden, goud, xp, kisten }.
export function voordeel(dorp) {
  const uit = { leden: 0, goud: 0, xp: 0, kisten: 0 };
  for (const [wat, G] of Object.entries(GEBOUWEN)) if (dorp[wat]) for (const [k, v] of Object.entries(G.geeft(dorp[wat]))) uit[k] += v;
  return uit;
}
// Waarom je dit nu niet kunt bouwen (tekst), of null als het kan. bezig: er wordt al gebouwd.
export function bouwNee({ dorp, kas, bezig }, wat) {
  const L = (dorp[wat] ?? 0) + 1;
  if (L > MAX_NIVEAU) return "Dit gebouw is af.";
  if (wat !== "hal" && L > dorp.hal) return `Eerst de grote hal naar niveau ${L}.`;
  if (bezig) return "Er wordt al gebouwd. Eén gebouw tegelijk.";
  const over = kosten(wat, L) - kas;
  return over > 0 ? `Nog ${over.toLocaleString("nl-NL")} sestertii nodig in de kas.` : null;
}
// De week waarin t valt (maandag tot en met zondag, UTC), als getal.
export const weekVan = (t) => Math.floor((t / 86_400_000 + 3) / 7);
export const weekEind = (t) => ((weekVan(t) + 1) * 7 - 3) * 86_400_000;
// "3 u 20 min", "4 min", "bijna"
export function duurTekst(ms) {
  const m = Math.ceil(ms / MIN); if (m <= 1) return "bijna";
  if (m < 60) return `${m} min`;
  if (m < 48 * 60) return `${Math.floor(m / 60)} u${m % 60 ? ` ${m % 60} min` : ""}`;
  return `${Math.floor(m / 1440)} dagen`;
}
