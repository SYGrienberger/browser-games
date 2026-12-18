// Het strijderscherm: jij groot in beeld (rond te draaien) met al je getallen en je uitrusting.
// toonStrijder(scherm) opent het als venster over het podium; ✕ of Esc sluit het.
import { el, esc } from "../kern/dom.js";
import { lookSpeler } from "../kern/podium.js";
import { uitrustingLook, schadeVan } from "../spel/winkel.js";
import { draaiFiguur } from "./draaifiguur.js";
import { draaitafel } from "./draaitafel.js";
import { venster, tabs } from "./onderdelen.js";
import { strijderStats, uitrustingLijst, trainingTekst } from "./stats.js";

// het plaatje van één item zoals jij het draagt (met jouw kleuren)
export const itemPlaatje = (save) => (doek, it, opties) => draaitafel(doek, it.slot, uitrustingLook({ [it.slot]: it.id }, save.verf, (id) => schadeVan(save, id))[it.slot], opties);

export function toonStrijder(scherm, save) {
  const fig = draaiFiguur(lookSpeler(save));
  const rechts = el("div", { className: "stkant" });
  let tab = "getallen";
  const teken = () => rechts.replaceChildren(
    tabs([["getallen", "Getallen"], ["uitrusting", "Uitrusting"]], tab, (t) => { tab = t; teken(); }),
    tab === "getallen" ? strijderStats(save) : uitrustingLijst(save, itemPlaatje(save)));
  teken();
  const links = el("div", { className: "stfig" }, fig.canvas, el("div", { className: "stinfo", innerHTML:
    `<b>${esc(save.ch.naam)}</b><span>${save.goud} sestertii · ${save.winst} gewonnen · ${save.verlies} verloren</span><small>Training: ${esc(trainingTekst(save))}</small><em>← sleep om te draaien →</em>` }));
  const v = venster(scherm, "JOUW STRIJDER", el("div", { className: "strijdvenster" }, links, rechts));
  const sluit = v.sluit;
  v.sluit = () => { fig.stop(); sluit(); };
  v.el.querySelector(".zpsluit").onclick = v.sluit;
  return v;
}
