// De knoppen over jezelf in het kamp: liggend rechtsboven, staand onderin (daar is de balk bovenin te smal).
import { save } from "../../kern/opslag.js";
import { ga } from "../../kern/schermen.js";
import { ranglijstOpen } from "../../data/gebieden.js";
import { wachtend, clanWacht } from "../../kern/oproepen.js";
import { knop, alleenStaand } from "../../ui/onderdelen.js";
import { toonStrijder } from "../../ui/strijder.js";

export const overMij = (scherm, staand) => [
  ranglijstOpen(save) ? knop("Ranglijst", () => ga("ranglijst", "kamp"), { icoon: "lauwer", stapel: true, titel: "Ranglijst: de andere Batavieren", toets: staand ? null : "l" }) : null,
  knop("Vrienden", () => ga("vrienden", "kamp"), { icoon: "vrienden", stapel: true, klas: `vriendknop${wachtend() ? " tip" : ""}`, titel: "Vrienden: wie is er online, berichten, en samen vechten", toets: staand ? null : "f" }),
  knop("Clan", () => ga("clan", "kamp"), { icoon: "vaandel", stapel: true, klas: `clanknop${clanWacht() ? " tip" : ""}`, titel: "Je clan: samen een dorp bouwen", toets: staand ? null : "g" }),
  knop("Strijder", () => toonStrijder(scherm, save), { icoon: "gezicht", stapel: true, titel: "Jouw strijder: alle getallen en je uitrusting", toets: staand ? null : "j" }),
].filter(Boolean).map((k) => (staand ? alleenStaand(k) : (k.classList.add("liggend"), k)));
