// De server als scheidsrechter: dezelfde opzet en beloning als het spel.
import { vulAan } from "../../src/spel/winkel.js";
import { maakGevecht, doe } from "../../src/spel/strijd.js";
import { toeval } from "../../src/spel/toeval.js";
import { kiesActie } from "../../src/spel/ai.js";
import { geefXp } from "../../src/spel/level.js";
import { xpUit } from "../../src/data/ervaring.js";
import { naGevecht } from "../../src/spel/tocht.js";
import { telGevecht } from "../../src/spel/tellers.js";
import { faal, opWeg } from "./hulp.js";

// ---- de server als scheidsrechter (worker/scheidsrechter.js): dezelfde opzet en beloning als het spel
{
  const { bouwOpzet: _b, soortVan, uitkomstVan } = await import("../../src/data/gevechten.js");
  const { begin, beoordeel, sluitOud, grootboekVan, metGrootboek, Ongeldig } = await import("../../worker/scheidsrechter.js");
  const nieuw = () => vulAan({ v: 5, ch: { naam: "Test" }, verhaal: "klaar", voortgang: { woud: 4, noviomagus: 2 }, vrij: {}, vlaggen: {}, overleven: { beste: 0, run: null } });
  // speel een gevecht zoals in het spel: de speler kiest met zijn eigen toeval, de AI met kiesActie
  const speel = (opzet, seed) => {
    const g = maakGevecht(opzet), r = toeval(seed);
    while (!g.klaar && g.log.length < 1500) {
      const x = g.s[g.beurt];
      doe(g, x.besturing === "speler" ? kiesActie({ ...g, rndAi: r }, x.id) : kiesActie(g, x.id));
    }
    return g;
  };
  // een gevecht dat open bleef staan: telt als verlies, maar houdt het volgende gevecht niet tegen
  {
    const data = opWeg(nieuw(), "noviomagus", 1), boek = grootboekVan(data), { lopend } = begin(data, boek, "noviomagus", 1, 1);
    const na = sluitOud(lopend, boek);
    if (na.verlies !== boek.verlies + 1) faal("een gevecht dat open bleef staan telt niet als verlies");
    try { begin(data, na, "noviomagus", 1, 2); } catch (e) { faal(`na een gevecht dat open bleef staan mag je niet meer vechten: ${e.message}`); }
  }
  let gelijk = 0, winsten = 0;
  for (const [gebied, n] of [["noviomagus", 1], ["noviomagus", "vrij"], ["woud", "vrij"], ["noviomagus", { modus: "overleven" }], ["noviomagus", { modus: "missie", id: "gokschuld" }], ["noviomagus", { modus: "hinderlaag" }]]) {
    for (let i = 0; i < 6; i++) {
      const data = opWeg(nieuw(), gebied, n);
      Object.assign(data.tocht, { wond: 5, drank: 2, nr: 3 + i, val: n.modus === "hinderlaag" ? { gebied, doel: "haven", nr: 3 + i, vast: false } : null });
      const boek = grootboekVan(data);
      const { lopend, antwoord } = begin(data, boek, gebied, n, 1000 + i);
      const g = speel(antwoord.opzet, 50 + i);
      // het spel rekent zelf
      const eigen = metGrootboek(data, boek);
      const uit = uitkomstVan(g);
      geefXp(eigen, xpUit(eigen, gebied, n, uit));
      telGevecht(eigen, gebied, n, uit, Date.now());
      naGevecht(eigen, gebied, n, uit);
      soortVan(gebied, n).verwerk(eigen, uit);
      // de server speelt na
      const r = beoordeel(lopend, boek, g.log);
      // (vlaggen zijn tijdstippen: alleen welke er staan telt)
      const norm = (b) => JSON.stringify({ ...b, soul: null, vlaggen: Object.keys(b.vlaggen ?? {}).sort() });
      if (norm(r.boek) === norm(grootboekVan(eigen))) gelijk++;
      else faal(`scheidsrechter rekent anders dan het spel (${gebied} ${JSON.stringify(n)})`);
      if (r.uitkomst.gewonnen) winsten++;
      if (!(r.boek.ervaring > boek.ervaring)) faal("na een gevecht staat er geen ervaring bij in het grootboek");
    }
  }
  if (!winsten) faal("de scheidsrechter ziet nooit een overwinning");
  const data = opWeg(nieuw(), "noviomagus", 1), boek = grootboekVan(data);
  const { lopend, antwoord } = begin(data, boek, "noviomagus", 1, 77);
  const g = speel(antwoord.opzet, 3);
  // vervalst: een actie van de tegenstander als speler, of acties weglaten
  const eigen = g.log.filter((a) => a.wie === "a");
  const gooi = (f, m) => { try { f(); faal(m); } catch (e) { if (!(e instanceof Ongeldig)) throw e; } };
  gooi(() => beoordeel(lopend, boek, g.log.map((a, k) => (k === g.log.findIndex((x) => x.wie === "a") ? { ...a, wie: "zz" } : a))), "de scheidsrechter accepteert een actie van wie niet aan de beurt is");
  // acties van de tegenstander in de log tellen niet: de server kiest ze zelf
  if (beoordeel(lopend, boek, g.log.map((a) => (a.wie === "b" ? { ...a, type: "rust" } : a))).uitkomst.gewonnen !== uitkomstVan(g).gewonnen) faal("de scheidsrechter volgt de log van de tegenstander");
  gooi(() => beoordeel(lopend, boek, eigen.slice(0, 2)), "de scheidsrechter accepteert een gevecht dat nog niet af is");
  const op = (n) => ({ ...boek, tocht: opWeg(nieuw(), "noviomagus", n).tocht });
  gooi(() => begin(data, boek, "noviomagus", "vrij", 1), "de scheidsrechter laat je vechten waar je niet bent");
  gooi(() => begin(data, op(3), "noviomagus", 3, 1), "de scheidsrechter laat je een gevecht spelen dat nog dicht is");
  gooi(() => begin(data, boek, "nergens", 0, 1), "de scheidsrechter kent een gebied dat niet bestaat");
  gooi(() => begin(data, op({ modus: "missie", id: "draak" }), "noviomagus", { modus: "missie", id: "draak" }, 1), "de scheidsrechter opent een missie te vroeg");
  // een save met de hand aangepast telt niet: het grootboek beslist
  const vals = { ...nieuw(), winst: 999, voortgang: { woud: 4, noviomagus: 4 } };
  gooi(() => begin(vals, op(3), "noviomagus", 3, 1), "de scheidsrechter gelooft de voortgang uit de save");
  // opgeven = verlies, en een overleefrun stopt
  const ob = { ...boek, overleven: { beste: 2, run: { golf: 5, wond: 0 } }, tocht: { ...op({ modus: "overleven" }).tocht, wond: 30 } };
  const og = begin(data, ob, "noviomagus", { modus: "overleven" }, 9);
  const [ik] = og.antwoord.opzet.strijders;
  if (ik.hp !== ik.maxHp - 30) faal("overleven begint niet met het leven uit het grootboek");
  const af = beoordeel(og.lopend, ob, null, { opgegeven: true });
  if (af.boek.verlies !== ob.verlies + 1 || af.boek.overleven.run || af.boek.overleven.beste !== 4) faal("opgeven telt niet goed");
  if (af.boek.tocht.plek !== "kamp" || af.boek.tocht.wond !== 0 || af.boek.soul.n !== 9) faal("opgeven op je tocht is niet doodgaan");
  console.log(`  scheidsrechter: ${gelijk}/36 gevechten nagespeeld met dezelfde beloning als het spel`);
}

// ---- een nieuwe speler: de proloog telt bij de server, ook als hij hem niet uitdeelde, en wie vastzat komt los
{
  const { bouwOpzet, soortVan } = await import("../../src/data/gevechten.js");
  const { begin, begonnen, beoordeel, herstelProloog, grootboekVan, metGrootboek } = await import("../../worker/scheidsrechter.js");
  const { eersteBoek } = await import("../../src/spel/grootboek.js");
  const { handel } = await import("../../src/spel/handelingen.js");
  const data = vulAan({ v: 5, ch: { naam: "Nieuw" }, verhaal: "bos", voortgang: { woud: 1 }, vrij: {}, vlaggen: {}, overleven: { beste: 0, run: null } }), boek = eersteBoek(data);
  const reist = (b, wat) => { try { handel(metGrootboek(data, b), "reis", { naar: "bosrand" }); } catch (e) { if (/waar je bent/.test(e.message)) faal(`${wat}: je mag niet op reis (${e.message})`); } if (b.verhaal !== "klaar") faal(`${wat}: het verhaal gaat niet verder`); };
  try { begin(data, boek, "woud", 0, 1); } catch (e) { faal(`een nieuwe speler mag de proloog niet doen: ${e.message}`); }
  let won = null;
  for (let seed = 1; seed < 60 && !won; seed++) {
    const g = maakGevecht(bouwOpzet(data, "woud", 0, seed).opzet), r = toeval(seed);
    while (!g.klaar && g.log.length < 1500) { const x = g.s[g.beurt]; doe(g, x.besturing === "speler" ? kiesActie({ ...g, rndAi: r }, x.id) : kiesActie(g, x.id)); }
    if (g.klaar === "a") won = { seed, log: g.log };
  }
  if (!won) faal("niemand wint de proloog");
  else reist(beoordeel(begonnen(data, boek, "woud", 0, won.seed), boek, won.log).boek, "na de proloog zonder nummer van de server");
  const vast = { ...boek, keuzes: { hrodulf: "lompen" } }, los = herstelProloog(vast, data);
  if (!los) faal("een speler die vastzat na de proloog wordt niet hersteld"); else reist(los, "hersteld na de proloog");
  if (herstelProloog(boek, data)) faal("de proloog wordt hersteld bij wie hem nog niet won");
  if (los && soortVan("woud", 0).mag(metGrootboek(data, los))) faal("de proloog mag nog een keer");
}
