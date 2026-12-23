// Het strijderscherm: jij groot in beeld (rond te draaien) met al je getallen en je uitrusting.
// toonStrijder(scherm) opent het als venster over het podium; ✕ of Esc sluit het.
import { el, vulMet } from "../kern/dom.js";
import { lookSpeler } from "../kern/podium.js";
import { lookExemplaar } from "../spel/winkel.js";
import { exemplaar } from "../spel/inventaris.js";
import { ITEM } from "../data/items.js";
import { draaiFiguur } from "./draaifiguur.js";
import { venster, tabs, volksmeter, itemplaatje } from "./onderdelen.js";
import { meter, bijnaam } from "../spel/keuzes.js";
import { PRESTATIES } from "../data/prestaties.js";
import { strijderStats, uitrustingLijst, levelTekst } from "./stats.js";

// het plaatje van één exemplaar, met zijn eigen kleuren en deuken (een item uit de catalogus mag ook)
export const itemPlaatje = (save) => (x, opties) => {
  if (!x.basis) x = exemplaar(save, x.id);
  return itemplaatje(ITEM[x.basis].slot, lookExemplaar(save, x), opties);
};

export function toonStrijder(scherm, save) {
  const fig = draaiFiguur(lookSpeler(save));
  const rechts = el("div", { className: "stkant" });
  let tab = "getallen";
  const teken = () => vulMet(rechts,
    tabs([["getallen", "Getallen"], ["uitrusting", "Uitrusting"]], tab, (t) => { tab = t; teken(); }),
    tab === "getallen" ? strijderStats(save) : uitrustingLijst(save, itemPlaatje(save)));
  teken();
  const links = el("div", { className: "stfig" }, fig.canvas, el("div", { className: "stinfo" },
    el("b", {}, save.ch.naam), PRESTATIES[save.prestaties.titel] ? el("span", {}, PRESTATIES[save.prestaties.titel].titel) : null, el("span", {}, `${save.winst} gewonnen · ${save.verlies} verloren`), el("small", {}, levelTekst(save)), el("em", {}, "← sleep om te draaien →")), volksmeter({ stand: meter(save), naam: bijnaam(save) }));
  const v = venster(scherm, "JOUW STRIJDER", el("div", { className: "strijdvenster" }, links, rechts));
  v.bijSluiten(fig.stop);
  return v;
}
