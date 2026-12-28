// Winkel en smid: de winkels verkopen alleen de basis, en verbeteren kost elke stap meer, doet altijd iets en levert
// bij verkoop nooit winst op. Hoe sterk het maakt, meet scripts/balans/smeden.js.
import { TWEELING } from "../../src/data/items/stijlkleren.js";
import { faal } from "./hulp.js";
import { REGELS } from "../../src/data/gevechten.js";
import { STAT_IDS } from "../../src/spel/level.js";
import { ITEMS, ITEM } from "../../src/data/items.js";
import { TRAP } from "../../src/data/spullen.js";
import { KISTEN } from "../../src/data/kisten.js";
import { inKist } from "../../src/spel/buit.js";
import { handel, Nee } from "../../src/spel/handelingen.js";
import { geef, verkoopPrijs, waarden } from "../../src/spel/inventaris.js";
import { MAX_NIVEAU } from "../../src/spel/niveau.js";
import { teVerbeteren, prijsVoor, eenBeter } from "../../src/spel/smeden.js";
import { EXTRAS, keuzesVoor, openKeuze, inWoorden } from "../../src/spel/extras.js";
import { ICON } from "../../src/ui/pixel.js";
import { beterTekst } from "../../src/ui/stats/beter.js";
import { eersteBoek, metGrootboek } from "../../src/spel/grootboek.js";
import { vulAan, inWinkel } from "../../src/spel/winkel.js";

const gezien = (a, b) => JSON.stringify(a) !== JSON.stringify(b);
const wil = (waar, m) => { if (!waar) faal(`verbeteren: ${m}`); };
const nieuw = (goud = 0) => vulAan({ v: 5, ch: { naam: "Test" }, verhaal: "klaar", voortgang: { woud: 4 }, vrij: {}, vlaggen: {}, goud });
const mag = (s, soort, args) => { try { handel(s, soort, args); return true; } catch (e) { if (!(e instanceof Nee)) throw e; return false; } };

// een strijder die overal mag komen, alles kan betalen en overal punten genoeg voor heeft
const rijk = () => Object.assign(nieuw(1e6), { voortgang: Object.fromEntries(Object.values(REGELS).map((G) => [G.id, G.verhaal.length])), punten: Object.fromEntries(STAT_IDS.map((k) => [k, 50])) });

// de tweede snit van een kledingstuk (data/items/stijlkleren.js) kost en geeft precies hetzelfde als de eerste
for (const [id, als] of Object.entries(TWEELING)) {
  const [A, B] = [id, als].map((x) => ITEMS.find((it) => it.id === x)), telt = (it) => JSON.stringify([it.slot, it.look.id, it.prijs, it.bonus, it.eis, it.pantser, it.aanpassingen, it.mods]);
  wil(telt(A) === telt(B), `${id} hoort evenveel te kosten en te geven als ${als}`);
}
// de winkels: per soort één basisstuk (in de eerste twee gebieden hoogstens twee van een soort zwaard of speer)
let meeste = 0;
for (const [i, { id: gebied }] of TRAP.entries()) {
  const koop = ITEMS.filter((it) => it.winkel && it.prijs > 0 && !it.buit && it.waar.includes(gebied)), smid = koop.filter((it) => it.winkel === "smid" && it.slot !== "afstand"), basis = koop.filter((it) => !TWEELING[it.id]);
  meeste = Math.max(meeste, koop.length);
  if (i >= 2) {
    wil(smid.length === 9 && basis.length === 20, `${gebied} verkoopt ${basis.length} dingen, waarvan ${smid.length} wapens en pantser: hoort 20 en 9`);
    for (const it of smid) wil(Object.keys(it.bonus ?? {}).every((k) => k === "hp" || k === "sta") && !it.aanpassingen && !it.mods, `${it.id} is te koop en geeft meer dan leven of uithouding`);
  }
  for (const it of koop) wil(mag(rijk(), "koop", { basis: it.id, gebied }), `${it.id} staat in de winkel maar kun je niet kopen`);
  wil(koop.every((it) => it.zeldzaam === "gewoon"), `${gebied} verkoopt iets dat niet gewoon is`);
  // wat niet te koop is, zit in de kist, en koop je echt nergens
  const variant = ITEMS.filter((it) => it.buit && it.waar.includes(gebied)), K = Object.values(KISTEN).find((k) => k.gebied === gebied), uit = new Set(inKist(K).map((it) => it.id));
  for (const it of variant) {
    wil(uit.has(it.id), `${it.id} is niet te koop en zit in geen kist`);
    wil(!mag(rijk(), "koop", { basis: it.id, gebied }), `${it.id} kun je kopen`);
  }
}
{ // een variant die je al had, blijft van jou en blijft in beeld
  const s = nieuw(); geef(s, "hamer");
  wil(inWinkel(s, "woud", "smid", "knots").some((i) => i.id === "hamer"), "een hamer die je al had, is uit de winkel verdwenen");
  wil(!inWinkel(nieuw(), "woud", "smid", "knots").some((i) => i.id === "hamer"), "de hamer staat nog in de winkel");
}
// elke stap van elk ding: duurder dan de vorige, je ziet verschil, en verkopen is nooit winst
for (const it of ITEMS.filter((i) => teVerbeteren({ basis: i.id }))) {
  let x = { uid: it.id, basis: it.id }, vorig = 0;
  for (let n = 0; n < MAX_NIVEAU; n++) {
    const prijs = prijsVoor(x), y = eenBeter(x), tekst = beterTekst(x, y);
    wil(prijs > vorig, `${it.id}: stap ${n + 1} kost ${prijs}, de vorige ${vorig}`);
    wil(tekst && !/undefined|NaN/.test(tekst), `${it.id}: stap ${n + 1} verandert niets ("${tekst}")`);
    wil(verkoopPrijs(y) - verkoopPrijs(x) < prijs, `${it.id}: stap ${n + 1} levert bij verkoop winst op`);
    vorig = prijs; x = y;
  }
  wil(prijsVoor(x) === null, `${it.id} kan verder dan +${MAX_NIVEAU}`);
}
{ // de handeling: betaalt precies, stopt bij +5, en weigert wat niet kan; de server krijgt hetzelfde
  const s = nieuw(1e5), x = geef(s, "seax"), boek = eersteBoek(s), server = metGrootboek(nieuw(), JSON.parse(JSON.stringify(boek)));
  let kost = 0;
  for (let n = 1; n <= MAX_NIVEAU; n++) { const a = handel(s, "verbeter", { uid: x.uid, gebied: "woud" }); handel(server, "verbeter", { uid: x.uid, gebied: "woud" }); kost += a.prijs; wil(a.niveau === n && x.niveau === n, `stap ${n} geeft niveau ${x.niveau}`); }
  wil(s.goud === 1e5 - kost && server.goud === s.goud && server.inventaris.find((i) => i.uid === x.uid)?.niveau === MAX_NIVEAU, "spel en server komen anders uit");
  wil(!mag(s, "verbeter", { uid: x.uid, gebied: "woud" }), "+6 lukt");
  wil(waarden(x).wapen.schade[1] > waarden({ uid: "seax", basis: "seax" }).wapen.schade[1], "+5 slaat niet harder");
  const arm = nieuw(5), y = geef(arm, "seax");
  wil(!mag(arm, "verbeter", { uid: y.uid, gebied: "woud" }) && arm.goud === 5 && !y.niveau, "verbeteren lukt zonder geld");
  wil(!mag(s, "verbeter", { uid: "gladius", gebied: "woud" }) && !mag(s, "verbeter", { uid: "geen-schild", gebied: "woud" }), "je kunt iets verbeteren dat je niet hebt");
  wil(!mag(s, "verbeter", { uid: x.uid, gebied: "vetera" }), "je kunt bij een smid terecht waar je nog niet mag komen");
}
{ // een extra op Lv 4 en Lv 6: precies één uit drie, elke doet iets, en de server krijgt hetzelfde
  const s = nieuw(), server = nieuw(), x = geef(s, "seax", { niveau: 3 }), y = geef(server, "seax", { niveau: 3 }), kies = (extra) => mag(s, "extra", { uid: x.uid, extra });
  wil(openKeuze({ basis: "seax", niveau: 2 }) === null && !kies("genade") && !kies("bestaatniet"), "je kunt een extra kiezen die nog niet mag");
  wil(kies("geslepen") && !kies("spits") && x.extra.length === 1, "je kunt op Lv 4 meer dan één extra kiezen");
  handel(server, "extra", { uid: y.uid, extra: "geslepen" }); wil(JSON.stringify(server.inventaris) === JSON.stringify(s.inventaris), "spel en server kiezen iets anders");
  x.niveau = 5; wil(kies("dief") && openKeuze(x) === null && !kies("dief"), "op Lv 6 kun je niet precies één extra kiezen");
  const gebruikt = new Set();
  for (const it of ITEMS.filter((i) => teVerbeteren({ basis: i.id }))) for (const [i, drie] of keuzesVoor(it.id).entries()) for (const id of drie) {
    gebruikt.add(id);
    const kaal = { uid: it.id, basis: it.id, niveau: 5, extra: i ? [null] : [] }, met = { ...kaal, extra: [...kaal.extra, id] }, E = inWoorden(met, id);
    if (!gezien(waarden(kaal), waarden(met))) faal(`verbeteren: de extra ${id} doet niets op ${it.id}`);
    wil(E.naam && ICON[E.icoon] && !/undefined|NaN/.test(E.tekst) && !/null|NaN/.test(JSON.stringify(waarden(met).mods)), `de extra ${id} klopt niet op ${it.id}`);
  }
  wil(gebruikt.size === Object.keys(EXTRAS).length, "er is een extra die je nergens kunt kiezen");
}
const zwaard = { uid: "castellum-zwaard-a", basis: "castellum-zwaard-a" };
let som = 0; for (let x = zwaard, p; (p = prijsVoor(x)); x = eenBeter(x)) som += p;
console.log(`  verbeteren: hoogstens ${meeste} dingen per gebied te koop; een zwaard van ${ITEM[zwaard.basis].prijs} helemaal verbeteren kost ${som}`);
