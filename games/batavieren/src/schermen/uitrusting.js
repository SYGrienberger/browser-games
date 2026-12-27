// Je uitrusting (de inventaris), zoals in een RPG: je strijder staat in het kamp met om zich heen
// de vakken van wat hij draagt (paperdoll), en in het paneel je tas als raster van vakjes. Elk
// vakje toont meteen hoe bijzonder het ding is (kleur van de rand) en zijn belangrijkste waarde.
// Bovenin de tas filterknopjes per soort; tik een gedragen vak aan om op die plek te filteren.
// Onderin het gekozen ding: alle getallen, wat er verandert als je het aantrekt, en een stukje
// geschiedenis. Verkopen doe je bij de smid en de kleermaakster.
// De gedragen vakken staan altijd in beeld bij je strijder: liggend in twee rijen naast hem,
// staand (telefoon rechtop) staat hij in het midden met links en rechts een blokje vakken.
// ga("uitrusting", gebiedId)
import { vakwaarde } from "../ui/onderdelen.js";
import { el, app, vulMet, wait } from "../kern/dom.js";
import { registreer, ga } from "../kern/schermen.js";
import { save } from "../kern/opslag.js";
import { handel } from "../kern/handel.js";
import { schermToetsen } from "../kern/toetsen.js";
import { podium, figuur, startLoop, naarPose, lookSpeler, wisselLook } from "../kern/podium.js";
import { heelAan } from "../spel/winkel.js";
import { ITEM } from "../data/items.js";
import { eisMist } from "../spel/level.js";
import { exemplaar, itemVan, isLeeg, standaardVoor, zeldzaamVan, verkoopPrijs, kanVerkopen } from "../spel/inventaris.js";
import { GEBIED, kampVan } from "../data/gebieden.js";
import { zijpaneel, zet, knop, terugKnop, titelbord, geld, chip, filterknoppen, bladzijden, bladVan, vak, vakken, detail, detailtekst, hint } from "../ui/onderdelen.js";
import { itemStats, historie, soortTekst, kernWaarde, verschil, eisChip, eerstTekst } from "../ui/stats.js";
import { toonStrijder, itemPlaatje } from "../ui/strijder.js";
import { vlieg } from "../ui/vlieg.js";
import { icoon } from "../ui/pixel.js";
import * as S from "../kern/geluid.js";

// De gedragen vakken: links van je strijder (bescherming en opsmuk), rechts (wapen en kleding).
const LINKS = ["helm", "pantser", "armen", "benen", "mantel", "sieraad"];
const RECHTS = ["wapen", "afstand", "schild", "boven", "onder", "schoenen"];
// Het icoon van een leeg vak.
const SLOTICOON = { wapen: "zwaard", afstand: "afstand", schild: "schild", helm: "helm", pantser: "pantser", armen: "leden", benen: "leden", boven: "boven", onder: "onder", schoenen: "schoenen", mantel: "mantel", sieraad: "sieraad" };
// De filterknopjes boven de tas.
const FILTERS = [
  { id: "alles", naam: "Alles", icoon: "kist", slots: null },
  { id: "wapen", naam: "Wapens", kort: "Wapen", icoon: "zwaard", slots: ["wapen", "afstand"] },
  { id: "schild", naam: "Schilden", kort: "Schild", icoon: "schild", slots: ["schild"] },
  { id: "helm", naam: "Helmen", kort: "Helm", icoon: "helm", slots: ["helm"] },
  { id: "pantser", naam: "Borstpantser", kort: "Borst", icoon: "pantser", slots: ["pantser"] },
  { id: "leden", naam: "Armen en benen", kort: "Leden", icoon: "leden", slots: ["armen", "benen"] },
  { id: "kleding", naam: "Kleding en schoenen", kort: "Kleren", icoon: "boven", slots: ["boven", "onder", "schoenen"] },
  { id: "opsmuk", naam: "Mantels en sieraden", kort: "Sier", icoon: "mantel", slots: ["mantel", "sieraad"] },
];
const filterVan = (slot) => FILTERS.find((f) => f.slots?.includes(slot)) ?? FILTERS[0];
const VOLGORDE = [...RECHTS, ...LINKS];
// vakjes per rij in de tas (liggend breder, zie .tas in ui/onderdelen/vak/vak.css)
const rij = () => (document.documentElement.classList.contains("staand") ? 6 : 8);
const per = () => rij() * 4;           // zoveel op een bladzijde

registreer("uitrusting", (id = null) => {
  const G = GEBIED[id && GEBIED[id]?.kamp ? id : kampVan(save)], K = G.kamp;
  const { wrap, stage, scherm, ui } = podium(K.bg);
  S.sfeer(K.sfeer);
  const staand = document.documentElement.classList.contains("staand");
  const ik = figuur(stage, lookSpeler(), staand ? 320 : 470, staand ? 0 : -20);
  startLoop(() => [ik]);
  naarPose(ik, "borst", 10).then(() => naarPose(ik, "staan", 500));

  const plaatje = itemPlaatje(save);
  let filter = "alles", kies = null, pas = null, blad = 0;
  const P = zijpaneel(scherm, { kant: "links" });
  P.inhoud.parentElement.classList.add("kist");
  const herbouw = () => wisselLook(ik, lookSpeler(save, heelAan(save, pas ? { ...save.aan, [itemVan(pas).slot]: pas.uid } : save.aan)));
  const bord = titelbord("UITRUSTING", "");
  zet(ui.links, terugKnop(() => ga("kamp", G.id), "Terug"), bord, geld(save));
  // staand is er in de balk geen plek voor: daar ga je via Kisten
  if (!staand) ui.rechts.prepend(knop("Verzameling", () => ga("verzameling", G.id, "uitrusting"), { icoon: "ster", stapel: true, titel: "Alle epische en legendarische stukken", toets: "v" }));
  if (!staand) ui.rechts.prepend(knop("Moves", () => ga("moves", G.id, null, "uitrusting"), { icoon: "vuur", stapel: true, titel: "Je moves: kies welke je meeneemt", toets: "m" }));
  ui.rechts.prepend(knop("Strijder", () => toonStrijder(scherm, save), { icoon: "gezicht", stapel: true, titel: "Jouw strijder: alle getallen", toets: "j" }));
  // liggend: de gedragen vakken naast je strijder, over het beeld heen
  const pop = el("div", { className: "pop" });
  scherm.append(pop);
  vulMet(app(), wrap);

  const draagt = (x) => save.aan[itemVan(x)?.slot] === x.uid;
  const gedragen = (slot) => exemplaar(save, save.aan[slot]);
  // de tas: wat je hebt en niet draagt
  const tas = () => save.inventaris.filter((x) => !draagt(x) && (!FILTERS.find((f) => f.id === filter).slots || FILTERS.find((f) => f.id === filter).slots.includes(ITEM[x.basis].slot)))
    .sort((a, b) => VOLGORDE.indexOf(ITEM[a.basis].slot) - VOLGORDE.indexOf(ITEM[b.basis].slot) || ITEM[b.basis].prijs - ITEM[a.basis].prijs || (b.niveau ?? 0) - (a.niveau ?? 0));

  // één vakje: plaatje (stil), rand in de kleur van de zeldzaamheid, waarde en niveau erop
  function ding(x, { slot = null, klik } = {}) {
    if (!x || isLeeg(itemVan(x).id)) return vak({ leeg: true, titel: slot ? `${slotNaam(slot)}: niks` : "", beeld: icoon(SLOTICOON[slot] ?? "kist", 3, { cls: "celleeg" }), onclick: klik });
    const z = zeldzaamVan(x), w = kernWaarde(x);
    return vak({
      beeld: plaatje(x, { maat: "vak", snel: 0, yaw: 35 }), kleur: z.kleur, niveau: x.niveau, titel: `${itemVan(x).naam} (${z.naam})`, gekozen: kies?.uid === x.uid, past: pas?.uid === x.uid, onclick: klik,
      hoek: w ? vakwaarde(w.icoon, w.tekst, w.uitleg) : null });
  }
  const slotNaam = (slot) => ({ wapen: "Wapen", afstand: "Afstand", schild: "Schild", helm: "Helm", pantser: "Borst", armen: "Armen", benen: "Benen", boven: "Boven", onder: "Broek", schoenen: "Schoenen", mantel: "Mantel", sieraad: "Sieraad" })[slot];
  const gedragenVak = (slot) => {
    const x = gedragen(slot);
    return el("div", { className: "popvak" }, ding(x, { slot, klik: () => { filter = filterVan(slot).id; blad = 0; kies = x && !isLeeg(itemVan(x).id) ? x : null; pas = null; herbouw(); teken(); } }), el("small", { textContent: slotNaam(slot) }));
  };

  function teken() {
    const lijst = tas();
    bord.bij("UITRUSTING", `${save.inventaris.length} spullen`);
    zet(pop, el("div", { className: "popkolom links" }, ...LINKS.map(gedragenVak)), el("div", { className: "popkolom rechts" }, ...RECHTS.map(gedragenVak)));
    P.kop("TAS");
    const { deel, balk } = bladzijden(lijst, per(), blad, (n) => { blad = n; teken(); });
    const cellen = deel.map((x) => ding(x, { klik: () => kiesX(x) }));
    const R = rij(), n = Math.max(R * 2, Math.ceil((cellen.length + (balk ? 0 : 1)) / R) * R);
    while (cellen.length < n) cellen.push(vak({ leeg: true }));
    P.vul(
      filterknoppen(FILTERS, filter, (f) => { filter = f; blad = 0; pas = null; kies = null; herbouw(); teken(); }),
      vakken(...cellen),
      balk,
      kies ? uitgelicht(kies) : hint(lijst.length ? "Tik iets aan om het te bekijken en te passen." : "Hier zit niks van deze soort in je tas. De smid en de kleermaakster verkopen meer."));
  }
  // ← → (of ↑ ↓): het vorige of volgende ding in je tas
  const blader = (d) => () => { const l = tas(), i = l.findIndex((x) => x.uid === kies?.uid); const n = (i + d + l.length) % l.length; if (l.length) { blad = bladVan(n, per()); kiesX(l[n]); } };
  schermToetsen({ arrowleft: blader(-1), arrowup: blader(-1), arrowright: blader(1), arrowdown: blader(1) });
  function kiesX(x) { kies = x; pas = draagt(x) ? null : x; herbouw(); teken(); P.inhoud.querySelector(".kistdetail")?.scrollIntoView({ block: "nearest", behavior: "smooth" }); }

  // het gekozen ding (zoals een tooltip in een RPG)
  function uitgelicht(x) {
    const it = itemVan(x), aan = draagt(x), z = zeldzaamVan(x), naar = standaardVoor(it.slot);
    // een eis (spel/level.js): pas aantrekken met genoeg punten in die stat
    const mist = aan ? [] : eisMist(save, it.eis);
    const knoppen = [
      aan && naar !== x.uid ? knop("Uittrekken", () => trekAan(exemplaar(save, naar)), { toets: "u" }) : null,
      !aan && !mist.length ? knop("Aantrekken", () => trekAan(x), { hoofd: true, toets: "enter" }) : null,
      !aan && mist.length ? knop(eerstTekst(mist), null, { uit: true }) : null,
    ].filter(Boolean);
    const vp = kanVerkopen(x) ? verkoopPrijs(x) : 0;
    return detail({ naam: it.naam, kleur: z.kleur, sub: soortTekst(x), beeld: plaatje(x, { maat: "groot", snel: 1.6 }), knoppen, chips: [
      aan ? chip("draag je", "groen") : null,
      eisChip(it.eis, mist),
      vp ? chip(`waard ${vp}`, "", `Bij de ${it.winkel === "smid" ? "smid" : "kleermaakster"} krijg je hier ${vp} sestertii voor`) : null] },
      pas?.uid === x.uid ? verschil(save, { ...save.aan, [it.slot]: x.uid }) : it.tekst ? detailtekst(it.tekst) : null,
      itemStats(x, save),
      historie(it));
  }
  function trekAan(x) {
    if (!isLeeg(itemVan(x).id)) { vlieg(scherm, P.inhoud.querySelector("canvas.detbeeld"), ik.canvas); wait(330).then(() => naarPose(ik, "borst", 90)).then(() => naarPose(ik, "staan", 350)); }
    handel("draag", { slot: itemVan(x).slot, ref: x.uid }); kies = isLeeg(itemVan(x).id) ? null : x; pas = null;
    S.speel("ritsel", { vol: 0.5 }); herbouw(); teken();
  }
  teken();
});
