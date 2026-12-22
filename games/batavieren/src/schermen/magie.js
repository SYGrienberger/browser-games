// De magiewinkel (Moeder Wiske, Oude Gunna): rechts de spreuken, links jouw spullen waar die spreuk op past. Kies er een,
// en je ziet wat er verandert. Op een ding past één gekochte spreuk (data/betovering.js, spel/betoveren.js).
// ga("magie", gebiedId)
import { app, vulMet } from "../kern/dom.js";
import { registreer, ga } from "../kern/schermen.js";
import { save, bewaar } from "../kern/opslag.js";
import { handel, Nee } from "../kern/handel.js";
import { schermToetsen } from "../kern/toetsen.js";
import { ITEM } from "../spel/winkel.js";
import { zeldzaamVan } from "../spel/inventaris.js";
import { MODS } from "../spel/mods.js";
import { past, gekocht, heeftSpreuk, prijsVan, metSpreuk } from "../spel/betoveren.js";
import { MAGIE } from "../data/betovering.js";
import { WINKELS } from "../data/winkels.js";
import { ruimte } from "./winkel/ruimte.js";
import { zijpaneel, zet, knop, terugKnop, titelbord, geld, rail, chip, waar, waren, bladzijden, detail, detailtekst, uitlegregel, hint } from "../ui/onderdelen.js";
import { itemStats, soortTekst } from "../ui/stats.js";
import { toonStrijder, itemPlaatje } from "../ui/strijder.js";
import * as S from "../kern/geluid.js";

const PER = 8;
registreer("magie", (gebiedId) => {
  const M = MAGIE[gebiedId], W = WINKELS[gebiedId]?.magie;
  if (!W || !M?.open(save)) return ga("kamp", gebiedId);
  const R = ruimte(gebiedId, "magie"), { wrap, scherm, ui, zeg, bezoek } = R;
  const AFD = M.spreuken.map((s) => ({ id: s.id, naam: MODS[s.id].naam, kort: s.kort, icoon: s.icoon }));
  let spreuk = M.spreuken[0], kies = null, blad = 0;
  const P = zijpaneel(scherm, { kant: "links" }), plaatje = itemPlaatje(save);
  const aan = (x) => save.aan[ITEM[x.basis].slot] === x.uid;
  // wat je draagt eerst, dan het duurste
  const lijst = () => save.inventaris.filter((x) => past(spreuk, x)).sort((a, b) => aan(b) - aan(a) || ITEM[b.basis].prijs - ITEM[a.basis].prijs);
  zet(ui.links, terugKnop(R.vertrek, "Terug naar het kamp"), titelbord(W.titel), geld(save));
  ui.rechts.prepend(knop("Strijder", () => toonStrijder(scherm, save), { icoon: "gezicht", stapel: true, titel: "Jouw strijder: alle getallen", toets: "j" }));
  vulMet(app(), wrap);
  const blader = (d) => () => { const l = lijst(); if (!l.length) return; const i = (l.findIndex((x) => x.uid === kies) + d + l.length) % l.length; kies = l[i].uid; blad = Math.floor(i / PER); teken(); };
  schermToetsen({ arrowleft: blader(-1), arrowup: blader(-1), arrowright: blader(1), arrowdown: blader(1) });

  function teken() {
    zet(ui.rail, rail(AFD, spreuk.id, (id) => { spreuk = M.spreuken.find((s) => s.id === id); kies = null; blad = 0; teken(); P.inhoud.scrollTop = 0; }));
    const l = lijst(), x = l.find((i) => i.uid === kies) ?? l[0]; kies = x?.uid ?? null;
    const { deel, balk } = bladzijden(l, PER, blad, (n) => { blad = n; teken(); });
    P.kop(MODS[spreuk.id].naam.toUpperCase());
    P.vul(uitlegregel(`${spreuk.tekst} (${MODS[spreuk.id].tekst(spreuk)})`),
      l.length ? waren(...deel.map((i) => waar(ITEM[i.basis].naam, () => { kies = i.uid; teken(); }, { beeld: plaatje(i), kleur: zeldzaamVan(i).kleur, aan: aan(i), gekozen: i.uid === kies, sub: heeftSpreuk(spreuk, i) ? "zit erop" : aan(i) ? "aan" : "van jou" }))) : hint("Je hebt niets waar deze spreuk op past."),
      balk, x ? uitgelicht(x) : null);
  }
  function uitgelicht(x) {
    const zit = heeftSpreuk(spreuk, x), prijs = prijsVan(save, spreuk), oud = gekocht(x);
    return detail({ naam: ITEM[x.basis].naam, kleur: zeldzaamVan(x).kleur, titel: soortTekst(x), chips: [
      aan(x) ? chip("draag je", "groen") : null, oud && !zit ? chip(`${MODS[oud.id].naam} gaat eraf`, "rood", "Op een ding past één gekochte spreuk") : null],
    knoppen: [zit ? knop("Zit er al op", null, { uit: true }) : knop("Betoveren", () => betover(x), { hoofd: true, icoon: prijs ? "munt" : null, sub: prijs ? `${prijs}` : "gratis", klas: prijs > save.goud ? "teduur" : "", toets: "enter" })] },
    zit ? null : detailtekst("Zo wordt hij:"), itemStats(zit ? x : metSpreuk(x, spreuk), save));
  }
  async function betover(x) {
    try { handel("betover", { gebied: gebiedId, uid: x.uid, spreuk: spreuk.id }); }
    catch (e) { if (!(e instanceof Nee)) throw e; zeg("duur"); return; }
    bezoek.kocht = true; bewaar(); teken(); S.speel("munten"); zeg("gekocht");
    await R.blij();
  }
  teken();
});
