import { el, klassen } from "../../../kern/dom.js";
import { metToets, toonToets } from "../../../kern/toetsen.js";
import { icoon } from "../../pixel.js";

// De basis van alles wat je kunt aantikken. Elke knop in het spel komt hiervandaan, zodat tooltip,
// sneltoets en schermlezer overal hetzelfde werken. Kies liever een onderdeel hieronder (knop, tegel,
// vak …); een vorm die nog niet bestaat, wordt een nieuw onderdeel in een eigen map.
//   toets: een sneltoets die de knop indrukt; label: alleen het tekentje tonen (het gevecht leest zijn
//   eigen toetsen); stil: de tik gaat niet door naar wat eronder ligt; stijl: { "--z": kleur, left: … }
export function drukknop({ klas = "", titel = "", onclick = null, toets = null, label = null, uit = false, stil = false, stijl = null, naam = null } = {}, ...kids) {
  const b = el("button", { type: "button", className: klas, title: titel, disabled: uit, onclick: stil && onclick ? (e) => { e.stopPropagation(); onclick(e); } : onclick }, ...kids);
  if (naam) b.ariaLabel = naam;
  for (const [k, v] of Object.entries(stijl ?? {})) if (v != null) b.style.setProperty(k, v);
  return label ? toonToets(b, label) : metToets(b, toets);
}

// knop("Training", fn, { icoon: "vuist", hoofd: true, sub: "niveau 3" })
//   stapel: het icoon boven de naam (balken met veel knoppen). Een knop heeft altijd een naam in beeld; alleen
//   het ✕ van een venster is een los icoon (zonder tekst wordt hij vierkant).
// spiegel: het icoon omgedraaid (een pijl naar links wordt een pijl naar rechts)
// sub: een regel eronder, tekst of een element (volkskant)
// toets: een sneltoets ("k", "enter", "backspace"; meer mag: "enter 1"), zie kern/toetsen.js
export function knop(tekst, onclick, { icoon: ic = null, hoofd = false, klas = "", titel = "", sub = null, uit = false, aan = false, stapel = false, spiegel = false, toets = null } = {}) {
  return drukknop({ klas: klassen("knop", hoofd && "hoofd", aan && "on", ic && !tekst && "vierkant", stapel && "stapel", klas), titel: titel || tekst || "", onclick, uit, toets },
    ic ? icoon(ic, 2, { flip: spiegel }) : null,
    tekst ? el("span", {}, tekst, sub ? el("small", {}, sub) : null) : null);
}
export const terugKnop = (onclick, titel = "Terug") => knop("Terug", onclick, { icoon: "terug", stapel: true, titel, klas: "terug", toets: "backspace" });

// Een verteld stuk overslaan. klein: op het podium zelf (tijdens een gevecht), anders rechtsboven in de balk.
export const overslaanKnop = (onclick, { klein = false } = {}) => (klein
  ? drukknop({ klas: "overslaan", onclick, toets: "o" }, "Overslaan ⏭")
  : knop("Overslaan", onclick, { klas: "overslaan", toets: "o" }));

// Een knop die eruitziet als een link in de tekst.
export const linkknop = (tekst, onclick) => drukknop({ klas: "link", onclick }, tekst);
