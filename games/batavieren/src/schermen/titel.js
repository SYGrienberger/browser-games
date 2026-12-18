// Titelscherm: nieuw verhaal, of verder met je strijder.
import { el, esc, app } from "../kern/dom.js";
import { registreer, ga } from "../kern/schermen.js";
import { save } from "../kern/opslag.js";
import { podium, figuur, startLoop, lookSpeler, lookTegen } from "../kern/podium.js";
import { STAD } from "../data/verhaal.js";
import { huidigGebied, ranglijstOpen } from "../data/gebieden.js";
import { knop, zet } from "../ui/onderdelen.js";
import * as S from "../kern/geluid.js";

registreer("titel", () => {
  const { wrap, stage, ui } = podium("/bg/arena2.webp");
  S.sfeer("arena");
  stage.append(el("div", { className: "titel", innerHTML: "BATAVIEREN<small>VAN WOUD TOT ARENA</small>" }), el("div", { className: "sub", textContent: "Een Batavier vecht zich een naam bij elkaar" }));
  const menu = [];
  let figs = [];
  if (save?.ch) {
    figs = [figuur(stage, lookSpeler(), 200, 35)];
    const G = huidigGebied(save), n = G.volgende(save), t = n != null ? G.tegen(save, n) : null;
    stage.append(el("div", { className: "kaart", innerHTML: `<b>${esc(save.ch.naam)}</b>Overwinningen: ${save.winst}<br>Verloren: ${save.verlies}<br>Sestertii: ${save.goud}${t ? `<br><br>Volgende tegenstander:<br><span style="color:#e8b830">${esc(t.naam)}</span>` : ""}` }));
    if (save.verhaal !== "klaar") menu.push(knop("Verder met het verhaal", () => ga("gevecht", "woud", 0), { hoofd: true, icoon: "rol" }));
    else menu.push(knop("Naar het kamp", () => ga("kamp"), { hoofd: true, icoon: "zwaard" }), knop("Naar de kaart", () => ga("reis"), { icoon: "kaart" }));
  } else {
    figs = [figuur(stage, lookTegen(STAD[2]), 470, -35)];
    menu.push(knop("Nieuw verhaal", () => ga("proloog"), { hoofd: true, icoon: "rol" }));
  }
  if (ranglijstOpen(save)) menu.push(knop("Ranglijst", () => ga("ranglijst", "titel"), { icoon: "lauwer" }));
  menu.push(knop("Meer", () => ga("meer", "titel"), { icoon: "meer" }));
  zet(ui.onder, menu);
  app().replaceChildren(wrap);
  startLoop(() => figs);
});
