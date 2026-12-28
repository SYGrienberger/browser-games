// Jezelf, op één rustig scherm: je strijder groot in beeld (sleep om hem te draaien) met Uiterlijk eronder, het kistje met
// je spullen naast hem (schermen/uitrusting.js), en in het paneel je level, je belangrijkste getallen en je moves.
// Wat je niet elke keer nodig hebt, zit achter een tik: je punten (strijder/levelkaart.js), een move (strijder/movekaart.js)
// en al je getallen (Details: ui/strijder.js).
// ga("strijder", gebiedId)
import { el, app, vulMet } from "../kern/dom.js";
import { registreer, ga } from "../kern/schermen.js";
import { save } from "../kern/opslag.js";
import { podium, figuur, startLoop, lookSpeler, naarPose } from "../kern/podium.js";
import { GEBIED, kampVan } from "../data/gebieden.js";
import { levelNu, vrijePunten } from "../spel/level.js";
import { titelVan } from "../spel/prestaties.js";
import { plekken, past, moveStand } from "../spel/moves.js";
import { reizigerNu } from "../spel/reiziger.js";
import { VAARDIGHEDEN } from "../spel/vaardigheden.js";
import { draagtNu } from "../spel/winkel.js";
import { draagt } from "../spel/inventaris.js";
import { zijpaneel, zet, knop, drukknop, terugKnop, titelbord, chip, levelBalk, levelschild, voortgangsbalk, kistbeeld, kopje, uitlegregel, icoon } from "../ui/onderdelen.js";
import { kernGetallen } from "../ui/stats/kern.js";
import { weger } from "../ui/stats/weegt.js";
import { sleepdraai } from "../ui/sleepdraai.js";
import { toonStrijder } from "../ui/strijder.js";
import * as S from "../kern/geluid.js";
import { levelkaart } from "./strijder/levelkaart.js";
import { movekaart } from "./strijder/movekaart.js";

registreer("strijder", (id = null) => {
  const G = GEBIED[id && GEBIED[id]?.kamp ? id : kampVan(save)], K = G.kamp, staand = document.documentElement.classList.contains("staand");
  const { wrap, stage, scherm, ui } = podium(K.bg);
  S.sfeer(K.sfeer); scherm.classList.add("stilbeeld");
  const ik = figuur(stage, lookSpeler(), staand ? 320 : 150, -20);
  startLoop(() => [ik]); sleepdraai(stage, ik);
  zet(ui.links, terugKnop(() => ga("kamp", G.id), "Terug"), titelbord("STRIJDER", save.ch.naam));
  const P = zijpaneel(scherm, { kant: "rechts" });
  P.el.classList.add("kort");

  // naast je strijder: je spullen en je uiterlijk
  const beter = (() => { const w = weger(save); return save.inventaris.filter((x) => !draagt(save, x) && w(x) > 0).length; })(), dicht = save.kisten.length;
  scherm.append(el("div", { className: "bijmij" },
    el("span", { className: "draaitip", textContent: "‹ sleep om te draaien ›" }),
    el("div", { className: "bijuiterlijk" }, knop("Uiterlijk", () => ga("maker", { vanaf: "strijder" }), { icoon: "schaar", stapel: staand, titel: "Uiterlijk: je haar, je lijf en je naam", toets: "u" })),
    drukknop({ klas: "spullenkist", titel: "Spullen: alles wat je hebt", onclick: () => ga("uitrusting", G.id), toets: "i" },
      kistbeeld({ maat: "groot" }), el("b", { textContent: "Spullen" }),
      dicht ? chip(`${dicht} ${dicht === 1 ? "kist" : "kisten"} dicht`, "goud") : beter ? chip(`${beter} beter`, "groen") : null)));
  vulMet(app(), wrap);

  function moverij(m, aan) {
    const V = VAARDIGHEDEN[m], T = moveStand(save, m), goed = past(m, aan);
    return drukknop({ klas: `mijnmove${goed ? "" : " stil"}`, titel: `${V.naam}: level ${T.level}`, onclick: () => movekaart(scherm, m, goed) },
      icoon(V.icoon, 4), el("span", { className: "mijntekst" }, el("b", { textContent: V.naam }), goed ? voortgangsbalk(T.van ? T.nu / T.van : 1) : el("small", { textContent: "Past niet bij wat je draagt" })), levelschild(T.level, { klein: true }));
  }
  function teken() {
    const n = vrijePunten(save), { gekozen, geleerd } = save.moves, aan = draagtNu(save, save.aan), r = reizigerNu(save, G.id), vrij = Math.max(0, plekken(save) - gekozen.length);
    P.vul(
      drukknop({ klas: "mijnlevel", titel: "Je level en je punten", toets: "l", onclick: () => levelkaart(scherm, G.id, () => { naarPose(ik, "juich", 200).then(() => naarPose(ik, "staan", 600)); teken(); }) },
        levelschild(levelNu(save)), el("span", { className: "mijntekst" }, el("b", { textContent: titelVan(save) }), levelBalk(save)), n ? chip("Level up!", "goud") : null),
      el("div", { className: "mijngetallen" }, kernGetallen(save).map(([ic, tekst, uitleg]) => el("span", { title: uitleg }, icoon(ic, 2), el("b", { textContent: tekst }), el("small", { textContent: uitleg }))),
        knop("Details", () => toonStrijder(scherm, save), { titel: "Details: al je getallen precies", toets: "d j" })),
      kopje("JOUW MOVES"),
      el("div", { className: "mijnmoves" }, gekozen.map((m) => moverij(m, aan)), Array.from({ length: vrij }, () => el("div", { className: "mijnmove legeplek", textContent: "Lege plek" }))),
      geleerd.length ? null : uitlegregel("Je kent nog geen moves. Je leert ze van een paar mensen onderweg."),
      r ? uitlegregel(`${r.naam} zit in dit kamp, en verkoopt een move: ${VAARDIGHEDEN[r.move].naam}.`) : null,
      knop(geleerd.length ? "Pak andere moves" : "Bekijk alle moves", () => ga("moves", G.id), { icoon: "vuur", toets: "m" }));
  }
  teken();
});
