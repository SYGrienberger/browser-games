// Titelscherm: een Batavier en een legionair tegenover elkaar in de arena, het logo erboven en
// één grote knop om te beginnen (of verder te gaan). De rest zijn icoontjes.
// Staand (telefoon) komt onder het beeld een kaartje met je strijder, of het begin van het verhaal.
import { alleenStaand } from "../ui/onderdelen.js";
import { el, app, vulMet } from "../kern/dom.js";
import { registreer, ga } from "../kern/schermen.js";
import { save } from "../kern/opslag.js";
import { podium, figuur, startLoop, lookSpeler, lookTegen, lookVan } from "../kern/podium.js";
import { PLEKKEN } from "../data/kaart.js";
import { STAD } from "../data/verhaal.js";
import { huidigGebied, ranglijstOpen } from "../data/gebieden.js";
import { knop, zet } from "../ui/onderdelen.js";
import { gaVerder, leven } from "../kern/tocht.js";
import { icoon } from "../ui/pixel.js";
import { nieuwKarakter } from "./maker.js";
import { meldNieuws } from "./nieuws.js";
import { vulAan, lookUitrusting } from "../spel/winkel.js";
import * as S from "../kern/geluid.js";

const logo = () => el("div", { className: "titellogo" },
  el("div", { className: "titellogo-kop" }, icoon("zwaard", 3, { cls: "titellogo-zw", flip: true }), el("h1", { textContent: "BATAVIEREN" }), icoon("zwaard", 3, { cls: "titellogo-zw" })),
  el("div", { className: "titellogo-lint" }, el("span", { textContent: "VAN WOUD TOT ARENA" })));

registreer("titel", () => {
  const { wrap, stage, ui } = podium("/bg/arena2.webp");
  S.sfeer("arena");
  stage.append(el("div", { className: "titelwaas" }), logo());

  const menu = [], kaart = alleenStaand(el("div", { className: "titelkaart" }));
  let wij, zij;
  if (save?.ch) {
    const G = huidigGebied(save), n = G.volgende(save), t = n != null ? G.tegen(save, n) : null;
    wij = lookSpeler(); zij = lookTegen(t ?? STAD[2]);
    const stand = `${save.winst} gewonnen · ${save.verlies} verloren`;
    kaart.append(el("b", { textContent: save.ch.naam }), el("p", { textContent: stand }),
      el("p", { className: "geldregel" }, icoon("munt", 2), ` ${save.goud} sestertii`),
      el("p", { textContent: `${PLEKKEN[save.tocht.gebied].naam} · leven ${leven()}` }));
    if (save.verhaal !== "klaar") menu.push(knop("Verder", () => ga("gevecht", "woud", 0), { hoofd: true, icoon: "rol", sub: save.ch.naam, klas: "start", toets: "enter" }));
    else menu.push(knop("Verder", gaVerder, { hoofd: true, icoon: "zwaard", sub: `${save.ch.naam} · leven ${leven()}`, klas: "start", toets: "enter" }));
  } else {
    const start = vulAan({});
    wij = lookVan(nieuwKarakter(), lookUitrusting(start, start.aan)); zij = lookTegen(STAD[2]);
    kaart.append(el("b", { textContent: "Germania, het jaar 70" }),
      el("p", { textContent: "De Bataven komen in opstand tegen Rome. Jij bent een jonge Batavier uit het woud en je wilt een naam maken: eerst tussen de bomen, daarna in de arena." }));
    menu.push(knop("Nieuw verhaal", () => ga("proloog"), { hoofd: true, icoon: "rol", sub: "Van woud tot arena", klas: "start", toets: "enter" }));
  }
  if (ranglijstOpen(save)) menu.push(knop("Ranglijst", () => ga("ranglijst", "titel"), { icoon: "lauwer", stapel: true, titel: "Ranglijst", toets: "l" }));
  menu.push(knop("Meer", () => ga("meer", "titel"), { icoon: "meer", stapel: true, titel: "Meer: instellingen en uitleg", toets: "m" }));
  const figs = [figuur(stage, wij, 150, 40), figuur(stage, zij, 490, -40)];
  zet(ui.paneel, kaart);
  zet(ui.onder, menu);
  vulMet(app(), wrap);
  startLoop(() => figs);
  meldNieuws(!save?.ch);
});
