// "Wat is er nieuw": de veranderingen in het spel, een zin per stuk (de inhoud: data/nieuws.js).
//   meldNieuws(nieuweling)   op het titelscherm: opent vanzelf als er iets nieuws is, één keer. Wie nog moet beginnen, slaat het over
//   paneel("nieuws")         alles, van nieuw naar oud (Meer → Wat is er nieuw)
import { el, app } from "../kern/dom.js";
import { paneel, registreerPaneel } from "../kern/panelen.js";
import { instelling, zet } from "../kern/instellingen.js";
import { NIEUWS, ongelezen } from "../data/nieuws.js";
import { knop, linkknop, icoon } from "../ui/onderdelen.js";

// Wat je las, hoort bij dit apparaat en niet bij je voortgang: opslaan voor de server geantwoord heeft, zou een nieuwere
// voortgang van een ander apparaat kunnen overschrijven.
const gelezen = () => { if (instelling("nieuws") !== NIEUWS[0].id) zet("nieuws", NIEUWS[0].id); };

const ronde = ({ datum, titel, regels }) => el("section", { className: "romeins nieuwsblok" }, el("h2", { textContent: datum }), el("h3", { textContent: titel }),
  el("ul", {}, ...regels.map(([ic, wat]) => el("li", {}, icoon(ic, 2), el("span", { textContent: wat })))));

registreerPaneel("nieuws", ({ sluit, bijSluiten }, rondes = NIEUWS) => {
  // weggedaan met de knop of Esc is gelezen; verdween hij doordat het scherm eronder opnieuw begon, dan komt hij terug
  const onder = app().firstChild; bijSluiten(() => setTimeout(() => { if (onder?.isConnected) gelezen(); }));
  const lijst = el("div", {}, ...rondes.map(ronde)), eerder = NIEUWS.filter((N) => !rondes.includes(N));
  const meer = eerder.length ? linkknop("Eerdere veranderingen", () => { meer.remove(); lijst.append(...eerder.map(ronde)); }) : null;
  return el("div", { className: "meer nieuws" }, el("div", { className: "meerkop" }, el("div", { className: "vaandelkop", textContent: "NIEUW" })),
    lijst, meer, el("div", { className: "nieuwsvoet" }, knop("Verder", sluit, { hoofd: true, icoon: "zwaard", toets: "enter" })));
});

export function meldNieuws(nieuweling) {
  if (nieuweling) return gelezen();
  const N = ongelezen(instelling("nieuws"));
  if (N.length) paneel("nieuws", N);
}
