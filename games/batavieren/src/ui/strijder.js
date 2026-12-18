// Het strijderscherm: jij groot in beeld (rond te draaien) met al je getallen en je uitrusting.
// toonStrijder(scherm) opent het als venster over het podium; ✕ of Esc sluit het.
import { el, esc } from "../kern/dom.js";
import { lookSpeler } from "../kern/podium.js";
import { lookExemplaar } from "../spel/winkel.js";
import { exemplaar } from "../spel/inventaris.js";
import { ITEM } from "../data/items.js";
import { draaiFiguur } from "./draaifiguur.js";
import { draaitafel } from "./draaitafel.js";
import { venster, tabs } from "./onderdelen.js";
import { strijderStats, uitrustingLijst, trainingTekst } from "./stats.js";

// het plaatje van één exemplaar, met zijn eigen kleuren en deuken (een item uit de catalogus mag ook)
export const itemPlaatje = (save) => (doek, x, opties) => {
  if (!x.basis) x = exemplaar(save, x.id);
  return draaitafel(doek, ITEM[x.basis].slot, lookExemplaar(save, x), opties);
};

export function toonStrijder(scherm, save) {
  const fig = draaiFiguur(lookSpeler(save));
  const rechts = el("div", { className: "stkant" });
  let tab = "getallen";
  const teken = () => rechts.replaceChildren(
    tabs([["getallen", "Getallen"], ["uitrusting", "Uitrusting"]], tab, (t) => { tab = t; teken(); }),
    tab === "getallen" ? strijderStats(save) : uitrustingLijst(save, itemPlaatje(save)));
  teken();
  const links = el("div", { className: "stfig" }, fig.canvas, el("div", { className: "stinfo", innerHTML:
    `<b>${esc(save.ch.naam)}</b><span>${save.winst} gewonnen · ${save.verlies} verloren</span><small>Training: ${esc(trainingTekst(save))}</small><em>← sleep om te draaien →</em>` }));
  const v = venster(scherm, "JOUW STRIJDER", el("div", { className: "strijdvenster" }, links, rechts));
  v.bijSluiten(fig.stop);
  return v;
}
