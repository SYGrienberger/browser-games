// Het menu op het podium (knop ☰ bovenin beeld): geluid en stemmen aan/uit, en wat het scherm
// zelf aanbiedt (bv. "Opgeven" tijdens een gevecht). Esc opent en sluit het ook.
import { el } from "./dom.js";
import { paneel, bijVertrek } from "./schermen.js";
import { instelling, zet } from "./instellingen.js";

// Meer opent als venster over het spel: daarna ben je gewoon terug waar je was.
// acties: [[tekst, functie, gevaarlijk?], …] of een functie die die lijst geeft (bij openen)
export function podiumMenu(stage, acties = []) {
  const knop = el("button", { className: "menuknop", title: "Menu (Esc)", innerHTML: "<i></i><i></i><i></i>" });
  const kaart = el("div", { className: "pauzekaart" });
  const laag = el("div", { className: "pauze" }, kaart);
  const stop = (e) => e.stopPropagation();          // tikken in het menu gaat niet door naar de verteller
  for (const t of ["click", "pointerdown"]) { laag.addEventListener(t, stop); knop.addEventListener(t, stop); }
  laag.addEventListener("click", (e) => { if (e.target === laag) dicht(); });

  const schakel = (k, tekst) => {
    const s = el("button", { className: `schakel${instelling(k) ? " aan" : ""}`, onclick: () => { zet(k, !instelling(k)); s.classList.toggle("aan", instelling(k)); } }, el("i"));
    return el("div", { className: "pauzerij" }, el("span", { textContent: tekst }), s);
  };
  function open() {
    const lijst = (typeof acties === "function" ? acties() : acties).filter(Boolean);
    kaart.replaceChildren(
      el("div", { className: "pauzekop", textContent: "MENU" }),
      schakel("geluid", "Geluid"), schakel("stemmen", "Stemmen"),
      el("div", { className: "pauzeknoppen" },
        el("button", { className: "hoofd", textContent: "Verder", onclick: dicht }),
        ...lijst.map(([tekst, f, gevaar]) => el("button", { className: gevaar ? "gevaar" : "", textContent: tekst, onclick: () => { dicht(); f(); } })),
        el("button", { textContent: "☰ Meer", onclick: () => paneel("meer") })));
    stage.append(laag); stage.parentElement?.classList.add("pauzeert");
  }
  function dicht() { laag.remove(); stage.parentElement?.classList.remove("pauzeert"); }
  knop.onclick = () => (laag.isConnected ? dicht() : open());
  const esc = (e) => { if (e.key === "Escape") { e.preventDefault(); knop.onclick(); } };
  addEventListener("keydown", esc);
  bijVertrek(() => removeEventListener("keydown", esc));
  stage.append(knop);
  return { open, dicht, isOpen: () => laag.isConnected };
}
