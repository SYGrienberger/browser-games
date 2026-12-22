// De galerij (?demo&galerij): elk onderdeel uit ui/onderdelen.js in elke stand, met korte, lange en
// lege teksten. Zo zie je in één keer of een aanpassing ergens iets breekt; `npm run ui` kijkt hier op
// elk formaat naar. Een nieuw onderdeel hoort hier ook in (scripts/ui/regels.js controleert dat).
//   ?demo&galerij            de onderdelen in een paneel      ?demo&galerij=uitslag    het eindscherm
import { el, app, vulMet } from "../kern/dom.js";
import { registreer, ga } from "../kern/schermen.js";
import { save } from "../kern/opslag.js";
import { podium } from "../kern/podium.js";
import { icoon } from "../ui/pixel.js";
import * as O from "../ui/onderdelen.js";
import { itemPlaatje } from "../ui/strijder.js";
import { levelBalk } from "../ui/training.js";
import { exemplaar } from "../spel/inventaris.js";

const LANG = "Een heel lange naam die nergens past", niks = () => {};

registreer("galerij", (wat) => {
  const { wrap, stage, scherm, ui } = podium("/bg/kamp1.webp");
  scherm.classList.add("galerij");
  vulMet(app(), wrap);
  O.zet(ui.links, O.terugKnop(() => ga("titel")), O.titelbord("GALERIJ · ALLE ONDERDELEN", LANG), O.geld(save));
  if (wat === "uitslag") {
    O.uitslagpaneel(stage, { titel: "OVERWINNING!", sub: "+45 sestertii · +4 van het publiek · Nieuw: Gladius", goed: true,
      chips: el("div", { className: "xpuit metlevel" }, el("span", {}, "+12.400 ervaring"), el("span", { className: "op" }, "LEVEL 100! +2 punten"), levelBalk(save)),
      knoppen: [["Volgende: Centurio Marcus Varro", niks, true, "enter"], ["Naar het kamp", niks, false, "h"], ["Naar de kaart", niks, false, "k"]] });
    return;
  }
  // op het podium
  O.bordje(stage, "TRAINING", [500, 110], niks, { toets: "t" });
  O.bordje(stage, "SMID", [580, 110], niks, { icoon: "hamer", toets: "h" });
  O.zweef(stage, 540, 200, "KRITIEK!", "geel", 1e6);
  O.tekstballon(stage, [520, 300]).zeg("Zoek je een zwaard, of kom je alleen kijken?", 1e6);
  O.zet(ui.rail, O.rail([{ id: "een", naam: "Zwaarden", icoon: "zwaard" }, { id: "twee", naam: "Schilden", icoon: "schild" }], "een", niks));

  const plaatje = itemPlaatje(save), doek = (id, klas) => { const c = el("canvas", { className: klas }); plaatje(c, exemplaar(save, id), { snel: 0 }); return c; };
  const blok = (titel, ...k) => [el("h3", { className: "skillgroep", textContent: titel }), ...k];
  const rij = (...k) => el("div", { className: "dchips" }, ...k);
  let aan = true;
  const P = O.zijpaneel(scherm, { titel: "ONDERDELEN", sluit: () => O.venster(scherm, "EEN VENSTER", O.tabs([["a", "Getallen"], ["b", "Uitrusting"]], "a", niks), O.hint("Esc sluit dit.")) });
  P.vul(
    ...blok("KNOPPEN",
      rij(O.knop("Gewoon", niks), O.knop("Hoofd", niks, { hoofd: true, icoon: "zwaard", toets: "enter" }), O.knop("Aan", niks, { aan: true }), O.knop("Uit", niks, { uit: true }), O.knop("", niks, { icoon: "kist", titel: "Alleen een icoon" })),
      O.knop("Over de hele breedte", niks, { icoon: "kook", sub: "met een regel eronder", klas: "vol" }),
      rij(O.linkknop("Een link", niks), O.menuKnop(niks, { klas: "knop vierkant" }), O.schakelaar(() => aan, (v) => { aan = v; }, "Geluid"), O.drukknop({ klas: "knop", titel: "De basis" }, "Kaal"))),
    ...blok("KIEZEN", O.tabs([["a", "Lichaam"], ["b", "Haar en baard"]], "a", niks), O.keuzes([["a", "Kort"], ["b", "Lang"], ["c", "Kaal"]], "b", niks), O.stalen(["#b8323a", "#2f5d8a", "#4f9a3e"], 1, niks),
      O.filterknoppen([{ id: "a", naam: "Alles", icoon: "kist" }, { id: "b", naam: "Wapens", icoon: "zwaard" }], "a", niks),
      O.stapper(0, 25, niks), O.stapper(12, 25, niks, { plus: { hoofd: true } }), O.stapper(25, 25, niks)),
    ...blok("LABELS EN BALKEN", rij(O.chip("gewoon"), O.chip("draag je", "groen"), O.chip("te weinig", "rood"), O.chip("+30", "goud")),
      O.balk("Door pantser", 0.6, "60%"), O.balk(LANG, 1.4, "100%"), O.voortgangsbalk(0), O.voortgangsbalk(0.4), O.voortgangsbalk(2)),
    ...blok("SPULLEN",
      el("div", { className: "tegels" }, O.waar("Framea", niks, { beeld: doek("framea", "iplaatje"), sub: "van jou", aan: true }), O.waar(LANG, niks, { beeld: doek("gladius", "iplaatje"), sub: "123456", kleur: "#4a8ad8", gekozen: true }), O.waar("Lorica", niks, { beeld: doek("lorica", "iplaatje"), sub: "Pantserdracht 3", duur: true })),
      el("div", { className: "tas" }, O.vak({ beeld: doek("gladius", "celbeeld"), kleur: "#4a8ad8", niveau: 2, titel: "Gladius", onclick: niks, gekozen: true }), O.vak({ beeld: doek("framea", "celbeeld"), past: true, onclick: niks }), O.vak({ leeg: true, beeld: icoon("kist", 3, { cls: "celleeg" }), onclick: niks }), O.vak({ leeg: true }))),
    ...blok("KAARTJES EN RIJEN",
      O.kaartjes(O.kaartje({ naam: "Een missie", tekst: "Boeren vertellen over een schim in het veen.", voet: [O.chip("+400 + buit", "goud"), O.knop("Begin", niks, { hoofd: true, icoon: "zwaard" })] }),
        O.kaartje({ naam: LANG, tekst: "Gedaan.", klas: "gedaan", voet: [O.chip("Gedaan", "groen"), O.knop("Nog eens", niks)] }), O.kaartje({ naam: "Zonder voet", inhoud: el("div", { className: "lobbycode", textContent: "K7QXW" }) }), O.kaartvoet(O.uitlegregel("Een losse voet"), O.knop("Terug", niks))),
      O.lijstrij({ voor: icoon("rol", 2), tekst: "Uitleg", sub: "Hoe werkt een gevecht?", na: "›", onclick: niks }), O.lijstrij({ tekst: LANG, sub: "zonder knop", na: O.chip("jij", "goud") }), O.hint("Hier is niets te zien.")),
    ...blok("TEGELS", el("div", { className: "tegels" }, O.tegel("TRAINING", niks, { beeld: "/bg/kamp1.webp", focus: [200, 200], sub: "Level 12" }), O.tegel("DE TAVERNE", niks, { beeld: "/bg/kamp1.webp", sub: "Komt nog", dicht: true }), O.tegel("SMID", niks, { beeld: "/bg/kamp1.webp", aan: true }))));
});
