// Hoe je moves leert en hoe ze sterker worden (spel/moves.js, spel/reiziger.js): leermeesters, levels en de reiziger.
import { BRONNEN, MAX_MOVE, STAPPEN, PER_GEVECHT, leer, moveBij, moveLevel, moveStand, past } from "../../src/spel/moves.js";
import { LEERMEESTERS } from "../../src/data/moves/leermeesters.js";
import { pastBij } from "../../src/data/vijandmoves.js";
import { REGELS, bouwOpzet, uitkomstVan } from "../../src/data/gevechten.js";
import { DEEL, kijkReiziger, reizigerNu } from "../../src/spel/reiziger.js";
import { telGevecht } from "../../src/spel/tellers.js";
import { vulAan, vechtwaarden, draagtNu } from "../../src/spel/winkel.js";
import { Nee, handel } from "../../src/spel/handelingen.js";
import { maakGevecht, doe } from "../../src/spel/strijd.js";
import { kiesActie } from "../../src/spel/ai.js";
import { halverwege } from "./hulp/ver.js";
import { faal } from "./hulp.js";

const wil = (ok, m) => ok || faal(m), nee = (f, m) => { try { f(); faal(m); } catch (e) { if (!(e instanceof Nee)) throw e; } };
const kies = (s, gekozen) => { for (const id of gekozen) leer(s, id); handel(s, "moves", { gekozen }); return s; };

{ // ---- de leermeesters
  // zeldzaam: een of twee leermeesters per gebied, en elke leermeester kan zijn move zelf
  for (const G of Object.values(REGELS)) {
    const L = Object.entries(LEERMEESTERS[G.id] ?? {}); wil(L.length >= 1 && L.length <= 2, `${G.id} heeft ${L.length} leermeesters (een of twee)`);
    for (const [n, id] of L) { const T = G.tegen(vulAan({}), +n); wil(T.moves?.includes(id) && T.les === id && pastBij(T, id), `${T.naam} (${G.id}) kan ${id} zelf niet`); }
  }
  const les = Object.values(LEERMEESTERS).flatMap((L) => Object.values(L)); wil(new Set(les).size === les.length, "twee leermeesters leren je dezelfde move");
  // een leermeester laat zijn move bijna altijd zien, anders sta je er voor niets
  const zag = [];
  for (const G of Object.values(REGELS)) for (const [n, id] of Object.entries(LEERMEESTERS[G.id])) {
    const s = G.nr >= 4 ? halverwege(G.nr) : vulAan({ ch: { naam: "Test" }, verhaal: "klaar", voortgang: { woud: G.nr > 1 ? 4 : 3, noviomagus: G.nr > 2 ? 4 : 3, castellum: 3 } }); let keer = 0;
    for (let i = 0; i < 40; i++) { const g = maakGevecht(bouwOpzet(s, G.id, +n, 40 + i * 77).opzet); while (!g.klaar && g.log.length < 1500) doe(g, kiesActie(g, g.beurt)); if (uitkomstVan(g).zag.includes(id)) keer++; }
    zag.push(Math.round(keer * 2.5)); wil(keer >= 30, `${G.tegen(s, +n).naam} (${G.id}) laat ${id} maar in ${keer * 2.5}% van de gevechten zien`);
  }
  console.log(`  ${les.length} leermeesters; zo vaak laten ze hun move zien: ${zag.join(", ")}%`);
}
{ // ---- leren: van een leermeester, als hij hem tegen je gebruikte en je won
  wil(!vulAan({}).moves.geleerd.length && !vulAan({ voortgang: { woud: 4 } }).moves.geleerd.length, "je kent een move zonder hem te leren");
  const s = vulAan({ voortgang: { woud: 3 } }), na = (o) => { const uit = { gewonnen: true, deed: {}, zag: [], ...o }; telGevecht(s, "woud", 3, uit, 0); return uit.moves; };
  wil(moveBij(s, "woud", 3) === "berserkergang" && moveBij(s, "woud", 2) === "schildstoot" && !moveBij(s, "woud", 1) && !moveBij(s, "woud", "vrij"), "moveBij wijst de verkeerde move aan");
  { const e = vulAan({ voortgang: { woud: 2 } }), uit = { gewonnen: true, deed: {}, zag: [] }; telGevecht(e, "woud", 2, uit, 0); wil(uit.moves.geleerd === "schildstoot", "je allereerste move leer je niet altijd"); wil(past("schildstoot", draagtNu(e, e.aan)), "met je eerste move kun je niets: hij past niet bij waar je mee begint"); }
  leer(s, "vuurbal");
  wil(na({}).gemist === "berserkergang" && na({ gewonnen: false, zag: ["berserkergang"] }).geleerd === null && s.moves.geleerd.length === 1, "je leert een move die je niet zag, of terwijl je verloor");
  wil(na({ zag: ["berserkergang"] }).geleerd === "berserkergang" && s.moves.geleerd.join() === "vuurbal,berserkergang" && !s.moves.gekozen.length, "je leert berserkergang niet van Gerulf, of hij gaat vanzelf mee");
  wil(!na({ zag: ["berserkergang"] }).geleerd, "een move is twee keer nieuw");
  wil(vulAan({ moves: { geleerd: ["vuurbal", "speerdans"], gekozen: ["vuurbal"] } }).moves.geleerd.length === 2, "een oude save raakt moves kwijt");
}
{ // ---- het level van een move: door hem te gebruiken, sterker en goedkoper, en lang rekken helpt niet
  const s = kies(vulAan({ vrij: {} }), ["berserkergang", "vuurbal"]), tel = (deed) => { const uit = { gewonnen: false, deed, zag: [] }; telGevecht(s, "woud", "vrij", uit, 0); return uit.moves.hoger; };
  wil(moveLevel(s, "vuurbal") === 1 && !tel({ vuurbal: 50 }).length && s.moves.gebruikt.vuurbal === PER_GEVECHT, "een move telt te vaak mee in één gevecht");
  wil(tel({ vuurbal: 1, bloedhaal: 3 })[0]?.level === 2 && !s.moves.gebruikt.bloedhaal, "een move gaat niet naar level 2, of een die je niet kent telt mee");
  s.moves.gebruikt.vuurbal = STAPPEN.at(-1); wil(moveLevel(s, "vuurbal") === MAX_MOVE && moveStand(s, "vuurbal").van === 0, "het hoogste level klopt niet");
  const w = vechtwaarden(s, s.aan), a = draagtNu(s, s.aan); if (past("vuurbal", a)) wil(w.aanp.schade.vuurbal > 1.2 && w.aanp.kost.vuurbal < 0.9, "een level maakt je move niet sterker");
  const uit = { gewonnen: true, deed: { vuurbal: 2 }, zag: [] }; telGevecht(s, "noviomagus", { modus: "raid", id: "duel" }, uit, 0); wil(!uit.moves, "een tweegevecht telt mee voor je moves");
}
{ // ---- de reiziger: soms, in een kamp dat je nog kunt bereiken, met één move die je niet kent
  const s = halverwege(5), gebieden = new Set(), had = new Set(); s.goud = 1e6; let keer = 0;
  for (let i = 0; i < 40 * DEEL; i++) {
    s.tocht.nr++; s.winst += i % 3 ? 1 : 0; const voor = JSON.stringify(s.moves.reiziger); kijkReiziger(s); if (JSON.stringify(s.moves.reiziger) === voor) continue;
    const r = reizigerNu(s); keer++; if (!r) { faal("er is geen reiziger"); continue; }
    gebieden.add(r.gebied); had.add(r.move); wil(REGELS[r.gebied].open(s) && !s.moves.geleerd.includes(r.move) && BRONNEN[r.move].n === undefined, `de reiziger verkoopt ${r.move} in ${r.gebied}`);
    Object.assign(s.tocht, { gebied: r.gebied, plek: "kamp", val: null });
    nee(() => handel(s, "leer", { move: "berserkergang" }), "leer: een move kopen die hij niet verkoopt lukt"); nee(() => handel(s, "leer", { move: "constructor" }), "leer: een onbekende move kopen lukt");
    if (keer > 12) continue;
    const g = s.goud; s.goud = r.prijs - 1; nee(() => handel(s, "leer", { move: r.move }), "leer: te duur lukt toch"); s.goud = g;
    s.tocht.plek = "vrij"; nee(() => handel(s, "leer", { move: r.move }), "leer: kopen buiten het kamp lukt"); s.tocht.plek = "kamp";
    handel(s, "leer", { move: r.move }); wil(s.goud === g - r.prijs && s.moves.geleerd.includes(r.move) && !reizigerNu(s), "een move kopen klopt niet");
    nee(() => handel(s, "leer", { move: r.move }), "leer: dezelfde move twee keer kopen lukt");
  }
  wil(keer >= 40 && keer <= 41 && gebieden.size >= 4 && had.size > 15, `de reiziger kwam ${keer} keer, in ${gebieden.size} gebieden, met ${had.size} moves`);
  const n = vulAan({}); n.tocht.nr = 50; kijkReiziger(n); wil(!reizigerNu(n), "in het Woud zit al een reiziger");
}
