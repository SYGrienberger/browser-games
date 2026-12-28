// Je kisten: welke je hebt, hoe je er meer verdient en wat je kans is. Een kist openen gebeurt op een kaart
// over het scherm (kisten/openen.js). Wat erin kan zitten staat in data/kisten.js; loten doet de server.
// ga("kisten", gebiedId, vanaf)   vanaf: het scherm waar je terugkomt
import { vulMet, app } from "../kern/dom.js";
import { registreer, ga } from "../kern/schermen.js";
import { save } from "../kern/opslag.js";
import { podium, figuur, startLoop, naarPose, lookSpeler, wisselLook } from "../kern/podium.js";
import { KISTEN } from "../data/kisten.js";
import { ITEM } from "../data/items.js";
import { GEBIED, GEBIEDEN, kampVan } from "../data/gebieden.js";
import { PLEKKEN } from "../data/kaart.js";
import { MAX_KISTEN, KIST_PER } from "../spel/buit.js";
import { ZELDZAAM } from "../spel/inventaris.js";
import { vrijStand } from "../data/vrijspel.js";
import { zijpaneel, zet, knop, terugKnop, titelbord, geld, chip, chips, kaartje, kaartjes, kistbeeld, uitlegregel } from "../ui/onderdelen.js";
import * as S from "../kern/geluid.js";
import { openKaart } from "./kisten/openen.js";

const kort = (n) => (Number.isInteger(n) ? n : Math.round(n));
const inTas = (id) => save.kisten.filter((k) => k === id).length;
const openGebied = (id) => !!GEBIED[id]?.open(save);

registreer("kisten", (id = null, vanaf = "uitrusting") => {
  const G = GEBIED[id && GEBIED[id]?.kamp ? id : kampVan(save)], K = G.kamp;
  const { wrap, stage, scherm, ui } = podium(K.bg), staand = document.documentElement.classList.contains("staand");
  S.sfeer(K.sfeer);
  const ik = figuur(stage, lookSpeler(), staand ? 320 : 470, staand ? 0 : -20);
  startLoop(() => [ik]);
  const bord = titelbord("KISTEN", "");
  zet(ui.links, terugKnop(() => ga(vanaf, G.id), "Terug"), bord, geld(save));
  ui.rechts.prepend(knop("Verzameling", () => ga("verzameling", G.id, "kisten"), { icoon: "ster", stapel: true, titel: "Alle epische en legendarische stukken", toets: "v" }));
  const P = zijpaneel(scherm, { kant: "links" });
  P.kop("JOUW KISTEN");
  vulMet(app(), wrap);

  const open = (soort) => openKaart({ scherm, stage, soort,
    bij: () => { wisselLook(ik, lookSpeler()); teken(); },
    juich: () => naarPose(ik, "juich", 300).then(() => naarPose(ik, "staan", 900)) });

  function teken() {
    const n = save.kisten.length;
    bord.bij("KISTEN", n ? `${n} dicht${n >= MAX_KISTEN ? " · vol" : ""}` : "geen dichte kisten");
    // wat je hebt, en de kisten van gebieden waar je al komt
    const soorten = Object.keys(KISTEN).filter((k) => inTas(k) || openGebied(KISTEN[k].gebied)).sort((a, b) => !!inTas(b) - !!inTas(a));
    P.vul(kaartjes(...soorten.map((k, i) => soortKaart(k, i === 0)), verdienen()));
  }

  function soortKaart(k, eerste) {
    const D = KISTEN[k], heb = inTas(k), som = Object.values(D.kans).reduce((a, b) => a + b, 0);
    // de kans per zeldzaamheid, voor alles met een betovering
    const kansen = Object.entries(D.kans).filter(([z]) => ZELDZAAM[z].mods).map(([z, kans]) => {
      const n = ZELDZAAM[z].mods;
      return chip(`${ZELDZAAM[z].naam} ${kort((kans / som) * 100)}%`, z === "episch" ? "goud" : "", z === "episch" ? "De kans op een vast stuk met een eigen naam, uit de set van dit gebied" : `De kans op iets met ${n} ${n > 1 ? "betoveringen" : "betovering"}`);
    });
    return kaartje({
      naam: heb ? `${D.naam} × ${heb}` : D.naam, inhoud: [kistbeeld({ kleuren: D.kleuren }), chips(...kansen)],
      tekst: `${D.zeker - (save.pech[k] ?? 0) > 1 ? `Uiterlijk over ${D.zeker - (save.pech[k] ?? 0)} kisten zit er iets episch in.` : "In de volgende zit zeker iets episch of beter!"} Met heel veel geluk iets legendarisch: ${D.vast.map((V) => `${save.gevonden.includes(V.basis) || !ITEM[V.basis].vondst ? ITEM[V.basis].naam : "???"} (1 op ${Math.round(1 / V.kans)})`).join(" of ")}.`,
      voet: [knop(heb ? "Openen" : "Je hebt er geen", () => open(k), { hoofd: !!heb, uit: !heb, icoon: "kist", titel: D.naam, toets: heb && eerste ? "enter" : null })],
    });
  }
  // Waar je kisten verdient (de regels: verdienKist in spel/buit.js en waar die gebruikt wordt)
  function verdienen() {
    const vrij = GEBIEDEN.filter((g) => g.vrijOpen?.(save) && g.open(save)).map((g) => {
      const nog = KIST_PER - (vrijStand(save, g.id).w % KIST_PER);
      return `${PLEKKEN[g.id].naam}: nog ${nog} vrije ${nog === 1 ? "overwinning" : "overwinningen"}`;
    });
    return kaartje({ naam: "Zo verdien je kisten", inhoud: vrij.map((t) => uitlegregel(t)),
      tekst: `Je krijgt er een bij elke ${KIST_PER}e vrije overwinning, elke ${KIST_PER}e golf van Overleven, een gewonnen raid, een missie en als je de baas van een gebied verslaat.` });
  }
  teken();
});
