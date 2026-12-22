// De houten balk bovenin voor een scherm zonder podium (karaktermaker, Meer): dezelfde
// navigatie als op de andere schermen staand: terug, titel, je geld en het menu ☰.
// Alleen staand zichtbaar (ui/css/pult.css: .kopbalk); liggend heeft zo'n scherm zijn eigen knoppen.
//   pagina.prepend(kopbalk({ terug: () => ga("kamp"), titel: "UITERLIJK", sub: "Sjoerd" }))
import { el } from "../kern/dom.js";
import { save } from "../kern/opslag.js";
import { podiumMenu } from "../kern/menu.js";
import { titelbord, terugKnop, geld } from "./onderdelen.js";

export function kopbalk({ terug = null, titel, sub = null, metGeld = true, menu = [] }) {
  // het menu legt zijn venster over het hele scherm: in een vaste laag, niet in de (scrollende) pagina
  const anker = el("div"), laag = el("div", { className: "kopbalk-laag" }, anker);
  const rechts = el("div", { className: "kopbalk-rechts" });
  const balk = el("div", { className: "staandbalk kopbalk" },
    terug ? terugKnop(terug) : null,
    titelbord(titel, sub),
    metGeld && save?.ch ? geld(save) : null,
    rechts, laag);
  podiumMenu(anker, menu, rechts);
  return balk;
}
