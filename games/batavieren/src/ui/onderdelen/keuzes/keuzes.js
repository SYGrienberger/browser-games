import { el, klassen } from "../../../kern/dom.js";
import { drukknop } from "../knop/knop.js";

// Een rij keuzeknoppen waarvan er één aan staat: lijst [[id, tekst], …] of [{ id, tekst, titel, dicht }]
// (dicht: nog niet te kiezen, met de titel eronder); kies(id) bij klikken. tabs() is hetzelfde, als tabbladen bovenin een paneel of venster.
const alsKeuze = (k) => (Array.isArray(k) ? { id: k[0], tekst: k[1] } : k);
export const keuzes = (lijst, actief, kies, klas = "chips") => el("div", { className: klas }, ...lijst.map(alsKeuze).map(({ id, tekst, titel, dicht = false }) =>
  drukknop({ titel: titel ?? "", klas: id === actief ? "on" : "", uit: dicht, onclick: () => kies(id) }, tekst, dicht && titel ? el("small", { textContent: titel }) : null)));
export const tabs = (lijst, actief, kies) => keuzes(lijst, actief, kies, "tabs");

// Kleurstalen: vierkantjes in een kleur. waarde(kleur, i) is wat kies() krijgt (standaard de index).
export const stalen = (kleuren, actief, kies, waarde = (c, i) => i) => el("div", { className: "chips" }, ...kleuren.map((c, i) => {
  const w = waarde(c, i);
  return drukknop({ klas: klassen("sw", w === actief && "on"), titel: `Kleur ${i + 1}`, onclick: () => kies(w), stijl: { background: c } });
}));
