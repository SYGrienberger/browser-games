// Alles met andere spelers, achter één knop rechtsboven in het kamp. Staand is de balk bovenin te smal: daar staan ze
// in het menu. raids: { sub(), f } of null als er hier geen raid is.
import { save } from "../../kern/opslag.js";
import { ga } from "../../kern/schermen.js";
import { ranglijstOpen } from "../../data/gebieden.js";
import { wachtend, clanWacht } from "../../kern/oproepen.js";
import { knop, lijstrij, menukaart, chip, icoon } from "../../ui/onderdelen.js";

const lijst = (raids) => [
  { naam: "Vrienden", sub: "Berichten, uitdagen en wie er online is", icoon: "vrienden", toets: "f", nieuw: !!wachtend(), f: () => ga("vrienden", "kamp") },
  { naam: "Clan", sub: "Samen een dorp bouwen", icoon: "vaandel", toets: "g", nieuw: !!clanWacht(), f: () => ga("clan", "kamp") },
  raids ? { naam: "Raids", sub: raids.sub(), icoon: "rol", toets: "b", f: raids.f } : null,
  ranglijstOpen(save) ? { naam: "Ranglijst", sub: "De andere Batavieren", icoon: "lauwer", toets: "l", f: () => ga("ranglijst", "kamp") } : null,
].filter(Boolean);
export const samenWacht = () => !!(wachtend() || clanWacht());

export const samenKnop = (scherm, raids) => knop("Samen", () => {
  const L = menukaart(scherm, "SAMEN");
  L.vul(lijst(raids).map((r) => lijstrij({ voor: icoon(r.icoon, 2), tekst: r.naam, sub: r.sub, na: r.nieuw ? chip("nieuw", "goud") : "›", toets: r.toets, onclick: () => { L.sluit(); r.f(); } })));
}, { icoon: "vrienden", stapel: true, klas: `samenknop liggend${samenWacht() ? " tip" : ""}`, titel: "Samen: vrienden, je clan, raids en de ranglijst", toets: "s" });
// voor het menu (kern/menu.js), staand
export const samenMenu = (raids) => lijst(raids).map((r) => [`${r.naam}${r.nieuw ? " · nieuw" : ""}`, r.f]);
// sneltoetsen die ook zonder de kaart werken
export const samenToetsen = (raids) => Object.fromEntries(lijst(raids).map((r) => [r.toets, r.f]));
