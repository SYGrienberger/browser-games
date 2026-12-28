// Sneltoetsen. Elke knop kan een toets krijgen: knop("Kaart", f, { toets: "k" }) (ook tegel,
// lijstrij, bordje en de rail). Op een computer staat die toets klein in de hoek van de knop; hij
// werkt overal, maar alleen in het bovenste venster (Meer, het menu ☰, een venster over het
// scherm), en alleen als de knop zichtbaar is en aan staat. Meer toetsen voor één knop mag:
// "enter 1" (de eerste wordt getoond). "?" opent het overzicht (SNELTOETSEN, in Meer).
//
// Het gevecht heeft zijn eigen toetsen (schermen/gevecht/besturing.js, TOETSEN); die laat de HUD alleen zien
// (toonToets), zodat ze niet twee keer werken.
import { el } from "./dom.js";
import { bijVertrek } from "./schermen.js";
import { bovensteLaag } from "../ui/onderdelen/overlaag/overlaag.js";

const NAMEN = { enter: "↵", backspace: "⌫", escape: "Esc", " ": "Spatie", arrowleft: "←", arrowright: "→", arrowup: "↑", arrowdown: "↓", tab: "Tab", pageup: "PgUp", pagedown: "PgDn" };
export const toetsNaam = (t) => NAMEN[String(t).toLowerCase()] ?? String(t).toUpperCase();

// De sneltoets van de zoveelste knop in een rij: 1, 2, 3 … 9.
export const cijferToets = (i) => (i < 9 ? String(i + 1) : null);

// Het kleine labeltje in de hoek (alleen op een computer zichtbaar, zie ui/css/toetsen.css).
export function toonToets(e, label) {
  if (!e || label == null) return e;
  e.querySelector(":scope > kbd.toets")?.remove();
  e.classList.add("met-toets");
  e.append(el("kbd", { className: "toets", textContent: label, ariaHidden: "true" }));
  return e;
}
// Een toets die de knop ook echt indrukt.
export function metToets(e, toets) {
  if (!e || !toets) return e;
  const lijst = String(toets).toLowerCase().split(/\s+/).filter(Boolean);
  e.dataset.toets = lijst.join(" ");
  e.setAttribute("aria-keyshortcuts", lijst.map(toetsNaam).join(" "));
  if (e.title && !/\(toets /.test(e.title)) e.title += ` (toets ${toetsNaam(lijst[0])})`;
  return toonToets(e, toetsNaam(lijst[0]));
}

// Het bovenste venster: daarin zoeken we de knop (anders zou "terug" in Meer ook het kamp verlaten).
const bereik = () => bovensteLaag() ?? document;
const zichtbaar = (b) => !b.disabled && b.getClientRects().length > 0 && getComputedStyle(b).visibility !== "hidden";

// Toetsen voor een heel scherm, zonder knop (bv. ← → door de waren in een winkel). Werkt alleen als
// er geen venster overheen ligt, en stopt vanzelf als je naar een ander scherm gaat.
//   schermToetsen({ arrowleft: () => …, arrowright: () => … })
export function schermToetsen(map) {
  const f = (e) => {
    if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || bereik() !== document) return;
    if (e.target?.closest?.("input, textarea, select, [contenteditable]")) return;
    const g = map[e.key.toLowerCase()];
    if (g) { e.preventDefault(); g(e); }
  };
  addEventListener("keydown", f);
  bijVertrek(() => removeEventListener("keydown", f));
}

let overzicht = null;
// main.js zegt hoe het overzicht opengaat (Meer, bij de sneltoetsen)
export const bijOverzicht = (f) => { overzicht = f; };

addEventListener("keydown", (e) => {
  if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
  const doel = e.target;
  if (doel?.closest?.("input, textarea, select, [contenteditable]")) return;
  const k = e.key.toLowerCase();
  // Enter of spatie op een knop die focus heeft (Tab): die knop gaat voor
  if ((k === "enter" || k === " ") && doel instanceof HTMLElement && doel.matches("button, a")) return;
  if (k === "?" && overzicht) { e.preventDefault(); overzicht(); return; }
  // een melding met voorrang (een uitdaging) gaat voor de knoppen van het scherm eronder
  const alle = [...bereik().querySelectorAll("[data-toets]")].filter((x) => x.dataset.toets.split(" ").includes(k) && zichtbaar(x));
  const b = alle.find((x) => x.closest(".voorrang")) ?? alle[0];
  if (!b) return;
  e.preventDefault();
  b.click();
});

// Het overzicht in Meer: [groep, [[toetsen, wat], …]]
export const SNELTOETSEN = [
  ["Overal", [
    ["Esc", "Menu openen of een venster sluiten"],
    ["⌫", "Terug"],
    ["↵", "De hoofdknop (de rode knop)"],
    ["?", "Dit overzicht"], ["X", "Een tip sluiten"],
    ["Tab ↵", "Elke andere knop: Tab tot hij oplicht, dan Enter"],
  ]],
  ["Kamp", [
    ["↵ K", "Op pad: de kaart van het gebied"], ["R", "Herberg: eten, dranken en je bed"], ["T", "Training"], ["O", "Oefenpop"], ["P", "Prikbord"], ["M", "Makkers, of je moves (bij Training)"],
    ["H", "Smid"], ["N", "Kleermaakster"], ["Z", "Magiewinkel"], ["I", "Strijder"], ["C", "Kisten"], ["U", "Uiterlijk"], ["D", "Logboek"],
    ["S", "Samen"], ["F", "Vrienden"], ["G", "Clan"], ["B", "Raids"], ["L", "Ranglijst"],
  ]],
  ["Strijder", [
    ["I", "Je spullen"], ["L", "Je level en je punten"], ["D", "Details: al je getallen"], ["M", "Andere moves"], ["U", "Uiterlijk"],
  ]],
  ["Clan", [["1–5", "Dorp, kas, leden, logboek, instellingen"], ["A S D F", "Een gebouw bekijken"], ["↵", "Geven, bouwen of bewaren"]]],
  ["Kaart", [["↵", "Verder in het verhaal, of vechten"], ["1–9", "Naar een andere plek"], ["H", "Naar het kamp"], ["K", "De wereldkaart"], ["D", "Logboek"], ["R", "Weglopen of vluchten"], ["E", "Iets eten uit je knapzak"], ["+ −", "In- en uitzoomen"]]],
  ["Winkel en spullen", [
    ["1–9", "Afdelingen, lijsten en filters"], ["↵", "Kopen, aantrekken"], ["V", "Verkopen (winkel)"], ["X", "Verkopen (spullen)"], ["D", "Details van een ding"], ["R", "Repareren"],
    ["+", "Nog een kopen"], ["U", "Uittrekken (uitrusting) of uitdagen (ranglijst)"], ["B", "Trek het beste aan (uitrusting)"], ["H", "Naar het kamp"],
  ]],
  ["Gevecht", [
    ["A D ← →", "Een stap terug of vooruit"], ["Q E", "Rennen (tot 3 vakken)"], ["1 2 3", "Snel, normaal, zwaar aanvallen"],
    ["4–9", "Je moves en spreuken"], ["F", "Schoppen"], ["T", "Schieten of gooien (je afstandswapen)"], ["S", "Verdedigen"], ["W", "Uitdagen"], ["R", "Rusten"], ["I", "Je tasje: dranken en runenstenen"], ["P", "Meteen je gewone geneesdrank"],
    ["L", "Het veld: wat er gebeurde en hoe iedereen ervoor staat"], ["Tab", "Ander doelwit"], ["Z", "Ergens anders op mikken"], ["G", "Een bondgenoot dekken"], ["H", "Een bondgenoot overeind helpen"], ["C", "Iets roepen (raid)"], ["V", "Gewoon of dubbel tempo"], ["Spatie", "Verteller: verder"], ["O", "Overslaan; in het gevecht: de camera draait vanzelf of niet"], [", .", "Zelf om het gevecht heen draaien"],
  ]],
  ["Na een gevecht", [["↵", "De hoofdknop"], ["K", "Naar de kaart"], ["H", "Naar het kamp"], ["1 2 3", "De andere knoppen"]]],
  ["Titel en uiterlijk", [["↵", "Starten of klaar"], ["M", "Meer"], ["R", "Willekeurig uiterlijk"], ["K", "Met of zonder kleding"]]],
];
