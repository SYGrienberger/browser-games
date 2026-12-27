// Schermen registreren zich hier met een naam; andere modules openen ze met ga("kamp") enz.
// Zo hoeven schermen elkaar niet te importeren (geen kringverwijzingen) en kun je er makkelijk
// een toevoegen: maak een bestand in schermen/, roep registreer() aan en importeer het in main.js.

const SCHERMEN = {};
let huidig = "", keer = 0;
const bijWissel = [], wissels = [];

export function registreer(naam, open) { SCHERMEN[naam] = open; }

export function ga(naam, ...args) {
  const open = SCHERMEN[naam];
  if (!open) throw new Error(`Onbekend scherm: ${naam}`);
  for (const f of bijWissel.splice(0)) f();      // opruimen van het vorige scherm
  if (huidig && huidig !== naam) for (const f of wissels) f(naam);
  huidig = naam; keer++;
  window.scrollTo?.(0, 0);
  return open(...args);
}

export const scherm = () => huidig;
// Bij elke wissel naar een ander scherm (niet het eerste, en niet als hetzelfde scherm opnieuw opent): de overgang.
export const bijAnderScherm = (f) => wissels.push(f);
// Iets wat moet stoppen zodra je naar een ander scherm gaat (toetsen, animatielussen…).
export const bijVertrek = (f) => bijWissel.push(f);
// Geeft een functie die true blijft zolang dit scherm open is (ook als je hetzelfde scherm
// opnieuw opent, wordt de oude false). Handig in lange async verhaallijnen.
export function hier() { const mijn = keer; return () => mijn === keer; }
