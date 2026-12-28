// Een winkel in het kamp: je loopt naar binnen, de verkoper staat achter de toonbank en zegt
// iets (met stem). Rechts de afdelingen, links de waren als ronddraaiende tegels; tik erop om
// het te passen en te zien wat er verandert. Wat je koopt wordt een exemplaar in je inventaris
// (spel/inventaris.js): je kunt het verkopen (voor een derde) en hetzelfde nog eens kopen. Verven
// (afdeling Verf) is gratis en per exemplaar. Verbeteren (Lv 2 tot 6) kost geld: winkel/smeden.js.
// De ruimte zelf (verkoper, toonbank, stem): winkel/ruimte.js. Spreuken koop je in schermen/magie.js.
// ga("winkel", gebiedId, "smid" | "kleermaker" | "magie")
import { isApp } from "../kern/app.js";
import { app, vulMet } from "../kern/dom.js";
import { registreer, ga } from "../kern/schermen.js";
import { save, bewaar } from "../kern/opslag.js";
import { lookSpeler, wisselLook } from "../kern/podium.js";
import { ruimte } from "./winkel/ruimte.js";
import { maakSmederij } from "./winkel/smeden.js";
import { teVerbeteren, prijsVoor } from "../spel/smeden.js";
import { PATTERNS } from "../spel/figuur.js";
import { ITEM, TABS, VERF, inWinkel, heelAan } from "../spel/winkel.js";
import { eisMist } from "../spel/level.js";
import { exemplaar, exemplarenVan, basisVan, isLeeg, kanVerkopen, verkoopPrijs, zeldzaamVan } from "../spel/inventaris.js";
import { handel, Nee } from "../kern/handel.js";
import { schermToetsen } from "../kern/toetsen.js";
import { WINKELS } from "../data/winkels.js";
import { zijpaneel, zet, knop, terugKnop, titelbord, geld, rail, chip, stalen, keuzes, waar, waren, kader, labelrij, bladzijden, bladVan, detail, detailtekst, hint } from "../ui/onderdelen.js";
import { itemStats, historie, soortTekst, verschil, eisChip, eerstTekst, lvVan } from "../ui/stats.js";
import { toonStrijder, itemPlaatje } from "../ui/strijder.js";
import * as S from "../kern/geluid.js";

// Zoveel waren op een bladzijde.
const PER = 12;

registreer("winkel", (gebiedId, soort) => {
  const W = WINKELS[gebiedId]?.[soort];
  if (!W?.verkoper) return ga("kamp", gebiedId);
  if (soort === "magie") return ga("magie", gebiedId);
  const R = ruimte(gebiedId, soort), { wrap, scherm, ui, ik, zeg, bezoek } = R;

  // De winkel volgt de vaste indeling (ui/onderdelen.js): links terug, het bord en je geld; rechts
  // de afdelingen (rail); links het paneel met de waren als tegels en daaronder wat je gekozen hebt.
  const AFD = [...TABS[soort], { id: "beter", naam: "Verbeteren", kort: "Beter", icoon: "hamer" }, { id: "verf", naam: "Verven (gratis)", kort: "Verf", icoon: "kwast" }];
  let tab = AFD[0].id, kies = null, pas = null, blad = null, zeker = null;
  const afd = () => AFD.find((a) => a.id === tab);
  // jouw exemplaar van een item: wat je ervan draagt, anders het eerste dat je hebt
  const draagt = (it) => basisVan(save.aan[it.slot]) === it.id;
  const mijn = (it) => (draagt(it) ? exemplaar(save, save.aan[it.slot]) : exemplarenVan(save, it.id)[0]) ?? null;
  const refVan = (it) => (isLeeg(it.id) ? it.id : mijn(it)?.uid ?? it.id);
  const herbouw = () => wisselLook(ik, lookSpeler(save, pas ? heelAan(save, { ...save.aan, [pas.slot]: refVan(pas) }) : heelAan(save)));
  const P = zijpaneel(scherm, { kant: "links" });
  const plaatje = itemPlaatje(save);
  const beter = maakSmederij({ scherm, stage: R.stage, save, gebied: gebiedId, soort, plaatje, doe, teken: () => { herbouw(); teken(); }, klaar: () => { bezoek.kocht = true; bewaar(); S.speel("munten"); zeg("gekocht"); R.blij(); } });
  const bord = titelbord(W.titel);
  zet(ui.links, terugKnop(R.vertrek, "Terug naar het kamp"), bord, geld(save));
  ui.rechts.prepend(knop("Details", () => toonStrijder(scherm, save), { icoon: "gezicht", stapel: true, titel: "Jouw strijder: alle getallen", toets: "j" }));
  vulMet(app(), wrap);
  // ← → (of ↑ ↓): het vorige of volgende ding in deze afdeling
  const blader = (d) => () => { if (tab === "verf") return; if (tab === "beter") { beter.blader(d); return; } const l = inWinkel(save, gebiedId, soort, tab), i = l.findIndex((x) => x.id === kies?.id); const n = (i + d + l.length) % l.length; if (l.length) { blad = bladVan(n, PER); kiesItem(l[n]); } };
  schermToetsen({ arrowleft: blader(-1), arrowup: blader(-1), arrowright: blader(1), arrowdown: blader(1) });

  function naarAfdeling(id) {
    tab = id; pas = null; kies = null; blad = null; herbouw(); teken(); P.inhoud.scrollTop = 0;
  }

  function teken() {
    zet(ui.rail, rail(AFD, tab, naarAfdeling));
    if (tab === "verf") { P.kop("VERVEN · GRATIS"); P.vul(verf()); return; }
    if (tab === "beter") { beter.vul(P); return; }
    const lijst = inWinkel(save, gebiedId, soort, tab);
    kies = (kies && lijst.find((i) => i.id === kies.id)) ?? lijst.find(draagt) ?? lijst[0];
    blad ??= bladVan(lijst.indexOf(kies), PER);
    P.kop(afd().naam.toUpperCase());
    const { deel, balk } = bladzijden(lijst, PER, blad, (n) => { blad = n; teken(); });
    const tegels = deel.map((it) => {
      const x = mijn(it), n = exemplarenVan(save, it.id).length, heb = !!x || isLeeg(it.id), aan = draagt(it);
      const mist = aan ? [] : eisMist(save, it.eis);
      return waar(it.naam, () => kiesItem(it), {
        beeld: plaatje(x ?? it), kleur: zeldzaamVan(x ?? exemplaar(save, it.id)).kleur, aan, gekozen: kies?.id === it.id, duur: (!heb && it.prijs > save.goud) || mist.length > 0,
        sub: aan ? "aan" : mist.length ? `${mist[0].naam} ${mist[0].nodig}` : heb ? (n > 1 ? `van jou ×${n}` : "van jou") : it.prijs ? `${it.prijs}` : "gratis" });
    });
    P.vul(waren(...tegels), balk, kies ? uitgelicht(kies) : hint("Hier verkopen ze niks van deze soort."));
  }
  function kiesItem(it) {
    kies = it; pas = draagt(it) ? null : it; zeker = null;
    herbouw(); teken();
  }
  // het gekozen item: naam, wat je ermee kunt, alle getallen, het verschil en de knoppen
  function uitgelicht(it) {
    const x = mijn(it), heb = !!x || isLeeg(it.id), aan = draagt(it);
    const vp = x && kanVerkopen(x) ? verkoopPrijs(x) : 0;
    // een eis (spel/level.js): eerst punten in die stat, dan pas kopen of aantrekken
    const mist = aan ? [] : eisMist(save, it.eis), eerst = eerstTekst(mist);
    const knoppen = [
      aan ? knop("Draag je al", null, { uit: true }) : null,
      eerst && !aan ? knop(eerst, null, { uit: true, titel: `Je hebt ${mist.map((m) => `${m.naam} ${m.heb}`).join(" en ")}. Verdeel je punten bij training in het kamp.` }) : null,
      heb && !aan && !eerst ? knop("Aantrekken", () => trekAan(it), { hoofd: true, toets: "enter" }) : null,
      !heb && !eerst ? knop(it.prijs ? `Kopen` : "Pakken", () => koop(it), { hoofd: true, icoon: it.prijs ? "munt" : null, sub: it.prijs ? `${it.prijs}` : null, klas: it.prijs > save.goud ? "teduur" : "", toets: "enter" }) : null,
      heb && it.prijs ? knop("Nog een", () => koop(it), { titel: `Nog een kopen (${it.prijs})`, sub: `${it.prijs}`, klas: it.prijs > save.goud ? "teduur" : "", toets: "+" }) : null,
      teVerbeteren(x) && !x.los && prijsVoor(x) ? knop("Verbeteren", () => { naarAfdeling("beter"); beter.kies(x); }, { sub: `naar Lv ${lvVan(x) + 1}`, titel: `Een stap beter maken voor ${prijsVoor(x)} sestertii`, toets: "b" }) : null,
      vp ? knop(zeker === x.uid ? "Zeker?" : "Verkopen", () => verkoopX(x), { sub: `+${vp}`, klas: zeker === x.uid ? "teduur" : "", titel: `Verkopen voor ${vp} goud`, toets: "v" }) : null,
    ];
    const z = x ?? exemplaar(save, it.id);
    return detail({ naam: it.naam, kleur: zeldzaamVan(z).kleur, titel: soortTekst(z), knoppen, chips: [
      aan ? chip("draag je", "groen") : heb ? chip("van jou") : null,
      eisChip(it.eis, mist),
      !it.buit && it.waar.includes(gebiedId) ? null : chip("niet van hier", "", "Dit verkopen ze hier niet, maar het is wel van jou")] },
      // past je het, dan zie je wat er verandert; anders wat het is (op de computer allebei, en het
      // verschil met wat je nu draagt ook zonder te passen)
      !aan && (pas?.id === it.id || !isApp) ? verschil(save, { ...save.aan, [it.slot]: refVan(it) }) : null,
      it.tekst && (isApp ? pas?.id !== it.id : true) ? detailtekst(it.tekst) : null,
      itemStats(x ?? it, save), historie(it));
  }
  // gratis verven: elk ding dat je aan hebt uit deze winkel met een kleur (elk exemplaar zijn eigen kleur)
  function verf() {
    const zet = (x, veld, c) => { if (doe("verf", { uid: x.uid, veld, waarde: c })) { herbouw(); teken(); } };
    const rij = (label, x, veld, lijst = VERF) => labelrij(label, stalen(lijst, x.verf[veld], (c) => zet(x, veld, c), (c) => c));
    const slots = [...new Set(TABS[soort].flatMap((a) => (a.id === "leden" ? ["armen", "benen"] : save.aan[a.id] ? [a.id] : [])))];
    const blokken = slots.map((slot) => exemplaar(save, save.aan[slot])).filter((x) => x?.verf && !x.los).map((x) => {
      const it = ITEM[x.basis];
      const rijen = it.kleur === "boven" ? [rij("Stof", x, "kleur"), rij("Rand", x, "trim")] : it.kleur === "schild" ? [rij("Kleur 1", x, "kleur"), rij("Kleur 2", x, "kleur2"),
        labelrij("Patroon", keuzes(PATTERNS.map((p) => [p, p]), x.verf.patroon, (p) => zet(x, "patroon", p)))] : [rij("Kleur", x, "kleur")];
      return kader(it.naam, ...rijen);
    });
    return blokken.length ? blokken : hint("Je draagt nog niks uit deze winkel dat je kunt verven.");
  }
  // een handeling (spel/handelingen.js): meteen hier, daarna ook op de server. Mag het niet: false.
  function doe(soort, args) {
    try { handel(soort, args); return true; }
    catch (e) { if (!(e instanceof Nee)) throw e; zeg("duur"); return false; }
  }
  async function koop(it) {
    if (save.goud < it.prijs) { zeg("duur"); return; }
    if (!doe("koop", { basis: it.id, gebied: gebiedId })) return;
    bezoek.kocht = true; pas = null; zeker = null; bewaar();
    herbouw(); teken(); S.speel("munten"); zeg("gekocht");
    await R.blij();
  }
  function trekAan(it) { doe("draag", { slot: it.slot, ref: refVan(it) }); pas = null; herbouw(); teken(); }
  // verkopen: eerst "Zeker?", bij de tweede tik weg (droeg je het, dan trek je het uit)
  function verkoopX(x) {
    if (zeker !== x.uid) { zeker = x.uid; teken(); return; }
    zeker = null; doe("verkoop", { uid: x.uid }); pas = null;
    herbouw(); teken(); S.speel("munten"); zeg("gekocht");
  }
  teken();
});
