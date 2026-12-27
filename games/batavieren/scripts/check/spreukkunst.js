// Spreukkunst en toverkleding: spreukkracht maakt spreuken sterker (en alleen spreuken), de mijlpalen geven een voorsprong op
// de balk, een kortere balk en meer plekken, en een respec laat vallen wat niet meer mee mag.
import { vulAan, vechtwaarden, ITEMS } from "../../src/spel/winkel.js";
import { handel, Nee } from "../../src/spel/handelingen.js";
import { geef } from "../../src/spel/inventaris.js";
import { maakStrijder } from "../../src/spel/regels.js";
import { maakGevecht, doe, opties } from "../../src/spel/strijd.js";
import { volVan } from "../../src/spel/strijd/veld.js";
import { leer, plekken } from "../../src/spel/moves.js";
import { TOVER, isTover } from "../../src/data/items/tover.js";
import { TRAP } from "../../src/data/spullen.js";
import { XP_VOOR } from "../../src/spel/level.js";

let fouten = 0; const wil = (ok, tekst) => { if (!ok) { fouten++; console.error(`✗ ${tekst}`); } };
const MEE = ["vuurbal", "gifkus", "levenslied", "ijspegel"];
function tovenaar(n, kleed = false) {
  const s = vulAan({}); s.ervaring = XP_VOOR[60]; s.punten = { spreukkunst: n };
  for (const id of MEE) leer(s, id);
  s.aan.sieraad = geef(s, "torques").uid;
  if (kleed) for (const it of ITEMS.filter((i) => isTover(i) && i.waar[0] === "venen")) s.aan[it.slot] = geef(s, it.id).uid;
  return s;
}
const strijder = (s, id, team, x) => maakStrijder({ id, team, naam: id, x, ...vechtwaarden(s), vaardigheden: MEE, hp: 900, sta: 300 });

{ // plekken: twee, drie, vier; de server telt mee, en een respec laat de laatste vallen
  for (const [n, p] of [[0, 2], [9, 2], [10, 3], [19, 3], [20, 4], [25, 4]]) wil(plekken(tovenaar(n)) === p, `met ${n} spreukkunst hoor je ${p} moves mee te nemen, niet ${plekken(tovenaar(n))}`);
  const s = tovenaar(20); handel(s, "moves", { gekozen: MEE });
  wil(s.moves.gekozen.length === 4, "vier moves meenemen lukt niet");
  try { const t = tovenaar(10); handel(t, "moves", { gekozen: MEE }); wil(false, "met drie plekken neem je er vier mee"); } catch (e) { if (!(e instanceof Nee)) throw e; }
  handel(s, "verdeel", { punten: { spreukkunst: 5 } });
  wil(s.moves.gekozen.join() === MEE.slice(0, 2).join(), `na een respec horen er twee over te blijven, niet ${s.moves.gekozen}`);
}
{ // een respec trekt ook je toverkleding uit
  const s = tovenaar(20, true); wil(isTover(ITEMS.find((i) => s.inventaris.some((x) => x.uid === s.aan.pantser && x.basis === i.id))), "het gewaad is niet aan");
  const { uit } = handel(s, "verdeel", { punten: { kracht: 20 } }); wil(uit.length === 3, `zonder spreukkunst hoort de toverkleding uit te gaan (${uit.length} van de 3)`);
}
{ // de balk: een voorsprong bij 5, korter bij 15
  const stand = (n, kleed) => { const x = strijder(tovenaar(n, kleed), "a", "a", 3); return [x.bezieling, volVan(x)].join("/"); };
  for (const [n, kleed, hoort] of [[0, false, "0/5"], [5, false, "2/5"], [5, true, "3/5"], [15, false, "2/4"]]) wil(stand(n, kleed) === hoort, `met ${n} spreukkunst${kleed ? " en een amulet" : ""} hoort de balk op ${hoort} te beginnen, niet ${stand(n, kleed)}`);
  const g = maakGevecht({ baan: 9, seed: 1, strijders: [strijder(tovenaar(15), "a", "a", 3), strijder(tovenaar(0), "b", "b", 4)] });
  g.s.a.bezieling = 4; wil(opties(g, "a").vuurbal.mag, "met een balk van vier hoort vier bezieling genoeg te zijn");
}
{ // spreukkracht: schade, gif en genezen gaan mee; een gewone klap niet
  const som = (s, id, meet) => { let t = 0; for (let seed = 1; seed <= 400; seed++) { const g = maakGevecht({ baan: 9, seed, strijders: [strijder(s, "a", "a", 3), strijder(tovenaar(0), "b", "b", 4)] }); g.s.a.bezieling = 9; g.s.a.hp = 400; doe(g, id); t += meet(g); } return t; };
  const raak = (g) => 900 - g.s.b.hp, kaal = tovenaar(0), vol = tovenaar(25, true), kracht = vechtwaarden(vol).aanp.schade.spreuk;
  wil(kracht > 1.6 && kracht < 2.6, `volle spreukkunst met toverkleding geeft ${kracht}× spreuken`);
  for (const [id, meet] of [["vuurbal", raak], ["levenslied", (g) => g.s.a.hp - 400]]) { const k = som(vol, id, meet) / som(kaal, id, meet); wil(k > 1 + (kracht - 1) * 0.5, `${id} wordt maar ${k.toFixed(2)}× sterker van ${kracht}× spreukkracht`); }
  const k = som(vol, "snel", raak) / som(kaal, "snel", raak); wil(k > 0.9 && k < 1.1, `een gewone klap verandert mee met spreukkracht (${k.toFixed(2)}×)`);
}
wil(TOVER.length === 3 * (TRAP.length - 1), "elk gebied na het Woud hoort een gewaad, een kap en een amulet te hebben");
if (fouten) process.exit(1);
console.log(`  toverkleding: ${TOVER.length} stukken; spreukkracht tot ${vechtwaarden(tovenaar(25, true)).aanp.schade.spreuk}×`);
