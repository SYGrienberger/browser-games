// Het menu op het podium (knop ☰ bovenin beeld): geluid en stemmen aan/uit, en wat het scherm
// zelf aanbiedt (bv. "Opgeven" tijdens een gevecht). Esc opent en sluit het ook.
import { el } from "./dom.js";
import { paneel, bijVertrek } from "./schermen.js";
import { instelling, zet } from "./instellingen.js";
import { knop as maakKnop, schakelaar } from "../ui/onderdelen.js";
import { isApp, kanVolledig, isVolledig, volledigScherm, volledigSchermUitleg } from "./app.js";
import { toonToets } from "./toetsen.js";

// Meer opent als venster over het spel: daarna ben je gewoon terug waar je was.
// acties: [[tekst, functie, gevaarlijk?], …] of een functie die die lijst geeft (bij openen)
// plek: waar de menuknop komt (de zone rechtsboven); zonder plek staat hij op het podium.
export function podiumMenu(stage, acties = [], plek = null) {
  const knop = el("button", { className: "menuknop", title: "Menu (Esc)", innerHTML: "<i></i><i></i><i></i>" });
  const kaart = el("div", { className: "pauzekaart" });
  const laag = el("div", { className: "pauze" }, kaart);
  const stop = (e) => e.stopPropagation();          // tikken in het menu gaat niet door naar de verteller
  for (const t of ["click", "pointerdown"]) { laag.addEventListener(t, stop); knop.addEventListener(t, stop); }
  laag.addEventListener("click", (e) => { if (e.target === laag) dicht(); });

  const rij = (tekst, lees, zet) => el("div", { className: "pauzerij" }, el("span", { textContent: tekst }), schakelaar(lees, zet));
  const schakel = (k, tekst) => rij(tekst, () => instelling(k), (v) => zet(k, v));
  const volledig = () => rij("Volledig scherm", isVolledig, volledigScherm);   // telefoon of tablet waar dat kan
  function open() {
    const lijst = (typeof acties === "function" ? acties() : acties).filter(Boolean);
    kaart.replaceChildren(...[
      el("div", { className: "pauzekop", textContent: "MENU" }),
      schakel("geluid", "Geluid"), schakel("stemmen", "Stemmen"),
      isApp && kanVolledig() ? volledig() : null,
      isApp && volledigSchermUitleg() ? el("p", { className: "pauzeuitleg", textContent: volledigSchermUitleg() }) : null,
      el("div", { className: "pauzeknoppen" },
        maakKnop("Verder", dicht, { hoofd: true }),
        ...lijst.map(([tekst, f, gevaar]) => maakKnop(tekst, () => { dicht(); f(); }, { klas: gevaar ? "gevaar" : "" })),
        maakKnop("Meer: uitleg, voortgang", () => paneel("meer"), { toets: "m" }),
        maakKnop("Sneltoetsen", () => paneel("meer", "toetsen"), { toets: "?", klas: "toetsknop" }))].filter(Boolean));
    // het menu ligt over het hele scherm (gewone pixels), niet op het podium: zo blijft het leesbaar
    stage.parentElement.append(laag); stage.parentElement.classList.add("pauzeert");
  }
  function dicht() { laag.remove(); stage.parentElement?.classList.remove("pauzeert"); }
  knop.onclick = () => (laag.isConnected ? dicht() : open());
  const esc = (e) => { if (e.key === "Escape") { e.preventDefault(); knop.onclick(); } };
  addEventListener("keydown", esc);
  bijVertrek(() => removeEventListener("keydown", esc));
  toonToets(knop, "Esc");
  (plek ?? stage).append(knop);
  if (plek) knop.classList.add("knop", "vierkant");
  return { open, dicht, isOpen: () => laag.isConnected };
}
