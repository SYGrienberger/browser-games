// Panelen: een hele pagina óver het huidige scherm (zoals Meer tijdens een gevecht), zodat je daarna
// gewoon verder kunt waar je was. paneel(naam) opent het en geeft een functie die het sluit.
import { overlaag } from "../ui/onderdelen/overlaag/overlaag.js";

const PANELEN = {};
export function registreerPaneel(naam, maak) { PANELEN[naam] = maak; }
export function paneel(naam, ...args) {
  const L = overlaag(document.body, { klas: "paneellaag" });
  L.el.append(PANELEN[naam]({ sluit: L.sluit, bijSluiten: L.bijSluiten }, ...args));
  return L.sluit;
}
