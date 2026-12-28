// Het menu op het podium (knop ☰ bovenin beeld): geluid en stemmen aan/uit, en wat het scherm
// zelf aanbiedt (bv. "Opgeven" tijdens een gevecht). Esc opent en sluit het ook.
import { el } from "./dom.js";
import { bijVertrek } from "./schermen.js";
import { paneel } from "./panelen.js";
import { instelling, zet } from "./instellingen.js";
import { knop as maakKnop, menuKnop, schakelaar, instelrij, menukaart, menuknoppen } from "../ui/onderdelen.js";
import { isApp, kanVolledig, isVolledig, volledigScherm, volledigSchermUitleg } from "./app.js";

// Meer opent als venster over het spel: daarna ben je gewoon terug waar je was.
// acties: [[tekst, functie, gevaarlijk?], …] of een functie die die lijst geeft (bij openen)
// plek: waar de menuknop komt (de zone rechtsboven); zonder plek staat hij op het podium.
export function podiumMenu(stage, acties = [], plek = null) {
  let kaart = null;
  const isOpen = () => !!kaart?.el.isConnected, dicht = () => kaart?.sluit();
  const knop = menuKnop(() => (isOpen() ? dicht() : open()), { klas: plek ? "knop stapel" : "", label: "Esc" });
  for (const t of ["click", "pointerdown"]) knop.addEventListener(t, (e) => e.stopPropagation());   // niet door naar de verteller

  const schakel = (k, tekst) => instelrij(tekst, schakelaar(() => instelling(k), (v) => zet(k, v)));
  function open() {
    const lijst = (typeof acties === "function" ? acties() : acties).filter(Boolean);
    // het menu ligt over het hele scherm (gewone pixels), niet op het podium: zo blijft het leesbaar
    const ouder = stage.parentElement;
    kaart = menukaart(ouder, "MENU",
      schakel("geluid", "Geluid"), schakel("stemmen", "Stemmen"), schakel("ondertitels", "Tekst bij stemmen"), schakel("mooi", "Filmeffecten"),
      isApp && kanVolledig() ? instelrij("Volledig scherm", schakelaar(isVolledig, volledigScherm)) : null,   // telefoon of tablet waar dat kan
      isApp && volledigSchermUitleg() ? el("p", { className: "pauzeuitleg", textContent: volledigSchermUitleg() }) : null,
      menuknoppen(
        maakKnop("Verder", dicht, { hoofd: true }),
        ...lijst.map(([tekst, f, gevaar]) => maakKnop(tekst, () => { dicht(); f(); }, { klas: gevaar ? "gevaar" : "" })),
        maakKnop("Meer: uitleg, voortgang", () => paneel("meer"), { toets: "m" }),
        maakKnop("Sneltoetsen", () => paneel("meer", "toetsen"), { toets: "?", klas: "toetsknop" })));
    ouder.classList.add("pauzeert");
    kaart.bijSluiten(() => ouder.classList.remove("pauzeert"));
  }
  // Esc opent het menu; dichtdoen regelt de overlaag zelf
  const esc = (e) => { if (e.key === "Escape") { e.preventDefault(); knop.click(); } };
  addEventListener("keydown", esc);
  bijVertrek(() => removeEventListener("keydown", esc));
  (plek ?? stage).append(knop);
  return { open, dicht, isOpen };
}
