// Samen overleven op een raidtafel (raidtafel.js): wat er tussen twee golven gebeurt. Na een gewonnen golf is de fase
// "tussen": iedereen kiest een kracht, en zodra ze dat allemaal deden (of de tijd om is) begint de volgende golf. Puur.
//   T.run = { golf, per: { pid: { krachten, hp } } }     hp: welk deel van zijn leven hij heeft
//   T.keus = { pid: [drie krachten] }, T.gekozen = { pid: id }
import { HERSTEL } from "../data/modi/golven.js";
import { KRACHTEN, kansen } from "../data/modi/krachten.js";
import { opstellen, isGolven, Nee } from "./raidtafel.js";

export const TUSSEN_MS = 60_000;          // zo lang heb je om te kiezen (de laatste klappen kijken zit erbij)

// Golf gewonnen? Dan naar de fase "tussen" (geeft true). Wie wegliep, doet niet meer mee.
export function naGolf(T, g, nu = Date.now()) {
  if (!isGolven(T) || T.uitkomst?.winnaar !== "a") return false;
  for (const s of T.spelers) {
    const x = g.s[T.ids[s.pid]], P = T.run.per[s.pid];
    P.hp = Math.min(1, Math.max(0, x.hp) / x.maxHp + HERSTEL);     // wie neerging, staat weer op
  }
  T.spelers = T.spelers.filter((s) => !T.weg?.includes(s.pid));
  T.keus = Object.fromEntries(T.spelers.map((s) => [s.pid, kansen(`${T.lobby}:${T.opzet.seed}:${T.run.golf}:${s.pid}`, T.run.per[s.pid].krachten)]));
  Object.assign(T, { fase: "tussen", gekozen: {}, weg: [], los: [], tot: nu + TUSSEN_MS });
  return true;
}
export function kiesKracht(T, pid, id) {
  if (T.fase !== "tussen" || !T.keus[pid]) throw new Nee("Er valt nu niets te kiezen.");
  if (T.gekozen[pid]) throw new Nee("Je hebt al gekozen.");
  if (!Object.hasOwn(KRACHTEN, id) || !T.keus[pid].includes(id)) throw new Nee("Daar kun je niet uit kiezen.");
  T.gekozen[pid] = id;
}
export const iedereenKoos = (T) => T.fase === "tussen" && T.spelers.length > 0 && T.spelers.every((s) => T.gekozen[s.pid]);

// De volgende golf. Wie niet koos, krijgt de eerste van zijn drie. saves: per pid de save. Geeft het gevecht.
export function volgendeGolf(T, saves, seed, nu = Date.now()) {
  if (T.fase !== "tussen") throw new Nee("De golf is nog bezig.");
  for (const { pid } of T.spelers) T.run.per[pid].krachten.push(T.gekozen[pid] ?? T.keus[pid][0]);
  T.run.golf++; T.keus = null; T.gekozen = null; T.uitkomst = null;
  return opstellen(T, saves, seed, nu);
}
