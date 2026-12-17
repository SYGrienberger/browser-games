// Titelscherm: nieuw verhaal, of verder met je strijder.
import { el, esc, app } from "../kern/dom.js";
import { registreer, ga } from "../kern/schermen.js";
import { save } from "../kern/opslag.js";
import { podium, figuur, startLoop, lookSpeler, lookTegen } from "../kern/podium.js";
import { TEGENSTANDERS } from "../data/tegenstanders.js";
import { huidigGebied } from "../data/gebieden.js";
import * as S from "../kern/geluid.js";

registreer("titel", () => {
  const { wrap, stage } = podium("/bg/arena2.webp");
  S.sfeer("arena");
  stage.append(el("div", { className: "titel", innerHTML: "ARENA<small>VAN NOVIOMAGUS</small>" }), el("div", { className: "sub", textContent: "Een Batavier vecht zich een naam bij elkaar" }));
  const menu = el("div", { className: "menu" });
  let figs = [];
  if (save?.ch) {
    figs = [figuur(stage, lookSpeler(), 200, 35)];
    const G = huidigGebied(save), n = G.volgende(save), t = n != null ? G.tegen(save, n) : null;
    stage.append(el("div", { className: "kaart", innerHTML: `<b>${esc(save.ch.naam)}</b>Overwinningen: ${save.winst}<br>Verloren: ${save.verlies}<br>Sestertii: ${save.goud}${t ? `<br><br>Volgende tegenstander:<br><span style="color:#e8b830">${esc(t.naam)}</span>` : ""}` }));
    if (save.verhaal !== "klaar") menu.append(el("button", { className: "hoofd", textContent: "Verder met het verhaal", onclick: () => ga("gevecht", "woud", 0) }));
    else menu.append(el("button", { className: "hoofd", textContent: "Naar het kamp", onclick: () => ga("kamp") }), el("button", { textContent: "🗺 Op pad", onclick: () => ga("reis") }));
  } else {
    figs = [figuur(stage, lookTegen(TEGENSTANDERS[2]), 470, -35)];
    menu.append(el("button", { className: "hoofd", textContent: "Nieuw verhaal", onclick: () => ga("proloog") }));
  }
  menu.append(el("button", { textContent: "☰ Meer", onclick: () => ga("meer", "titel") }));
  app().replaceChildren(wrap, menu);
  startLoop(() => figs);
});
