// Het logboek: iedereen die je tegenkwam, en alles wat er gezegd is (de inhoud: data/logboek.js).
//   Mensen    een lijst met gezichten; kies iemand en je ziet alles wat hij zei, en wat jij tegen hem zei
//   Verhaal   per gebied een bladzijde; kies een stuk en je leest of hoort het helemaal terug
// ga("logboek", vanaf)   vanaf: het scherm waar je terugkomt ("kamp" of "gebied")
import { app, vulMet } from "../kern/dom.js";
import { registreer, ga, bijVertrek } from "../kern/schermen.js";
import { save } from "../kern/opslag.js";
import { podium, figuur, startLoop, lookSpeler, lookTegen, wisselLook } from "../kern/podium.js";
import { GEBIED, kampVan } from "../data/gebieden.js";
import { hoofdstukken, bekenden } from "../data/logboek.js";
import { zijpaneel, zet, terugKnop, titelbord, rail } from "../ui/onderdelen.js";
import { mensenlijst, mensblad, verhaallijst, stukblad } from "./logboek/bladen.js";
import * as S from "../kern/geluid.js";

const DELEN = [{ id: "mensen", naam: "Mensen: wie je tegenkwam", kort: "Mensen", icoon: "vrienden" }, { id: "verhaal", naam: "Verhaal: wat er gebeurde", kort: "Verhaal", icoon: "boek" }];

registreer("logboek", (vanaf = "kamp") => {
  const G = GEBIED[kampVan(save)], K = G.kamp, staand = document.documentElement.classList.contains("staand");
  const { wrap, stage, scherm, ui } = podium(K.bg);
  S.sfeer(K.sfeer); bijVertrek(S.stil);
  const beeld = figuur(stage, lookSpeler(), staand ? 320 : 470, staand ? 0 : -20);
  startLoop(() => [beeld]);
  const H = hoofdstukken(save), M = bekenden(H), P = zijpaneel(scherm, { kant: "links" });
  vulMet(app(), wrap);

  // waar je bent: elke stap dieper komt erbovenop, Terug haalt hem eraf. { soort, blad?, id? }
  // Het verhaal begint op de bladzijde van het gebied waar je bent.
  const begin = { mensen: () => ({ soort: "mensen", blad: 0 }), verhaal: () => ({ soort: "verhaal", blad: Math.max(0, H.findIndex((h) => h.id === G.id)) }) };
  let pad = [begin.mensen()];
  const nu = () => pad.at(-1);
  const open = (stap) => { pad.push(stap); teken(); };
  const terug = () => { if (pad.length === 1) return ga(vanaf); pad.pop(); teken(); };
  const blader = (blad) => { nu().blad = blad; teken(); };
  const toon = (mens) => wisselLook(beeld, mens ? lookTegen(mens) : lookSpeler());

  function teken() {
    S.stil();
    const { soort, blad, id } = nu(), D = { P, H, M, blad, id, open, blader, toon };
    zet(ui.links, terugKnop(terug, pad.length > 1 ? "Een stap terug" : "Terug"), titelbord("LOGBOEK", `${M.length} ${M.length === 1 ? "bekende" : "bekenden"}`));
    zet(ui.rail, rail(DELEN, pad[0].soort, (d) => { pad = [begin[d]()]; teken(); }));
    ({ mensen: mensenlijst, mens: mensblad, verhaal: verhaallijst, stuk: stukblad })[soort](D);
    const y = nu().y ?? 0; P.inhoud.scrollTop = y;
  }
  // een stap terug zet je weer waar je was
  P.inhoud.addEventListener("scroll", () => { nu().y = P.inhoud.scrollTop; }, { passive: true });
  teken();
});
