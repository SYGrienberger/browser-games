// De keuzes in het verhaal en wat eruit volgt: de meter Germaan ↔ Romein en je bijnaam. De meter
// wordt altijd uit save.keuzes (en je ontmoetingen onderweg, spel/onderweg.js) uitgerekend (nooit los bewaard), dus hij klopt vanzelf.
// Maken gaat met de handeling "kies" (spel/handelingen.js), ook op de server.
import { KEUZES } from "../data/keuzes.js";
import { ONDERWEG } from "../data/onderweg.js";

export const METER_MAX = 100;                         // -100 = Germaan, +100 = Romein

const optieVan = (id, optie) => (Object.hasOwn(KEUZES, id) && Object.hasOwn(KEUZES[id].opties, optie) ? KEUZES[id].opties[optie] : null);
// De tekst van een keuze (vraag, terug of na): die kan afhangen van over wie het gaat (KEUZES[id].wie).
export const tekstVan = (save, id, tekst) => (KEUZES[id].wie ? tekst[KEUZES[id].wie(save)] : tekst);
export const gekozen = (save, id) => save.keuzes?.[id] ?? null;
// mag deze keuze al: het gevecht dat erbij hoort, is gewonnen
// en als die keuze alleen bij een eerdere hoort (als: { bevel: "uitvoeren" }), heb je die zo gemaakt
export const keuzeOpen = (save, id) => Object.hasOwn(KEUZES, id) && Object.entries(KEUZES[id].als ?? {}).every(([k, o]) => save.keuzes?.[k] === o) && (save.voortgang?.[KEUZES[id].gebied] ?? 0) > KEUZES[id].n;
export const goudVoor = (id, optie) => optieVan(id, optie)?.goud ?? 0;
// gaat deze keuze over je volk? (anders: geen meter in beeld)
export const metMeter = (id) => Object.values(KEUZES[id].opties).some((o) => o.schuif);
export const bestaatOptie = (id, optie) => !!optieVan(id, optie);
// de keuze die bij verhaalgevecht n van een gebied hoort (of null)
export const keuzeBij = (gebied, n) => Object.keys(KEUZES).find((id) => KEUZES[id].gebied === gebied && KEUZES[id].n === n) ?? null;
// keuzes die je in dit gebied nog niet maakte, terwijl het gevecht al gewonnen is
export const gemist = (save, gebied) => Object.keys(KEUZES).filter((id) => KEUZES[id].gebied === gebied && keuzeOpen(save, id) && !gekozen(save, id));
// alles wat je nog niet koos, ook in eerdere gebieden: het kamp vraagt die alsnog (schermen/kamp/herinnering.js)
export const alleGemist = (save) => Object.keys(KEUZES).filter((id) => keuzeOpen(save, id) && !gekozen(save, id));

// hoeveel je keuzes onderweg de meter opschuiven
const schuifOnderweg = (save) => Object.entries(save.tocht?.ontmoet ?? {}).reduce((n, [id, o]) => n + ((Object.hasOwn(ONDERWEG, id) && ONDERWEG[id].opties[o]?.schuif) || 0), 0);
export function meter(save) {
  const som = Object.entries(save.keuzes ?? {}).reduce((n, [id, o]) => n + (optieVan(id, o)?.schuif ?? 0), schuifOnderweg(save));
  return Math.max(-METER_MAX, Math.min(METER_MAX, som));
}
// "Germaan +10" / "Romein +5"
export const schuifTekst = (id, optie) => { const s = optieVan(id, optie)?.schuif ?? 0; return s ? `${s < 0 ? "Germaan" : "Romein"} +${Math.abs(s)}` : ""; };

// Bijnamen volgens de meter: de eerste regel waar de meter onder (of op) zit.
const BIJNAMEN = [[-60, "de Rode Bataaf"], [-20, "Wolfshart"], [20, "de Bataaf"], [60, "de Trouwe"], [METER_MAX, "de Romeinse Hond"]];
// Een daad gaat voor de meter: wie steeds spaart of juist doodt, heet daarnaar.
const DADEN = [["de Slachter", { adalbert: "gehoorzamen", gerulf: "afmaken" }], ["de Genadige", { lucius: "laten", gerulf: "laten", brinno: "laten" }]];
export const daad = (save) => DADEN.find(([, K]) => Object.entries(K).every(([id, o]) => save.keuzes?.[id] === o))?.[0] ?? null;
export const bijnaam = (save) => daad(save) ?? BIJNAMEN.find(([tot]) => meter(save) <= tot)[1];
