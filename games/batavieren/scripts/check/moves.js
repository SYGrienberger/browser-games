// Moves: nog nergens te krijgen, en alleen de server leert ze je.
import { MOVESETS, leer, MAX_GEKOZEN, gekozenMoves } from "../../src/spel/moves.js";
import { VAARDIGHEDEN } from "../../src/spel/vaardigheden.js";
import { faal, train, winkans, opWeg } from "./hulp.js";
import { naGevecht } from "../../src/spel/tocht.js";
import { telKlussen } from "../../src/spel/prikbord.js";
import { vulAan, vechtwaarden, ITEM } from "../../src/spel/winkel.js";
import fs from "node:fs";
import { Nee, handel } from "../../src/spel/handelingen.js";
import { levelVan, geefXp } from "../../src/spel/level.js";
import { STAD } from "../../src/data/verhaal.js";
import { maakGevecht, doe } from "../../src/spel/strijd.js";
import { toeval } from "../../src/spel/toeval.js";
import { kiesActie } from "../../src/spel/ai.js";
import { xpUit } from "../../src/data/ervaring.js";

// ---- moves (data/moves.js): bestaan, zijn nog nergens te krijgen, alleen de server leert ze je
{
  for (const [sid, M] of Object.entries(MOVESETS)) for (const id of M.moves) if (VAARDIGHEDEN[id]?.set !== sid) faal(`move ${id} staat niet (goed) in VAARDIGHEDEN`);
  if (vulAan({}).moves.geleerd.length) faal("een nieuwe strijder kent al moves");
  // nog niets in het spel geeft een move (dat komt met de verhaallijn)
  const lees = (d) => fs.readdirSync(new URL(d, import.meta.url), { recursive: true }).filter((f) => f.endsWith(".js")).map((f) => [f, fs.readFileSync(new URL(d + f, import.meta.url), "utf8")]);
  for (const [f, t] of [...lees("../../src/data/"), ...lees("../../worker/")]) if (t.split("\n").some((r) => !r.trim().startsWith("//") && /\bleer\(/.test(r))) faal(`${f} geeft al een move (moves moeten nog onbereikbaar zijn)`);
  const s = vulAan({ voortgang: { woud: 4 } });
  const nee = (f, m) => { try { f(); faal(m); } catch (e) { if (!(e instanceof Nee)) throw e; } };
  nee(() => handel(s, "moves", { gekozen: ["handpalm"] }), "moves: een move meenemen die je niet kent lukt");
  for (const id of MOVESETS.monnik.moves) leer(s, id);
  if (s.moves.gekozen.length !== MAX_GEKOZEN || leer(s, "handpalm") || leer(s, "doorsteek")) faal("leer() klopt niet");
  nee(() => handel(s, "moves", { gekozen: MOVESETS.monnik.moves }), "moves: te veel moves meenemen lukt");
  nee(() => handel(s, "moves", { gekozen: ["handpalm", "handpalm"] }), "moves: twee keer dezelfde move lukt");
  handel(s, "moves", { gekozen: ["wervelschop", "ijzerenadem"] });
  if (gekozenMoves(s).join() !== "wervelschop,ijzerenadem" || !vechtwaarden(s, s.aan).vaardigheden.includes("wervelschop")) faal("moves: kiezen werkt niet");
  // het grootboek neemt moves nooit uit de save over: die geeft alleen de server
  const { aangevuld, grootboekVan: gv, metGrootboek: mg } = await import("../../src/spel/grootboek.js");
  const boek = gv(vulAan({})); delete boek.moves; aangevuld(boek, s);
  if (boek.moves?.geleerd?.length !== 0 || mg(s, boek).moves.geleerd.length) faal("moves uit een (vervalste) save komen in het grootboek");
  const { eersteBoek } = await import("../../src/spel/grootboek.js"), e = eersteBoek({ ...s, ervaring: 1e6, punten: { kracht: 25 }, kisten: ["legioenskist"] });
  if (e.moves.geleerd.length || e.kisten.length || e.punten.kracht || levelVan(e.ervaring) > 20) faal("moves, kisten, punten of xp uit een (vervalste) eerste save komen in het grootboek");
  // balans: een monnik met blote handen en licht gekleed is beter dan alleen vuisten, maar geen wondermiddel
  const kaal = vulAan({ ch: { naam: "M" } }); kaal.aan.wapen = "geen-wapen";
  if (!ITEM["geen-wapen"]) faal("geen-wapen bestaat niet (check.js)");
  const monnik = structuredClone(kaal); for (const id of ["handpalm", "vuistenregen", "drukpunt"]) leer(monnik, id);
  train(kaal, { kracht: 2, beh: 2 }); train(monnik, { kracht: 2, beh: 2 });
  const k0 = winkans(kaal, 1, 800), k1 = winkans(monnik, 1, 800), kf = winkans(train(vulAan({ ch: { naam: "F" } }), { kracht: 2, beh: 2 }), 1, 800);
  console.log(`  tegen ${STAD[1].naam}: blote vuisten ${k0}%, monnik (3 moves) ${k1}%, met framea ${kf}%`);
  // (ongeveer zo goed als een gewoon wapen: een andere stijl, geen betere)
  if (k1 < k0 + 8 || k1 < kf - 20) faal("de moves van de monnik helpen te weinig");
  if (k1 > kf + 20) faal("de moves van de monnik zijn te sterk");
  // de server rekent gevechten met moves precies zo uit als het spel (ook IJzeren adem: herstel)
  const { begin, beoordeel } = await import("../../worker/scheidsrechter.js");
  const { soortVan, uitkomstVan } = await import("../../src/data/gevechten.js");
  let gelijk = 0, gebruikt = 0;
  for (let i = 0; i < 6; i++) {
    const data = vulAan({ v: 5, ch: { naam: "M" }, verhaal: "klaar", voortgang: { woud: 4, noviomagus: 2 }, vrij: {}, vlaggen: {}, overleven: { beste: 0, run: null } });
    opWeg(data, "noviomagus", 1);
    for (const id of ["wervelschop", "ijzerenadem", "drukpunt"]) leer(data, id);
    const bk = gv(data), { lopend, antwoord } = begin(data, bk, "noviomagus", 1, 300 + i);
    const g = maakGevecht(antwoord.opzet), r = toeval(i);
    while (!g.klaar && g.log.length < 1500) { const x = g.s[g.beurt]; doe(g, x.besturing === "speler" ? kiesActie({ ...g, rndAi: r }, x.id) : kiesActie(g, x.id)); }
    gebruikt += g.log.filter((a) => a.wie === "a" && VAARDIGHEDEN[a.type]?.set).length;
    const eigen = mg(data, bk);
    const uit = uitkomstVan(g); geefXp(eigen, xpUit(eigen, "noviomagus", 1, uit)); telKlussen(eigen, "noviomagus", 1, uit, Date.now()); naGevecht(eigen, "noviomagus", 1, uit); soortVan("noviomagus", 1).verwerk(eigen, uit);
    const norm = (b) => JSON.stringify({ ...b, soul: null, vlaggen: Object.keys(b.vlaggen ?? {}).sort() });
    if (norm(beoordeel(lopend, bk, g.log).boek) === norm(gv(eigen))) gelijk++;
  }
  if (gelijk !== 6) faal(`scheidsrechter rekent gevechten met moves anders (${gelijk}/6)`);
  if (!gebruikt) faal("in gevechten met moves worden ze nooit gebruikt");
}
