// Schermen registreren zich hier met een naam; andere modules openen ze met ga("kamp") enz.
// Zo hoeven schermen elkaar niet te importeren (geen kringverwijzingen) en kun je er makkelijk
// een toevoegen: maak een bestand in schermen/, roep registreer() aan en importeer het in main.js.

const SCHERMEN = {};
let huidig = "", keer = 0;
const bijWissel = [];

export function registreer(naam, open) { SCHERMEN[naam] = open; }

export function ga(naam, ...args) {
  const open = SCHERMEN[naam];
  if (!open) throw new Error(`Onbekend scherm: ${naam}`);
  for (const f of bijWissel.splice(0)) f();      // opruimen van het vorige scherm
  huidig = naam; keer++;
  window.scrollTo?.(0, 0);
  return open(...args);
}

export const scherm = () => huidig;
// Iets wat moet stoppen zodra je naar een ander scherm gaat (toetsen, animatielussen…).
export const bijVertrek = (f) => bijWissel.push(f);
// Geeft een functie die true blijft zolang dit scherm open is (ook als je hetzelfde scherm
// opnieuw opent, wordt de oude false). Handig in lange async verhaallijnen.
export function hier() { const mijn = keer; return () => mijn === keer; }

// Panelen: een venster óver het huidige scherm (zoals Meer tijdens een gevecht), zodat je
// daarna gewoon verder kunt waar je was. paneel(naam) opent het; het paneel sluit zichzelf.
const PANELEN = {};
export function registreerPaneel(naam, maak) { PANELEN[naam] = maak; }
export function paneel(naam, ...args) {
  const laag = document.createElement("div");
  laag.className = "paneellaag";
  const sluit = () => { laag.remove(); removeEventListener("keydown", esc, true); };
  const esc = (e) => { if (e.key === "Escape") { e.preventDefault(); e.stopImmediatePropagation(); sluit(); } };
  addEventListener("keydown", esc, true);
  laag.append(PANELEN[naam]({ sluit }, ...args));
  for (const t of ["click", "pointerdown"]) laag.addEventListener(t, (e) => e.stopPropagation());
  bijWissel.push(sluit);
  document.body.append(laag);
  return sluit;
}
