// Je tocht over de kaart: reizen, hinderlagen, wonden, bed, drankjes en doodgaan. En een hele reis door het
// woud met de computer als speler: is het te doen, en hoe vaak ga je dood?
import { ITEM, vulAan } from "../../src/spel/winkel.js";
import { handel } from "../../src/spel/handelingen.js";
import { maakGevecht, doe, opties } from "../../src/spel/strijd.js";
import { DRANK } from "../../src/spel/strijd/getallen.js";
import { kiesActie } from "../../src/spel/ai.js";
import { soulStand, geefXp, vrijePunten } from "../../src/spel/level.js";
import { telGevecht } from "../../src/spel/tellers.js";
import { xpUit } from "../../src/data/ervaring.js";
import { REGELS, bouwOpzet, soortVan, uitkomstVan } from "../../src/data/gevechten.js";
import { KAARTEN, plaatsBij, plaatsStand, routeIn } from "../../src/data/plaatsen.js";
import { PLEKKEN, route } from "../../src/data/kaart.js";
import { naGevecht, sterf, MAX_DRANK, RUSTIG } from "../../src/spel/tocht.js";
import { levenNu, valKans, vluchtKans, heeftBed, prijsBed } from "../../src/spel/reizen.js";
import { prijsDrank, prijsEten, smaakt } from "../../src/spel/proviand.js";
import { geef } from "../../src/spel/inventaris.js";
import { faal, train } from "./hulp.js";

const speler = (woud = 1, noviomagus = 0) => vulAan({ v: 5, ch: { naam: "Test" }, verhaal: "klaar", voortgang: { woud, noviomagus }, vrij: {}, vlaggen: {}, overleven: { beste: 0, run: null } });
const nee = (f, m) => { try { f(); } catch (e) { if (e.constructor.name === "Nee") return; throw e; } faal(m); };
const gelijk = (a, b, m) => { if (JSON.stringify(a) !== JSON.stringify(b)) faal(`${m}: ${JSON.stringify(a)} is niet ${JSON.stringify(b)}`); };

// ---- de kaarten: overal een weg naartoe
for (const [g, K] of Object.entries(KAARTEN)) for (const id of [...Object.keys(K.plaatsen).filter((p) => p !== "kamp"), "uit"]) if (routeIn(g, "kamp", id).length < 2) faal(`${g}: er loopt geen pad naar ${id}`);
for (const id of Object.keys(PLEKKEN)) if (id !== "woud" && route("woud", id).length < 2) faal(`wereldkaart: er loopt geen pad naar ${id}`);
for (const G of Object.values(REGELS)) G.verhaal.forEach((_, n) => { if (!(G.id === "woud" && n === 0) && !plaatsBij(G.id, n)) faal(`${G.id}: verhaalgevecht ${n} heeft geen plek op de kaart`); });

// ---- reizen
{
  const s = speler();
  nee(() => handel(s, "reis", { naar: "toren" }), "je kunt naar een plek die je nog niet kent");
  nee(() => handel(s, "reis", { naar: "bestaat-niet" }), "je kunt naar een plek die niet bestaat");
  nee(() => handel(s, "reis", { gebied: "noviomagus" }), "je kunt naar een gebied dat nog dicht is");
  if (handel(s, "reis", { naar: "stroper" }).val) faal("je eerste reis is niet veilig");
  if (s.tocht.plek !== "stroper" || plaatsStand(s, "woud", "stroper") !== "nu") faal("je bent niet aangekomen");
  for (const [soort, m] of [["slaap", "slapen"], ["koopbed", "een bed kopen"], ["koopdrank", "drankjes kopen"]]) nee(() => handel(s, soort), `${m} kan buiten het kamp`);
  if (!(valKans(s, { naar: "kamp" }) > 0)) faal("de tweede reis is zonder gevaar");
  // na een hinderlaag kom je drie reizen niemand tegen, daarna weer wel; en overvallen worden blijft een uitzondering
  s.tocht.nr = 1; for (let i = 0; i < 2000 && !s.tocht.val; i++) { s.winst = i; handel(s, "reis", { naar: s.tocht.plek === "kamp" ? "stroper" : "kamp" }); }
  if (!s.tocht.val) faal("er is nooit een hinderlaag"); else {
    Object.assign(s.tocht, { val: null });
    for (let i = 0; i < RUSTIG; i++) { const naar = s.tocht.plek === "kamp" ? "stroper" : "kamp"; if (valKans(s, { naar })) faal(`reis ${i + 1} na een hinderlaag is niet veilig`); handel(s, "reis", { naar }); }
    if (!valKans(s, { naar: s.tocht.plek === "kamp" ? "stroper" : "kamp" })) faal("na een hinderlaag blijft het voor altijd veilig");
  }
}
// de hinderlaag: de helft van de tijd kom je weg, en zit je vast dan moet je vechten
{
  let vallen = 0, weg = 0, vast = 0, reizen = 0, kans = 0;
  for (let i = 0; i < 12000; i++) {
    const s = speler(); Object.assign(s, { winst: i }); Object.assign(s.tocht, { nr: 1 + (i % 9), plek: "kamp" });
    kans += valKans(s, { naar: "stroper" }); reizen++;
    if (!handel(s, "reis", { naar: "stroper" }).val) continue;
    vallen++;
    nee(() => handel(s, "reis", { naar: "kamp" }), "je kunt doorlopen in een hinderlaag");
    if (handel(s, "vlucht").gelukt) { weg++; if (s.tocht.plek !== "stroper" || s.tocht.val) faal("na een vlucht ben je niet waar je heen wilde"); }
    else { vast++; nee(() => handel(s, "vlucht"), "je kunt twee keer proberen te vluchten"); }
  }
  if (Math.abs(vallen / reizen - kans / reizen) > 0.04) faal(`de kans op een hinderlaag klopt niet: ${vallen / reizen} in plaats van ${kans / reizen}`);
  if (Math.abs(weg / vallen - vluchtKans({ ...speler(), tocht: { gebied: "woud", nr: 1, val: { nr: 1 } } })) > 0.12) faal(`de kans om te vluchten klopt niet (${weg / vallen})`);
  console.log(`  hinderlaag: ${Math.round((100 * vallen) / reizen)}% van de reizen kamp → jagerskamp; vluchten lukt ${Math.round((100 * weg) / vallen)}%`);
}
// ---- wonden, bed, drankjes en doodgaan
{
  const s = speler(); s.goud = 100; s.tocht.wond = 30;
  nee(() => handel(s, "slaap"), "je kunt slapen zonder bed");
  handel(s, "koopbed"); handel(s, "slaap"); gelijk([s.tocht.wond, s.goud], [0, 100 - prijsBed("woud")], "bed en slapen");
  nee(() => handel(s, "koopbed"), "je kunt twee bedden kopen");
  s.goud = 999; while (s.tocht.drank < MAX_DRANK) handel(s, "koopdrank");
  nee(() => handel(s, "koopdrank"), "je kunt te veel drankjes dragen");
  s.goud = 100; s.tocht.wond = 40; s.tocht.plek = "stroper";
  const { opzet } = bouwOpzet(s, "woud", 1, 5), ik = opzet.strijders[0], { hp, max } = levenNu(s);
  gelijk([ik.hp, ik.maxHp, ik.drank], [hp, max, MAX_DRANK], "je wonden en drankjes in een gevecht");
  const g = maakGevecht(opzet); while (g.beurt !== "a") doe(g, "rust");
  const voor = g.s.a.hp; doe(g, "drink");
  gelijk([g.s.a.hp - voor, g.s.a.drank], [Math.round(max * DRANK.deel), MAX_DRANK - 1], "een drankje");
  let n = 0; while (!g.klaar && n < 9) { if (g.beurt === "a") { n++; g.s.a.hp = 20; if (opties(g, "a").drink.mag) break; } doe(g, "rust"); }
  gelijk(n, DRANK.afkoel, "beurten tot je weer mag drinken");
  naGevecht(s, "woud", 1, { klaar: true, gewonnen: true, hp: 12, maxHp: 60, drank: 2 }); gelijk([s.tocht.wond, s.tocht.drank, s.tocht.plek], [48, 2, "stroper"], "na een gewonnen gevecht");
  const nu = Date.now(), uit = naGevecht(s, "woud", 1, { klaar: true, gewonnen: false, hp: 0, maxHp: 60, drank: 0 }, nu);
  gelijk([uit.dood, s.tocht.wond, s.tocht.plek, soulStand(s, nu).n, s.goud], [{ soul: 1 }, 0, "kamp", 9, 100], "doodgaan");
  s.soul = { n: 0, t: nu }; gelijk([sterf(s, nu), s.goud], [{ goud: 25 }, 75], "doodgaan zonder Soulpoints");
  const { opzet: raid } = bouwOpzet(s, "woud", { modus: "stropop" }, 1); if (raid.strijders[0].drank != null) faal("bij de stropop kun je drinken");
  if (soortVan("woud", { modus: "stropop" }).mag(s)) faal("de server deelt de stropop uit");
}

// ---- een hele reis door een gebied, met de computer als speler. Hij rust als hij gewond is, koopt een bed en
// drankjes, en verslaat eerst een paar vrije tegenstanders.
function tocht(nr, gebied, begin, klaar, vrije) {
  const s = begin(), T = { dood: 0, vallen: 0, gevechten: 0, reizen: 0 }; s.winst = nr * 31;
  const vecht = (n) => {
    const g = maakGevecht(bouwOpzet(s, gebied, n, nr * 9973 + T.gevechten * 31).opzet); T.gevechten++;
    while (!g.klaar && g.log.length < 1500) doe(g, kiesActie(g, g.beurt));
    const uit = uitkomstVan(g); geefXp(s, xpUit(s, gebied, n, uit)); telGevecht(s, gebied, n, uit, Date.now()); naGevecht(s, gebied, n, uit); soortVan(gebied, n).verwerk(s, uit);
    while (vrijePunten(s) > 0) { const k = ["kracht", "gezondheid", "behendigheid"][(s.punten.kracht ?? 0) > (s.punten.gezondheid ?? 0) ? 1 : 0]; s.punten[k] = (s.punten[k] ?? 0) + 1; }
    if (!uit.gewonnen) T.dood++;
    return uit.gewonnen;
  };
  const naar = (id) => {
    if (s.tocht.plek === id) return true;
    T.reizen++;
    if (!handel(s, "reis", { naar: id }).val) return true;
    T.vallen++;
    if (handel(s, "vlucht").gelukt) return true;
    return vecht({ modus: "hinderlaag" });
  };
  const G = REGELS[gebied];
  const ijzer = gebied === "castellum" ? Object.entries({ pantser: "castellum-borst-a", wapen: "castellum-zwaard-a", helm: "castellum-helm-a", schild: "castellum-schild-a" }) : [];
  for (let i = 0; i < 400 && !klaar(s); i++) {
    if (s.tocht.plek === "kamp") {
      if (ijzer.length && s.goud >= ITEM[ijzer[0][1]].prijs + 200) { const [k, id] = ijzer.shift(); s.goud -= ITEM[id].prijs; s.aan[k] = geef(s, id).uid; }
      if (!heeftBed(s) && s.goud >= prijsBed(gebied)) handel(s, "koopbed");
      if (heeftBed(s)) handel(s, "slaap");
      const maal = `${gebied}-maal`;                 // zonder bed eet hij zich beter
      while (!heeftBed(s) && s.tocht.wond > 0 && s.goud >= prijsEten(maal) && smaakt(s, maal)) { handel(s, "koopeten", { id: maal }); handel(s, "eet", { id: maal }); }
      while (heeftBed(s) && s.tocht.drank < 2 && s.goud >= prijsDrank(s)) handel(s, "koopdrank");
    }
    const { hp, max } = levenNu(s), oefen = G.vrijOpen(s) && (s.vrij[gebied]?.w ?? 0) < vrije * G.stand(s), n = oefen ? "vrij" : G.volgende(s);
    if (hp < max * 0.7 && s.tocht.plek !== "kamp") { naar("kamp"); continue; }
    if (naar(plaatsBij(gebied, n))) vecht(n);
  }
  return { ...T, klaar: klaar(s), goud: s.goud };
}
{
  const N = 60, som = (lijst, k) => Math.round((lijst.reduce((t, x) => t + +x[k], 0) / N) * 10) / 10;
  const r = Array.from({ length: N }, (_, i) => tocht(i, "woud", () => { const s = speler(); s.goud = 15; return s; }, (s) => s.voortgang.woud >= 4, 2));
  const af = r.filter((x) => x.klaar).length;
  console.log(`  het woud, van dorpje tot en met Gerulf: ${som(r, "gevechten")} gevechten, ${som(r, "reizen")} reizen, ${som(r, "vallen")} hinderlagen, ${som(r, "dood")} keer dood`);
  if (af < N) faal(`${N - af} van de ${N} spelers komen het woud niet uit`);
  if (som(r, "dood") > 9) faal("het woud is te zwaar: je gaat te vaak dood");
  if (som(r, "dood") < 1) faal("het woud is te makkelijk: je gaat bijna nooit dood");
}
// Castellum: je komt aan met brons en level 14, en koopt onderweg ijzer
{
  const N = 24, som = (lijst, k) => Math.round((lijst.reduce((t, x) => t + +x[k], 0) / N) * 10) / 10;
  const begin = () => {
    const s = speler(4, 4); s.goud = 300; train(s, { kracht: 5, hp: 4, beh: 2, sta: 2 });
    for (const [k, id] of Object.entries({ pantser: "malien", helm: "galea", wapen: "gladius", schild: "scutum" })) s.aan[k] = geef(s, id).uid;
    Object.assign(s.tocht, { gebied: "castellum", plek: "kamp", wond: 0 });
    return s;
  };
  const r = Array.from({ length: N }, (_, i) => tocht(i, "castellum", begin, (s) => s.voortgang.castellum >= 4, 2)), af = r.filter((x) => x.klaar).length;
  console.log(`  Castellum, van aankomst tot en met Rufus: ${som(r, "gevechten")} gevechten, ${som(r, "vallen")} hinderlagen, ${som(r, "dood")} keer dood, ${som(r, "goud")} sestertii over`);
  if (af < N) faal(`${N - af} van de ${N} spelers komen Castellum niet uit`);
  if (som(r, "dood") > 9) faal("Castellum is te zwaar: je gaat te vaak dood");
}
