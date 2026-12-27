// De knoppen over jezelf in het kamp: liggend rechtsboven. Staand is de balk bovenin te smal: daar
// staan ze in het menu.
import { save } from "../../kern/opslag.js";
import { ga } from "../../kern/schermen.js";
import { ranglijstOpen } from "../../data/gebieden.js";
import { wachtend, clanWacht } from "../../kern/oproepen.js";
import { knop } from "../../ui/onderdelen.js";
import { toonStrijder } from "../../ui/strijder.js";

export const overMij = (scherm) => [
  ranglijstOpen(save) ? knop("Ranglijst", () => ga("ranglijst", "kamp"), { icoon: "lauwer", stapel: true, titel: "Ranglijst: de andere Batavieren", toets: "l" }) : null,
  knop("Vrienden", () => ga("vrienden", "kamp"), { icoon: "vrienden", stapel: true, klas: `vriendknop${wachtend() ? " tip" : ""}`, titel: "Vrienden: wie is er online, berichten, en samen vechten", toets: "f" }),
  knop("Clan", () => ga("clan", "kamp"), { icoon: "vaandel", stapel: true, klas: `clanknop${clanWacht() ? " tip" : ""}`, titel: "Je clan: samen een dorp bouwen", toets: "g" }),
  knop("Strijder", () => toonStrijder(scherm, save), { icoon: "gezicht", stapel: true, titel: "Jouw strijder: alle getallen en je uitrusting", toets: "j" }),
].filter(Boolean).map((k) => (k.classList.add("liggend"), k));
// dezelfde plekken voor het menu (kern/menu.js), staand; "nieuw" als er iets op je wacht
export const menuStaand = (scherm) => [
  ["Jouw strijder", () => toonStrijder(scherm, save)],
  [`Vrienden${wachtend() ? " · nieuw" : ""}`, () => ga("vrienden", "kamp")],
  [`Clan${clanWacht() ? " · nieuw" : ""}`, () => ga("clan", "kamp")],
  ranglijstOpen(save) ? ["Ranglijst", () => ga("ranglijst", "kamp")] : null,
  ["Uiterlijk", () => ga("maker")],
].filter(Boolean);
