// Je uitrusting (de inventaris): alles wat je hebt, als losse exemplaren (spel/inventaris.js).
// Het kamp op de achtergrond en jij ernaast; rechts de soorten (rail), links per plek je spullen
// als tegels en daaronder het gekozen ding met aantrekken/uittrekken. Tik iets aan om het te passen.
// Verkopen en repareren doe je bij de smid en de kleermaakster.
// ga("uitrusting", gebiedId)
import { el, app } from "../kern/dom.js";
import { registreer, ga } from "../kern/schermen.js";
import { save, bewaar } from "../kern/opslag.js";
import { podium, figuur, startLoop, naarPose, lookSpeler, wisselLook } from "../kern/podium.js";
import { heelAan, kapot } from "../spel/winkel.js";
import { ITEM } from "../data/items.js";
import { exemplaar, itemVan, isLeeg, LEEG, standaardVoor, ZELDZAAM } from "../spel/inventaris.js";
import { GEBIED, kampVan } from "../data/gebieden.js";
import { zijpaneel, zet, knop, terugKnop, titelbord, geld, rail, chip } from "../ui/onderdelen.js";
import { itemStats, strijderStats } from "../ui/stats.js";
import { toonStrijder, itemPlaatje } from "../ui/strijder.js";
import * as S from "../kern/geluid.js";

// De soorten op de rail, met de plekken (slots) die erbij horen.
const SOORT = [
  { id: "wapens", naam: "Wapens en schilden", icoon: "zwaard", slots: ["wapen", "schild"] },
  { id: "pantser", naam: "Pantser en helmen", icoon: "helm", slots: ["helm", "pantser", "armen", "benen"] },
  { id: "kleding", naam: "Kleding", icoon: "boven", slots: ["boven", "onder", "schoenen"] },
  { id: "opsmuk", naam: "Mantels en sieraden", icoon: "mantel", slots: ["mantel", "sieraad"] },
];
const SLOTNAAM = { wapen: "Wapen", schild: "Schild", helm: "Helm", pantser: "Borst", armen: "Armen", benen: "Benen", boven: "Boven", onder: "Broek", schoenen: "Schoenen", mantel: "Mantel", sieraad: "Sieraden" };

registreer("uitrusting", (id = null) => {
  const G = GEBIED[id && GEBIED[id]?.kamp ? id : kampVan(save)], K = G.kamp;
  const { wrap, stage, scherm, ui } = podium(K.bg);
  S.sfeer(K.sfeer);
  const ik = figuur(stage, lookSpeler(), 470, -28);
  startLoop(() => [ik]);
  naarPose(ik, "borst", 10).then(() => naarPose(ik, "staan", 500));

  let tab = SOORT[0].id, kies = null, pas = null;
  const P = zijpaneel(scherm, { kant: "links" });
  const plaatje = itemPlaatje(save);
  const herbouw = () => wisselLook(ik, lookSpeler(save, heelAan(save, pas ? { ...save.aan, [itemVan(pas).slot]: pas.uid } : save.aan)));
  const telling = () => `${save.inventaris.length} spullen`;
  const bord = titelbord("UITRUSTING", telling());
  zet(ui.links, terugKnop(() => ga("kamp", G.id), "Terug naar het kamp"), bord, geld(save));
  ui.rechts.prepend(knop("", () => toonStrijder(scherm, save), { icoon: "gezicht", titel: "Jouw strijder: alle getallen" }));
  app().replaceChildren(wrap);

  // alles wat op een plek kan: wat je hebt, plus "niks" (geen helm, blootsvoets …)
  const opPlek = (slot) => [
    ...save.inventaris.filter((x) => ITEM[x.basis].slot === slot).sort((a, b) => (save.aan[slot] === b.uid) - (save.aan[slot] === a.uid) || ITEM[a.basis].prijs - ITEM[b.basis].prijs),
    ...(LEEG[slot] ? [exemplaar(save, LEEG[slot])] : []),
  ];
  const draagt = (x) => save.aan[itemVan(x).slot] === x.uid;

  // wat er verandert als je dit aantrekt (zoals in de winkel)
  function verschil(x) {
    const t = strijderStats(save, { straks: heelAan(save, { ...save.aan, [itemVan(x).slot]: x.uid }) });
    const rijen = [...t.querySelectorAll("tr")].filter((tr) => tr.querySelector(".beter, .slechter"));
    if (!rijen.length) return el("div", { className: "verschil leeg", textContent: "Verandert niks aan je getallen." });
    return el("div", { className: "verschil" }, ...rijen.map((tr) => {
      const [l, w] = tr.cells, beter = !!w.querySelector(".beter");
      return el("span", { className: beter ? "beter" : "slechter", title: tr.title }, `${beter ? "▲" : "▼"} ${l.textContent.replace(/ \(.*\)$/, "")} `, el("b", { textContent: w.firstChild.textContent }));
    }));
  }

  function teken() {
    const soort = SOORT.find((s) => s.id === tab);
    zet(ui.rail, rail(SOORT, tab, (t) => { tab = t; kies = null; pas = null; herbouw(); teken(); P.inhoud.scrollTop = 0; }));
    bord.querySelector("small, .sub")?.replaceChildren(telling());
    P.kop(soort.naam.toUpperCase());
    const alle = soort.slots.flatMap(opPlek);
    kies = (kies && alle.find((x) => x.uid === kies.uid)) ?? alle.find(draagt) ?? alle[0];
    const groepen = soort.slots.map((slot) => el("div", { className: "kistgroep" },
      el("div", { className: "kistkop", textContent: SLOTNAAM[slot] }),
      el("div", { className: "tegels" }, ...opPlek(slot).map(tegelVan))));
    P.vul(...groepen, kies ? detail(kies) : null);
  }
  function tegelVan(x) {
    const it = itemVan(x), aan = draagt(x), stuk = kapot(save, x.uid), z = ZELDZAAM[x.zeldzaam ?? "gewoon"];
    const doek = el("canvas", { className: "iplaatje" });
    plaatje(doek, x);
    const label = stuk ? "kapot" : aan ? "aan" : x.niveau ? `+${x.niveau}` : isLeeg(it.id) ? "niks" : "";
    return el("button", { className: ["tegel", aan && "aan", kies?.uid === x.uid && "gekozen", stuk && "kapot"].filter(Boolean).join(" "), title: it.naam,
      style: x.zeldzaam && x.zeldzaam !== "gewoon" ? `border-color:${z.kleur}` : "", onclick: () => kiesX(x) },
    doek, el("small", { textContent: label || "\u00a0" }));
  }
  function kiesX(x) { kies = x; pas = draagt(x) ? null : x; herbouw(); teken(); }

  function detail(x) {
    const it = itemVan(x), aan = draagt(x), stuk = kapot(save, x.uid), leeg = isLeeg(it.id), z = ZELDZAAM[x.zeldzaam ?? "gewoon"];
    const naar = standaardVoor(it.slot);
    const knoppen = [
      aan && !stuk && !leeg && naar !== x.uid ? knop("Uittrekken", () => trekAan(exemplaar(save, naar)), {}) : null,
      aan && !stuk ? knop("Draag je al", null, { uit: true }) : null,
      !aan && !stuk ? knop(leeg ? "Uittrekken" : "Aantrekken", () => trekAan(x), { hoofd: true }) : null,
    ];
    const hint = stuk ? "Kapot: laat het repareren bij de smid." : !leeg && it.prijs ? `Verkopen kan bij de ${it.winkel === "smid" ? "smid" : "kleermaakster"}.` : "";
    return el("div", { className: `detail${stuk ? " kapot" : ""}` },
      el("div", { className: "dkop" },
        el("div", { className: "dnaam" }, el("b", { textContent: it.naam, style: x.zeldzaam && x.zeldzaam !== "gewoon" ? `color:${z.kleur}` : "" }),
          stuk ? chip("kapot", "rood") : aan ? chip("draag je", "groen") : null),
        el("div", { className: "dknoppen" }, ...knoppen.filter(Boolean))),
      pas?.uid === x.uid ? verschil(x) : it.tekst ? el("p", { className: "dtekst", textContent: it.tekst }) : null,
      itemStats(x, save),
      hint ? el("p", { className: "hint", textContent: hint }) : null);
  }
  function trekAan(x) {
    save.aan[itemVan(x).slot] = x.uid; kies = x; pas = null; bewaar();
    S.speel("ritsel", { vol: 0.5 }); herbouw(); teken();
  }
  teken();
});
