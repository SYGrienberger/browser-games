import { el, klassen } from "../../../kern/dom.js";
import { icoon } from "../../pixel.js";
import { drukknop } from "../knop/knop.js";

// Een vierkant vakje met een ding erin (de tas, wat je draagt). beeld: een canvas of icoon; hoek: iets
// linksonder; niveau: rechtsboven (een getal: +3; tekst: zoals het er staat); kleur: de rand; schaduw: alleen de vorm.
// oordeel: een groene + (1) of rode − (−1) rechtsonder; vink: aangevinkt (verkopen). Zonder onclick is het een lege plek.
export const vak = ({ beeld = null, hoek = null, niveau = null, kleur = null, leeg = false, gekozen = false, past = false, schaduw = false, oordeel = 0, vink = false, titel = "", onclick = null } = {}) => {
  const klas = klassen("cel", leeg && "leeg", gekozen && "gekozen", past && "past", schaduw && "schaduw");
  const kids = [beeld, hoek, niveau ? el("span", { className: "celniv", textContent: typeof niveau === "string" ? niveau : `+${niveau}` }) : null,
    oordeel ? el("span", { className: klassen("celoordeel", oordeel > 0 ? "plus" : "min"), textContent: oordeel > 0 ? "+" : "−" }) : null, vink ? el("span", { className: "celvink", textContent: "✓" }) : null];
  return onclick ? drukknop({ klas, titel, onclick, stijl: { "--z": kleur } }, ...kids) : el("div", { className: klas, title: titel }, ...kids);
};
// Het raster met vakjes (de tas).
export const vakken = (...k) => el("div", { className: "tas" }, ...k);
// De belangrijkste waarde van een ding, voor de hoek: vakwaarde("zwaard", "12", "Schade").
export const vakwaarde = (ic, tekst, uitleg = "") => el("span", { className: "celwaarde", title: uitleg }, icoon(ic, 1), tekst);
