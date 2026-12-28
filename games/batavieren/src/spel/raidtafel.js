// De raidtafel: het verloop van een raid, zonder netwerk. worker/raid.js zet er de verbindingen
// omheen (één Durable Object per raid); scripts/check.js test hem los.
//
// Een tafel (T) is gewone data, zodat de server hem kan bewaren:
//   { raid, lobby, fase: "lobby" | "gevecht" | "tussen" | "klaar", spelers: [{ pid, naam, lv }], host,
//     opzet, bron, log, ids: { pid: strijder-id }, tot (tijd waarop de speler aan zet moet zijn), uitkomst,
//     los: [pid] (verbinding kwijt: korter wachten), weg: [pid] (weggelopen: de computer vecht voor hem) }
// Het gevecht zelf (g) bewaren we niet: dat is altijd opnieuw te maken uit opzet en log.
//
// Elke actie, ook die van de computer, komt in de log. De spelers krijgen de log en spelen hem
// in dezelfde volgorde na: zo ziet iedereen precies hetzelfde gevecht.
import { TAFELS as RAIDS } from "../data/raids.js";
import { deelVan, daden } from "../data/gevechten.js";
import { raidOpzet, SPELER_IDS, DUEL_IDS } from "../data/modi/raid.regels.js";
import { doe, aanZet } from "./strijd.js";
import { kiesActie } from "./ai.js";
import { leegStijl, noteer } from "./speelstijl.js";
import { speelNa, MAX_ACTIES } from "./naspel.js";

export const BEURT_MS = 30_000;          // zo lang heb je voor een zet; daarna verdedig je vanzelf
export const WEG_MS = 8_000;             // als je de verbinding kwijt bent, wachten we korter
// tijd om te kijken: zolang duurt het in beeld ongeveer voor je echt aan de beurt bent
export const KIJK = { begin: 10_000, actie: 1_800, max: 20_000 };

export class Nee extends Error {}

// alleen: (optioneel) de pids die erin mogen (een tweegevecht: wie uitdaagt en wie uitgedaagd is)
export const nieuweTafel = (raid, lobby, { alleen = null } = {}) => {
  if (!RAIDS[raid]) throw new Nee("Die raid bestaat niet.");
  return { raid, lobby, fase: "lobby", spelers: [], host: null, log: [], alleen };
};
export const isDuel = (T) => !!RAIDS[T.raid]?.duel;
export const isGolven = (T) => !!RAIDS[T.raid]?.golven;       // samen overleven: wat er tussen de golven gebeurt, staat in golftafel.js
// een tweegevecht begint vanzelf zodra beide spelers er zijn
export const klaarVoorStart = (T) => isDuel(T) && T.fase === "lobby" && T.spelers.length === 2;

// Iemand komt erbij (in de lobby). Een speler die er al is, mag gewoon terugkomen.
// lv: zijn level, zodat de lobby laat zien op welk level jullie samen vechten (spel/gelijk.js).
export function erbij(T, pid, naam, lv = null) {
  if (T.spelers.some((s) => s.pid === pid)) return;
  if (T.fase !== "lobby") throw new Nee("Deze raid is al begonnen.");
  if (T.alleen && !T.alleen.includes(pid)) throw new Nee("Deze uitdaging is niet voor jou.");
  if (T.spelers.length >= RAIDS[T.raid].max) throw new Nee("Deze raid is vol.");
  T.spelers.push({ pid, naam, lv });
  T.host ??= pid;
}

// Iemand gaat weg (alleen in de lobby of tussen twee golven; in een gevecht blijf je meedoen, de tijd loopt dan door).
export function eraf(T, pid) {
  if (T.fase !== "lobby" && T.fase !== "tussen") return;
  T.spelers = T.spelers.filter((s) => s.pid !== pid);
  if (T.host === pid) T.host = T.spelers[0]?.pid ?? null;
}

// De host begint. saves: per pid de save van die speler.
export function begin(T, pid, saves, seed, nu = Date.now()) {
  if (T.fase !== "lobby") throw new Nee("De raid is al begonnen.");
  if (pid !== T.host) throw new Nee("Alleen wie de raid maakte, kan beginnen.");
  if (T.spelers.length < RAIDS[T.raid].min) throw new Nee(`Er zijn minstens ${RAIDS[T.raid].min} spelers nodig.`);
  if (isGolven(T)) T.run = { golf: 1, per: Object.fromEntries(T.spelers.map((s) => [s.pid, { krachten: [], hp: 1 }])) };
  return opstellen(T, saves, seed, nu);
}
// Het gevecht klaarzetten (een raid, of de volgende golf) en laten beginnen.
export function opstellen(T, saves, seed, nu) {
  const run = T.run && { golf: T.run.golf, per: T.spelers.map((s) => T.run.per[s.pid]) };
  const { opzet, bron, gebied } = raidOpzet(T.raid, T.spelers.map((s) => saves[s.pid]), seed, run);
  Object.assign(T, { fase: "gevecht", gebied: gebied ?? RAIDS[T.raid].gebied, opzet, bron, log: [], ids: Object.fromEntries(T.spelers.map((s, i) => [s.pid, (isDuel(T) ? DUEL_IDS : SPELER_IDS)[i]])) });
  const g = gevechtVan(T);
  draai(T, g, nu, KIJK.begin);
  return g;
}

// Het gevecht zoals het nu staat (de log is van de server zelf: alles naspelen zoals het ging).
export function gevechtVan(T) {
  const g = speelNa(T.opzet, T.log);
  if (g.fout) throw new Error(`raidlog klopt niet: ${g.fout}`);
  return g;
}

// Wie (pid) er aan zet is, of null (de computer, of het gevecht is klaar).
export function wieAanZet(T, g) {
  if (g.klaar) return null;
  const id = aanZet(g).id;
  return Object.keys(T.ids).find((p) => T.ids[p] === id) ?? null;
}

// Laat de computer zetten tot er een speler aan zet is (of het gevecht klaar is).
// Wie wegliep uit een raid, wordt ook door de computer bestuurd, zolang er nog iemand meekijkt.
function draai(T, g, nu, kijk = 0) {
  const voor = g.log.length;
  const vanzelf = () => { const pid = wieAanZet(T, g); return !pid || (isWeg(T, pid) && T.spelers.some((s) => !isWeg(T, s.pid) && !T.los?.includes(s.pid))); };
  while (!g.klaar && g.log.length < MAX_ACTIES && vanzelf()) doe(g, kiesActie(g, aanZet(g).id));
  kijk = Math.min(KIJK.max, kijk + (g.log.length - voor) * KIJK.actie);
  T.log = g.log;
  if (g.klaar || g.log.length >= MAX_ACTIES) { T.fase = "klaar"; T.uitkomst = { winnaar: g.klaar || null }; T.tot = null; }
  else T.tot = nu + (T.los?.includes(wieAanZet(T, g)) ? WEG_MS : BEURT_MS + kijk);
}

const isWeg = (T, pid) => !isDuel(T) && !!T.weg?.includes(pid);
const met = (lijst, pid) => [...new Set([...(lijst ?? []), pid])];
// De verbinding van een speler viel weg: is hij aan zet, dan wachten we nog maar even.
export function los(T, g, pid, nu = Date.now()) {
  if (T.fase !== "gevecht" || !T.ids?.[pid]) return;
  T.los = met(T.los, pid);
  if (wieAanZet(T, g) === pid) T.tot = Math.min(T.tot, nu + WEG_MS);
}
// Een speler is er weer: hij bestuurt zijn strijder weer zelf.
export function terug(T, pid) { for (const k of ["los", "weg"]) if (T[k]) T[k] = T[k].filter((p) => p !== pid); }
// Een speler loopt weg uit een raid: de computer neemt het over. Geeft de nieuwe acties.
export function loopWeg(T, g, pid, nu = Date.now()) {
  if (T.fase !== "gevecht" || isDuel(T) || !T.ids?.[pid]) return [];
  T.weg = met(T.weg, pid);
  const vanaf = g.log.length;
  if (wieAanZet(T, g) === pid) draai(T, g, nu);
  return g.log.slice(vanaf);
}

// Een speler doet een zet. Geeft de acties die erbij kwamen (de zet en wat de computer daarna deed).
export function zet(T, g, pid, actie, nu = Date.now()) {
  if (T.fase !== "gevecht") throw new Nee("Er is geen gevecht bezig.");
  if (wieAanZet(T, g) !== pid) throw new Nee("Je bent niet aan de beurt.");
  const vanaf = g.log.length;
  doe(g, { type: String(actie?.type ?? "verdedig"), ...(typeof actie?.doel === "string" ? { doel: actie.doel } : {}), ...(typeof actie?.zone === "string" ? { zone: actie.zone } : {}) });
  draai(T, g, nu);
  return g.log.slice(vanaf);
}

// De tijd is om: de speler aan zet verdedigt vanzelf. Geeft de nieuwe acties (of [] als het nog niet zover is).
export function tijdOm(T, g, nu = Date.now()) {
  const pid = wieAanZet(T, g);
  if (T.fase !== "gevecht" || !pid || nu < T.tot) return [];
  // verbinding kwijt in een raid: vanaf nu vecht de computer voor hem, tot hij terug is
  if (T.los?.includes(pid) && !isDuel(T)) T.weg = met(T.weg, pid);
  return zet(T, g, pid, isWeg(T, pid) ? kiesActie(g, aanZet(g).id) : { type: "verdedig" }, nu);
}

// Hoe het afliep voor speler pid (zijn team won of niet).
export function uitkomstVoor(T, g, pid) {
  const team = T.opzet.strijders.find((x) => x.id === T.ids[pid])?.team, winnaar = T.uitkomst?.winnaar;
  return { klaar: !!winnaar, gewonnen: !!winnaar && team === winnaar, deel: deelVan(g, team), opgegeven: T.uitkomst?.opgever === pid, ...(T.run ? { golf: T.run.golf } : {}), ...daden(g, g.s[T.ids[pid]]) };
}

// Hoe speler pid in dit gevecht speelde (voor zijn ghost: speelstijl.js). null: hij liep weg, de computer speelde.
export function stijlVan(T, pid) {
  if (isWeg(T, pid)) return null;
  const stijl = leegStijl();
  speelNa(T.opzet, T.log, { kijk: (g, ik, a) => { if (ik.id === T.ids[pid]) noteer(stijl, g, ik, a); } });
  return stijl;
}

// Wat iedereen mag weten (zonder de saves en de interne gegevens). nu: zo weet het spel hoelang het nog
// tot tot is, ook als zijn klok anders loopt. plannen: wat de vijanden van plan lijken (spel/ai.js).
const plannen = (g) => Object.fromEntries(Object.values(g?.s ?? {}).filter((x) => x.plan && x.hp > 0).map((x) => [x.id, { toon: x.plan.toon, doel: x.plan.doel, zone: x.plan.zone }]));
export const openbaar = (T, g = null, nu = Date.now()) => ({ nu, plannen: plannen(g), weg: (T.weg ?? []).map((p) => T.ids[p]),
  ...(T.run ? { golf: T.run.golf, per: T.run.per, keus: T.keus ?? null, gekozen: T.gekozen ?? null } : {}),
  raid: T.raid, gebied: T.gebied ?? RAIDS[T.raid].gebied, duel: isDuel(T), lobby: T.lobby, fase: T.fase, host: T.host, spelers: T.spelers.map((s) => ({ pid: s.pid, naam: s.naam, lv: s.lv ?? null, id: T.ids?.[s.pid] ?? null })), tot: T.tot ?? null });
