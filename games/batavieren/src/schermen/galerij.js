// De galerij (?demo&galerij): elk onderdeel uit ui/onderdelen/ in elke stand, met korte, lange en lege
// teksten. Zo zie je in één keer of een aanpassing ergens iets breekt; `npm run ui` kijkt hier op elk
// formaat naar. Hij leest de voorbeeld.js van elk onderdeel: een nieuw onderdeel staat er vanzelf in.
//   ?demo&galerij            alles in een paneel      ?demo&galerij=knop    alleen dat ene onderdeel
// Een voorbeeld is { toon?, podium?, apart? }: toon(h) geeft een lijst dingen voor in het paneel,
// podium(h) zet iets op het podium; apart: alleen als je erom vraagt. Wat h heeft, staat hieronder.
import { app, vulMet } from "../kern/dom.js";
import { registreer, ga } from "../kern/schermen.js";
import { save } from "../kern/opslag.js";
import { podium } from "../kern/podium.js";
import { zet, terugKnop, titelbord, geld, zijpaneel, kopje, chips } from "../ui/onderdelen.js";
import { itemPlaatje } from "../ui/strijder.js";
import { exemplaar } from "../spel/inventaris.js";

const VOORBEELDEN = Object.entries(import.meta.glob("../ui/onderdelen/*/voorbeeld.js", { eager: true, import: "default" }))
  .map(([pad, v]) => ({ naam: pad.split("/").at(-2), ...v }));

registreer("galerij", (welk) => {
  const { wrap, stage, scherm, ui } = podium("/bg/kamp1.webp");
  scherm.classList.add("galerij");
  vulMet(app(), wrap);
  zet(ui.links, terugKnop(() => ga("titel")), titelbord(welk ? welk.toUpperCase() : "GALERIJ · ALLE ONDERDELEN"), geld(save));
  const plaatje = itemPlaatje(save);
  const h = {
    save, stage, scherm, zones: ui, niks: () => {}, vraag: new URLSearchParams(location.search), LANG: "Een heel lange naam die nergens past", rij: chips,
    doek: (id, maat) => plaatje(exemplaar(save, id), { maat, snel: 0 }),
  };
  const lijst = VOORBEELDEN.filter((v) => (welk ? v.naam === welk : !v.apart));
  const los = (v) => v.apart && v.podium && !h.vraag.has("deel");   // apart met allebei: het podium, of met &deel wat in het paneel hoort
  for (const v of lijst) if (!v.apart || !v.toon || los(v)) v.podium?.(h);
  const inPaneel = lijst.filter((v) => v.toon && !los(v));
  if (inPaneel.length) zijpaneel(scherm, { titel: "ONDERDELEN" }).vul(...inPaneel.flatMap((v) => [kopje(v.naam.toUpperCase()), ...v.toon(h)]));
});
