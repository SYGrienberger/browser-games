// De server als scheidsrechter: dezelfde opzet en beloning als het spel.
import { vulAan } from "../../src/spel/winkel.js";
import { maakGevecht, doe } from "../../src/spel/strijd.js";
import { toeval } from "../../src/spel/toeval.js";
import { kiesActie } from "../../src/spel/ai.js";
import { geefXp } from "../../src/spel/level.js";
import { xpUit } from "../../src/data/ervaring.js";
import { faal } from "./hulp.js";

// ---- de server als scheidsrechter (worker/scheidsrechter.js): dezelfde opzet en beloning als het spel
{
  const { bouwOpzet: _b, soortVan, uitkomstVan } = await import("../../src/data/gevechten.js");
  const { begin, beoordeel, grootboekVan, metGrootboek, Ongeldig } = await import("../../worker/scheidsrechter.js");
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
  let gelijk = 0, winsten = 0;
  for (const [gebied, n] of [["noviomagus", 1], ["noviomagus", "vrij"], ["woud", "vrij"], ["noviomagus", { modus: "overleven" }], ["noviomagus", { modus: "missie", id: "legioen" }]]) {
    for (let i = 0; i < 6; i++) {
      const data = nieuw(), boek = grootboekVan(data);
      const { lopend, antwoord } = begin(data, boek, gebied, n, 1000 + i);
      const g = speel(antwoord.opzet, 50 + i);
      // het spel rekent zelf
      const eigen = metGrootboek(data, boek);
      geefXp(eigen, xpUit(eigen, gebied, n, uitkomstVan(g)));
      soortVan(gebied, n).verwerk(eigen, uitkomstVan(g));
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
  const data = nieuw(), boek = grootboekVan(data);
  const { lopend, antwoord } = begin(data, boek, "noviomagus", 1, 77);
  const g = speel(antwoord.opzet, 3);
  // vervalst: een actie van de tegenstander als speler, of acties weglaten
  const eigen = g.log.filter((a) => a.wie === "a");
  const gooi = (f, m) => { try { f(); faal(m); } catch (e) { if (!(e instanceof Ongeldig)) throw e; } };
  gooi(() => beoordeel(lopend, boek, g.log.map((a, k) => (k === g.log.findIndex((x) => x.wie === "a") ? { ...a, wie: "zz" } : a))), "de scheidsrechter accepteert een actie van wie niet aan de beurt is");
  // acties van de tegenstander in de log tellen niet: de server kiest ze zelf
  if (beoordeel(lopend, boek, g.log.map((a) => (a.wie === "b" ? { ...a, type: "rust" } : a))).uitkomst.gewonnen !== uitkomstVan(g).gewonnen) faal("de scheidsrechter volgt de log van de tegenstander");
  gooi(() => beoordeel(lopend, boek, eigen.slice(0, 2)), "de scheidsrechter accepteert een gevecht dat nog niet af is");
  gooi(() => begin(data, boek, "noviomagus", 3, 1), "de scheidsrechter laat je een gevecht spelen dat nog dicht is");
  gooi(() => begin(data, boek, "nergens", 0, 1), "de scheidsrechter kent een gebied dat niet bestaat");
  gooi(() => begin(data, boek, "noviomagus", { modus: "missie", id: "draak" }, 1), "de scheidsrechter opent een missie te vroeg");
  // een save met de hand aangepast telt niet: het grootboek beslist
  const vals = { ...nieuw(), winst: 999, voortgang: { woud: 4, noviomagus: 4 } };
  gooi(() => begin(vals, boek, "noviomagus", 3, 1), "de scheidsrechter gelooft de voortgang uit de save");
  // opgeven = verlies, en een overleefrun stopt
  const ob = { ...boek, overleven: { beste: 2, run: { golf: 5, hp: 20 } } };
  const og = begin(data, ob, "noviomagus", { modus: "overleven" }, 9);
  if (og.antwoord.opzet.strijders[0].hp !== 20) faal("overleven begint niet met het leven uit het grootboek");
  const op = beoordeel(og.lopend, ob, null, { opgegeven: true });
  if (op.boek.verlies !== ob.verlies + 1 || op.boek.overleven.run || op.boek.overleven.beste !== 4) faal("opgeven telt niet goed");
  console.log(`  scheidsrechter: ${gelijk}/30 gevechten nagespeeld met dezelfde beloning als het spel`);
}
