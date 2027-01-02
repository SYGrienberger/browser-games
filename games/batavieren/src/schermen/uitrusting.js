// Je spullen (het kistje op het scherm Strijder): je strijder met om zich heen de vakken van wat hij draagt, en in het paneel
// je tas. Elk vakje toont in één oogopslag het level, hoe bijzonder het is (de rand) en of het beter (+) of slechter (−) is
// dan wat je nu draagt (ui/stats/weegt.js). Alles in één keer: uitrusting/beste.js. Tik op een gedragen vak om alleen die plek te zien. Onder de tas het gekozen
// ding, kort; alle getallen staan achter Details (uitrusting/details.js). Verkopen en slopen: uitrusting/verkopen.js.
// ga("uitrusting", gebiedId)
import { el, app, vulMet, wait } from "../kern/dom.js";
import { registreer, ga } from "../kern/schermen.js";
import { save } from "../kern/opslag.js";
import { handel } from "../kern/handel.js";
import { schermToetsen } from "../kern/toetsen.js";
import { podium, figuur, startLoop, naarPose, lookSpeler, wisselLook } from "../kern/podium.js";
import { heelAan } from "../spel/winkel.js";
import { ITEM } from "../data/items.js";
import { eisMist } from "../spel/level.js";
import { exemplaar, itemVan, isLeeg, standaardVoor, zeldzaamVan, kanVerkopen } from "../spel/inventaris.js";
import { GEBIED, kampVan } from "../data/gebieden.js";
import { zijpaneel, zet, knop, terugKnop, titelbord, geld, chip, filterknoppen, bladzijden, bladVan, vak, vakken, detail, hint } from "../ui/onderdelen.js";
import { soortTekst, kernWaarde, verschil, eisChip, eerstTekst, lvTekst } from "../ui/stats.js";
import { weger } from "../ui/stats/weegt.js";
import { oudTekst, OUD_UITLEG } from "../ui/stats/oud.js";
import { itemPlaatje } from "../ui/strijder.js";
import { sleepdraai } from "../ui/sleepdraai.js";
import { vlieg } from "../ui/vlieg.js";
import { icoon } from "../ui/pixel.js";
import * as S from "../kern/geluid.js";
import { toonDetails } from "./uitrusting/details.js";
import { maakVerkopen } from "./uitrusting/verkopen.js";
import { maakBeste } from "./uitrusting/beste.js";

// De gedragen vakken: links van je strijder (bescherming en opsmuk), rechts (wapen en kleding).
const LINKS = ["helm", "pantser", "armen", "benen", "mantel", "sieraad"];
const RECHTS = ["wapen", "afstand", "schild", "boven", "onder", "schoenen"];
// Per plek: het icoon van een leeg vak, en de naam.
const SLOT = { wapen: ["zwaard", "Wapen"], afstand: ["afstand", "Afstand"], schild: ["schild", "Schild"], helm: ["helm", "Helm"], pantser: ["pantser", "Borst"], armen: ["leden", "Armen"], benen: ["leden", "Benen"], boven: ["boven", "Boven"], onder: ["onder", "Broek"], schoenen: ["schoenen", "Schoenen"], mantel: ["mantel", "Mantel"], sieraad: ["sieraad", "Sieraad"] };
const FILTERS = [
  { id: "alles", naam: "Alles", icoon: "kist", slots: [...RECHTS, ...LINKS] },
  { id: "wapens", naam: "Wapens en schilden", kort: "Wapens", icoon: "zwaard", slots: ["wapen", "afstand", "schild"] },
  { id: "pantser", naam: "Pantser", icoon: "pantser", slots: ["helm", "pantser", "armen", "benen"] },
  { id: "kleren", naam: "Kleren en sieraden", kort: "Kleren", icoon: "boven", slots: ["boven", "onder", "schoenen", "mantel", "sieraad"] },
];
const VOLGORDE = [...RECHTS, ...LINKS], RIJ = 6, PER = RIJ * 2;

registreer("uitrusting", (id = null) => {
  const G = GEBIED[id && GEBIED[id]?.kamp ? id : kampVan(save)], K = G.kamp, staand = document.documentElement.classList.contains("staand");
  const { wrap, stage, scherm, ui } = podium(K.bg);
  S.sfeer(K.sfeer); scherm.classList.add("stilbeeld");
  const ik = figuur(stage, lookSpeler(), staand ? 320 : 150, staand ? 0 : -20);
  startLoop(() => [ik]); sleepdraai(stage, ik);
  naarPose(ik, "borst", 10).then(() => naarPose(ik, "staan", 500));

  const plaatje = itemPlaatje(save);
  // plek: alleen deze plek (een tik op een gedragen vak); verkoopt: je kiest wat weg mag
  let filter = "alles", plek = null, kies = null, pas = null, blad = 0, verkoopt = false, weegt = null;
  const P = zijpaneel(scherm, { kant: "rechts" }), V = maakVerkopen({ save, teken: () => teken() });
  const beste = maakBeste({ save, gedaan: (nieuw) => { kies = pas = null; blad = 0; S.speel("ritsel", { vol: 0.6 }); if (nieuw.length) { S.speel("munten", { vol: 0.35, toon: 1.3 }); naarPose(ik, "juich", 200).then(() => naarPose(ik, "staan", 600)); } herbouw(); teken(); toonKeus(); } });
  P.el.classList.add("tasvak");
  const herbouw = () => wisselLook(ik, lookSpeler(save, heelAan(save, pas ? { ...save.aan, [itemVan(pas).slot]: pas.uid } : save.aan)));
  const bord = titelbord("SPULLEN", ""), stop = () => { verkoopt = false; V.leeg(); blad = 0; teken(); };
  zet(ui.links, terugKnop(() => (verkoopt ? stop() : ga("strijder", G.id)), "Terug"), bord, geld(save));
  // staand is er in de balk geen plek voor de verzameling: daar ga je via Kisten
  if (!staand) ui.rechts.prepend(knop("Verzameling", () => ga("verzameling", G.id, "uitrusting"), { icoon: "ster", stapel: true, titel: "Alle epische en legendarische stukken", toets: "v" }));
  ui.rechts.prepend(knop("Kisten", () => ga("kisten", G.id, "uitrusting"), { icoon: "kist", stapel: true, klas: save.kisten.length ? "tip" : "", titel: save.kisten.length ? `Kisten: ${save.kisten.length} om te openen` : "Kisten: hoe je ze verdient", toets: "c" }));
  const pop = el("div", { className: "pop" });
  scherm.append(pop);
  vulMet(app(), wrap);

  const draagt = (x) => save.aan[itemVan(x)?.slot] === x.uid, slotVan = (x) => ITEM[x.basis].slot;
  // de tas: wat je hebt en niet draagt; wat beter is eerst
  function tas() {
    const slots = plek ? [plek] : FILTERS.find((f) => f.id === filter).slots;
    return save.inventaris.filter((x) => !draagt(x) && slots.includes(slotVan(x)) && (!verkoopt || kanVerkopen(x))).map((x) => [x, weegt(x) > 0])
      .sort(([a, p], [b, q]) => q - p || VOLGORDE.indexOf(slotVan(a)) - VOLGORDE.indexOf(slotVan(b)) || ITEM[b.basis].prijs - ITEM[a.basis].prijs || (b.niveau ?? 0) - (a.niveau ?? 0)).map(([x]) => x);
  }
  const wat = (d) => (d > 0 ? ", beter dan wat je draagt" : d < 0 ? ", slechter dan wat je draagt" : "");
  function ding(x, { klik, oordeel = 0 }) {
    const z = zeldzaamVan(x);
    return vak({ beeld: plaatje(x, { maat: "vak", snel: 0, yaw: 35 }), kleur: z.kleur, niveau: lvTekst(x), oordeel, vink: verkoopt && V.heeft(x), gekozen: kies?.uid === x.uid, past: pas?.uid === x.uid,
      titel: `${itemVan(x).naam} (${z.naam}, ${lvTekst(x)}${wat(oordeel)})`, onclick: klik });
  }
  function gedragenVak(slot) {
    const x = exemplaar(save, save.aan[slot]), leeg = !x || isLeeg(x.basis);
    const klik = () => { if (verkoopt) return; plek = slot; blad = 0; kies = leeg ? null : x; pas = null; herbouw(); teken(); };
    return el("div", { className: "popvak" }, leeg ? vak({ leeg: true, titel: `${SLOT[slot][1]}: niks`, beeld: icoon(SLOT[slot][0], 3, { cls: "celleeg" }), onclick: klik }) : ding(x, { klik }), el("small", { textContent: SLOT[slot][1] }));
  }

  function teken() {
    weegt = weger(save); beste.kijk();
    const lijst = tas();
    bord.bij(verkoopt ? "OPRUIMEN" : "SPULLEN", `${save.inventaris.length} spullen`);
    zet(pop, el("div", { className: "popkolom links" }, ...LINKS.map(gedragenVak)), el("div", { className: "popkolom rechts" }, ...RECHTS.map(gedragenVak)));
    P.kop(verkoopt ? "TIK AAN WAT WEG MAG" : plek ? `JE SPULLEN · ${SLOT[plek][1].toUpperCase()}` : "JE SPULLEN");
    const { deel, balk } = bladzijden(lijst, PER, blad, (n) => { blad = n; teken(); });
    const cellen = deel.map((x) => ding(x, { oordeel: weegt(x), klik: () => (verkoopt ? V.kies(x) : kiesX(x)) }));
    while (cellen.length < PER) cellen.push(vak({ leeg: true }));
    P.vul(
      filterknoppen(FILTERS, plek ? null : filter, (f) => { filter = f; plek = null; blad = 0; pas = null; kies = null; herbouw(); teken(); }),
      verkoopt ? null : beste.knop(), vakken(...cellen), balk,
      verkoopt ? V.knoppen(lijst, weegt) : [
        kies ? uitgelicht(kies) : beste.uitslag() ?? hint(lijst.length ? "Tik iets aan om het te bekijken en te passen." : "Hier zit niks van deze soort in je tas. De smid en de kleermaakster verkopen meer."),
        knop("Verkopen of slopen", () => { verkoopt = true; kies = pas = null; blad = 0; herbouw(); teken(); }, { icoon: "munt", toets: "x" })]);
  }
  // ← → (of ↑ ↓): het vorige of volgende ding in je tas
  const blader = (d) => () => { if (verkoopt) return; const l = tas(), i = l.findIndex((x) => x.uid === kies?.uid), n = (i + d + l.length) % l.length; if (l.length) { blad = bladVan(n, PER); kiesX(l[n]); } };
  schermToetsen({ arrowleft: blader(-1), arrowup: blader(-1), arrowright: blader(1), arrowdown: blader(1) });
  function kiesX(x) { beste.leeg(); kies = x; pas = draagt(x) ? null : x; herbouw(); teken(); toonKeus(); }
  function toonKeus() { P.inhoud.querySelector(".detail")?.scrollIntoView({ block: "nearest", behavior: "smooth" }); }

  // het gekozen ding, kort: wat het is, wat er verandert, en wat je ermee kunt
  function uitgelicht(x) {
    const it = itemVan(x), aan = draagt(x), naar = standaardVoor(it.slot), w = kernWaarde(x);
    // een eis (spel/level.js): pas aantrekken met genoeg punten in die stat
    const mist = aan ? [] : eisMist(save, it.eis);
    return detail({ naam: it.naam, kleur: zeldzaamVan(x).kleur, sub: `${soortTekst(x)}${w ? ` · ${w.tekst} ${w.uitleg}` : ""}`, beeld: plaatje(x, { maat: "groot", snel: 1.6 }), knoppen: [
      aan && naar !== x.uid ? knop("Uittrekken", () => trekAan(exemplaar(save, naar)), { toets: "u" }) : null,
      !aan && !mist.length ? knop("Aantrekken", () => trekAan(x), { hoofd: true, toets: "enter" }) : null,
      !aan && mist.length ? knop(eerstTekst(mist), null, { uit: true }) : null,
      knop("Details", () => toonDetails(scherm, save, x, plaatje), { titel: "Alle getallen, naast wat je nu draagt", toets: "d" }),
    ].filter(Boolean), chips: [aan ? chip("draag je", "groen") : null, oudTekst(x, save) ? chip(oudTekst(x, save), "rood", OUD_UITLEG) : null, mist.length ? eisChip(it.eis, mist) : null] },
    aan ? null : verschil(save, { ...save.aan, [it.slot]: x.uid }));
  }
  function trekAan(x) {
    if (!isLeeg(itemVan(x).id)) { vlieg(scherm, P.inhoud.querySelector("canvas.detbeeld"), ik.canvas); wait(330).then(() => naarPose(ik, "borst", 90)).then(() => naarPose(ik, "staan", 350)); }
    handel("draag", { slot: itemVan(x).slot, ref: x.uid }); kies = isLeeg(itemVan(x).id) ? null : x; pas = null;
    S.speel("ritsel", { vol: 0.5 }); herbouw(); teken();
  }
  teken();
});
