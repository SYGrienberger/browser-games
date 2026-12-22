// Een andere speler als rij in een lijst (ranglijst, vrienden): zijn gezicht, zijn naam, en of hij er is.
//   spelerRij(s, { nu, tekst?, sub, mijn?, aan?, na?, onclick })   s: zijn kaart van de server; aan: gekozen
import { el, klassen } from "../../kern/dom.js";
import { portret } from "../../kern/podium.js";
import { lijstrij } from "../../ui/onderdelen.js";
import { lookVanSpeler } from "./look.js";

// "online" (het spel staat nu open), "net" (afgelopen 10 minuten), anders hoe lang geleden
function geleden(s, nu) {
  if (s.online) return el("span", { className: "nuactief", textContent: "online" });
  const m = Math.floor((nu - s.t) / 60_000);
  if (m < 10) return el("span", { className: "geleden", textContent: "net" });
  return el("span", { className: "geleden", textContent: m < 60 ? `${m} min` : m < 1440 ? `${Math.floor(m / 60)} u` : `${Math.floor(m / 1440)} d` });
}

// Een strijder als rij: zijn gezicht en een regel eronder. look: voor figuur.js (lookVanSpeler, lookTegen).
export function strijderRij(look, { tekst, sub, na, mijn = false, aan = false, onclick }) {
  const gezicht = el("canvas", { className: "spelerportret" });
  try { portret(gezicht, look(), 20); } catch { /* onbekend uiterlijk: leeg */ }
  return lijstrij({ voor: gezicht, tekst, sub, na, onclick, klas: klassen("spelerrij", mijn && "mijn", aan && "on") });
}
export const spelerRij = (s, { nu, tekst = s.naam, mijn = false, na = geleden(s, nu), ...o }) => strijderRij(() => lookVanSpeler(s, mijn), { tekst, na, mijn, ...o });
