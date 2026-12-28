// Moves (data/moves.js): elke move is af, wat ze van je uitrusting vragen, kiezen, en of de server het eens is. Leren en levels: moveleren.js.
import { MOVESETS, BRONNEN, ALLE_MOVES, MAX_GEKOZEN, leer, past, eisTekst, vulMoves } from "../../src/spel/moves.js";
import { VAARDIGHEDEN } from "../../src/spel/vaardigheden.js";
import { faal, train, winkans, opWeg } from "./hulp.js";
import { naGevecht } from "../../src/spel/tocht.js";
import { telGevecht } from "../../src/spel/tellers.js";
import { vulAan, vechtwaarden, draagtNu, ITEMS } from "../../src/spel/winkel.js";
import { geef } from "../../src/spel/inventaris.js";
import { Nee, handel } from "../../src/spel/handelingen.js";
import { levelVan, geefXp } from "../../src/spel/level.js";
import { STAD } from "../../src/data/verhaal.js";
import { REGELS, uitkomstVan } from "../../src/data/gevechten.js";
import { maakGevecht, doe } from "../../src/spel/strijd.js";
import { toeval } from "../../src/spel/toeval.js";
import { kiesActie } from "../../src/spel/ai.js";
import { xpUit } from "../../src/data/ervaring.js";
import { ICON } from "../../src/ui/pixel.js";
import fs from "node:fs";

const wil = (ok, m) => ok || faal(m), nee = (f, m) => { try { f(); faal(m); } catch (e) { if (!(e instanceof Nee)) throw e; } };
const kies = (s, gekozen) => { for (const id of gekozen) leer(s, id); handel(s, "moves", { gekozen }); return s; };

{ // ---- elke move is af: bron, eis, een eigen icoon en een eigen animatie (die laatste als tekst: daar hoort een scherm bij)
  const map = new URL("../../src/schermen/gevecht/animaties/move/", import.meta.url);
  const beeld = fs.readdirSync(map).filter((f) => f.endsWith(".js")).map((f) => fs.readFileSync(new URL(f, map), "utf8")).join("\n");
  for (const [sid, M] of Object.entries(MOVESETS)) for (const id of M.moves) {
    const V = VAARDIGHEDEN[id], B = BRONNEN[id];
    if (V?.set !== sid) { faal(`move ${id} staat niet (goed) in VAARDIGHEDEN`); continue; }
    wil(B?.les && REGELS[B.gebied], `move ${id} hoort nergens thuis (BRONNEN)`);
    wil(V.eis && eisTekst(id), `move ${id} vraagt niets van je uitrusting`);
    wil(ICON[V.icoon], `move ${id}: icoon ${V.icoon} bestaat niet`);
    wil(V.recept || new RegExp(`^  ${id}: \\{`, "m").test(beeld), `move ${id} heeft geen eigen animatie (animaties/move/)`);
  }
  const iconen = ALLE_MOVES.map((id) => VAARDIGHEDEN[id].icoon);
  wil(new Set(iconen).size === iconen.length, "twee moves hebben hetzelfde icoon");
  for (const id of Object.keys(BRONNEN)) wil(ALLE_MOVES.includes(id), `BRONNEN.${id}: die move bestaat niet`);
}
{ // ---- kiezen: alleen wat je kent, hoogstens MAX_GEKOZEN, geen dubbele
  const s = vulAan({ voortgang: { woud: 4 } });
  nee(() => handel(s, "moves", { gekozen: ["handpalm"] }), "moves: een move meenemen die je niet kent lukt");
  for (const id of ALLE_MOVES) leer(s, id);
  wil(!leer(s, "handpalm") && !leer(s, "doorsteek") && !s.moves.gekozen.length, "leer() klopt niet");
  nee(() => handel(s, "moves", { gekozen: ALLE_MOVES.slice(0, MAX_GEKOZEN + 1) }), "moves: te veel moves meenemen lukt");
  nee(() => handel(s, "moves", { gekozen: ["handpalm", "handpalm"] }), "moves: twee keer dezelfde move lukt");
  handel(s, "moves", { gekozen: ["wervelschop", "ijzerenadem"] });
  wil(s.moves.gekozen.join() === "wervelschop,ijzerenadem", "moves: kiezen werkt niet");
}
{ // ---- je uitrusting: elke move is te gebruiken, en doet niet mee als je draagt wat er niet bij past
  const mee = (s, id) => !!vechtwaarden(s, s.aan).vaardigheden?.includes(id);
  const draag = (s, slot, wie) => { const it = ITEMS.find((i) => i.slot === slot && wie(i)); if (it) s.aan[slot] = geef(s, it.id).uid; return s; };
  const s = kies(vulAan({}), ["speerdans", "bloedhaal"]);
  draag(s, "wapen", (i) => i.look?.id === "framea"); wil(mee(s, "speerdans") && !mee(s, "bloedhaal"), "met een speer hoort speerdans mee te doen en bloedhaal niet");
  draag(s, "wapen", (i) => i.look?.id === "gladius"); wil(!mee(s, "speerdans") && mee(s, "bloedhaal"), "met een zwaard hoort bloedhaal mee te doen en speerdans niet");
  kies(s, ["schildstoot"]); s.aan.schild = geef(s, "geen-schild").uid; wil(!mee(s, "schildstoot"), "schildstoot werkt zonder schild");
  const kan = new Set(), stukken = (slot) => [null, ...ITEMS.filter((i) => i.slot === slot)], t = vulAan({});
  for (const slot of ["wapen", "schild", "pantser", "mantel", "sieraad", "afstand"]) for (const it of stukken(slot)) { const u = { ...t.aan }; if (it) u[slot] = geef(t, it.id).uid; for (const id of ALLE_MOVES) if (past(id, draagtNu(t, u))) kan.add(id); }
  const zwaar = { ...t.aan }; for (const it of ITEMS.filter((i) => i.zwaar)) zwaar[it.slot] = geef(t, it.id).uid;
  for (const id of ALLE_MOVES) if (past(id, draagtNu(t, zwaar))) kan.add(id);
  for (const id of ALLE_MOVES) wil(kan.has(id), `${id} is met geen enkel stuk te gebruiken`);
}
{ // ---- het grootboek neemt moves nooit uit de save over: ze volgen uit wat de server zelf bijhoudt
  const { aangevuld, grootboekVan: gv, metGrootboek: mg, eersteBoek } = await import("../../src/spel/grootboek.js");
  const s = vulAan({}); for (const id of ALLE_MOVES) leer(s, id);
  const boek = gv(vulAan({})); delete boek.moves; aangevuld(boek, s);
  wil(!boek.moves?.geleerd?.length && !mg(s, boek).moves.geleerd.length, "moves uit een (vervalste) save komen in het grootboek");
  const e = eersteBoek({ ...s, ervaring: 1e6, punten: { kracht: 25 }, kisten: ["legioenskist"] });
  wil(!e.moves.geleerd.length && !e.kisten.length && !e.punten.kracht && levelVan(e.ervaring) <= 20, "moves, kisten, punten of xp uit een (vervalste) eerste save komen in het grootboek");
  // de server rekent gevechten met moves precies zo uit als het spel, ook wat je ervan leert
  const { begin, beoordeel } = await import("../../worker/scheidsrechter.js"), { soortVan } = await import("../../src/data/gevechten.js");
  let gelijk = 0, geleerd = 0; const gebruikt = new Set(), PAAR = [["wervelschop", "drukpunt"], ["speerdans", "schildstoot"], ["wintergreep", "ravenzwerm"], ["vuurbal", "zielendief"],
    ["bliksemschicht", "handpalm"], ["wolvenbeet", "bronwater"], ["meteoor", "harpoen"], ["gifkus", "steenhuid"]];    // een gevecht telt maar een of twee moves, dus veel verschillende paren
  for (let i = 0; i < 24; i++) {
    const data = vulAan({ v: 5, ch: { naam: "M" }, verhaal: "klaar", voortgang: { woud: 4, noviomagus: 3 }, vrij: {}, vlaggen: {}, overleven: { beste: 0, run: null } });
    for (const slot of ["mantel", "sieraad"]) data.aan[slot] = geef(data, ITEMS.find((x) => x.slot === slot && x.prijs).id).uid;
    opWeg(data, "noviomagus", 3); kies(data, PAAR[i % PAAR.length]); train(data, { kracht: 10, uithouding: 6, beh: 4 });
    const bk = gv(data), { lopend, antwoord } = begin(data, bk, "noviomagus", 3, 300 + i), g = maakGevecht(antwoord.opzet), r = toeval(i);
    while (!g.klaar && g.log.length < 1500) { const x = g.s[g.beurt]; doe(g, x.besturing === "speler" ? kiesActie({ ...g, rndAi: r }, x.id) : kiesActie(g, x.id)); }
    for (const a of g.log) if (a.wie === "a" && VAARDIGHEDEN[a.type]?.set) gebruikt.add(a.type);
    const eigen = mg(data, bk), uit = uitkomstVan(g), had = eigen.moves.geleerd.length;
    geefXp(eigen, xpUit(eigen, "noviomagus", 3, uit)); telGevecht(eigen, "noviomagus", 3, uit, Date.now()); naGevecht(eigen, "noviomagus", 3, uit); soortVan("noviomagus", 3).verwerk(eigen, uit);
    if (eigen.moves.geleerd.length > had) geleerd++;
    const norm = (b) => JSON.stringify({ ...b, soul: null, vlaggen: Object.keys(b.vlaggen ?? {}).sort() });
    if (norm(beoordeel(lopend, bk, g.log).boek) === norm(gv(eigen))) gelijk++;
  }
  wil(gelijk === 24, `scheidsrechter rekent gevechten met moves anders (${gelijk}/24)`);
  wil(gebruikt.size >= 8, `in gevechten met moves worden er maar ${gebruikt.size} gebruikt (${[...gebruikt].join(", ")})`);
  console.log(`  server en spel gelijk: ${gelijk}/24 · ${gebruikt.size} verschillende moves gebruikt · ${geleerd}× Aardbeving geleerd van Ursus`);
}
{ // ---- een monnik met blote handen is beter dan alleen vuisten, maar geen wondermiddel (de rest: npm run balans -- --moves)
  const nieuw = () => train(vulAan({ ch: { naam: "M" } }), { kracht: 2, beh: 2 }), kaal = nieuw(), monnik = nieuw();
  kaal.aan.wapen = monnik.aan.wapen = "geen-wapen"; kies(vulMoves(monnik), ["handpalm", "vuistenregen"]);
  const k0 = winkans(kaal, 1, 800), k1 = winkans(monnik, 1, 800), kf = winkans(nieuw(), 1, 800);
  console.log(`  tegen ${STAD[1].naam}: blote vuisten ${k0}%, monnik (2 moves) ${k1}%, met framea ${kf}%`);
  wil(k1 >= k0 + 8 && k1 >= kf - 20, "de moves van de monnik helpen te weinig");
  wil(k1 <= kf + 20, "de moves van de monnik zijn te sterk");
}
