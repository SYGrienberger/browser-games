// Level, ervaring, punten, respec, Soulpoints en aanpassingen.
import { faal, train, A } from "./hulp.js";
import { Nee, handel } from "../../src/spel/handelingen.js";
import { vulAan, ITEMS, vechtwaarden } from "../../src/spel/winkel.js";
import { levelVan, XP_VOOR, MAX_LEVEL, STATS, aanpassingenOp, geefXp, verdeeld } from "../../src/spel/level.js";
import { aanpassingTekst, kostVan } from "../../src/spel/kenmerken.js";
import { xpUit } from "../../src/data/ervaring.js";
import { basisVan, heeft, geef } from "../../src/spel/inventaris.js";

// ---- level (spel/level.js, data/ervaring.js): de curve, het tempo, punten, respec, Soulpoints, oude saves
{
  const { MAX_PUNTEN, MIJLPALEN, SOUL_MAX, SOUL_MS, RESPEC, beginXp, levelNu, nodig, puntAanpassingen, soulStand, totaalPunten, vrijePunten } = await import("../../src/spel/level.js");
  const { gevechtenVoor } = await import("../../src/data/ervaring.js");
  const { aangevuld, grootboekVan, metGrootboek } = await import("../../src/spel/grootboek.js");
  const nee = (f, m) => { try { f(); faal(m); } catch (x) { if (!(x instanceof Nee)) throw x; } };
  const mens = (o = {}) => vulAan({ v: 5, ch: { naam: "L" }, verhaal: "klaar", voortgang: { woud: 4, noviomagus: 2 }, vlaggen: {}, vrij: {}, goud: 9999, ...o });
  if (levelVan(0) !== 1 || levelVan(XP_VOOR[50]) !== 50 || levelVan(XP_VOOR[50] - 1) !== 49 || levelVan(1e12) !== MAX_LEVEL) faal("levelVan klopt niet");
  for (const [id, K] of Object.entries(STATS)) {
    if (!aanpassingenOp(id, 1).length) faal(`stat ${id}: het eerste punt levert niets op`);
    for (const m of MIJLPALEN) if (!K.mijlpalen[m]?.length) faal(`stat ${id} heeft geen mijlpaal op ${m}`);
    if (aanpassingenOp(id, 0).length) faal(`stat ${id} doet al iets zonder punten`);
  }
  // elk punt en elke mijlpaal moet iets doen: de naam van een kenmerk of stat moet bestaan
  for (const a of puntAanpassingen({ punten: Object.fromEntries(Object.keys(STATS).map((id) => [id, MAX_PUNTEN])) })) if (!aanpassingTekst(a) || /undefined|NaN/.test(aanpassingTekst(a))) faal(`stat-aanpassing zonder tekst: ${JSON.stringify(a)}`);

  // het tempo: alleen het verhaal ±5 levels per gebied; net in gebied 2 één of twee gevechten per level;
  // van 20 naar 21 in gebied 2 ongeveer een uur (±24 gewonnen gevechten van zo'n 2,5 minuut)
  const win = { klaar: true, gewonnen: true, deel: 1 }, reis = mens({ voortgang: { woud: 0, noviomagus: 0 }, verhaal: "bos" }), lv = [];
  if (levelNu(reis) !== 1 || vrijePunten(reis)) faal("een nieuwe strijder begint niet op level 1 zonder punten");
  for (const [g, n] of [["woud", 4], ["noviomagus", 4]]) { for (let i = 0; i < n; i++) { geefXp(reis, xpUit(reis, g, i, win)); reis.voortgang[g] = i + 1; } lv.push(levelNu(reis)); }
  if (lv[0] < 5 || lv[0] > 7 || lv[1] - lv[0] < 4 || lv[1] - lv[0] > 6) faal(`het verhaal alleen brengt je naar level ${lv.join(" en ")} (hoort ±5 per gebied)`);
  const tel = (L) => { const s = mens({ ervaring: XP_VOOR[L] }); let n = 0; while (levelNu(s) === L && n < 999) { geefXp(s, xpUit(s, "noviomagus", "vrij", win)); n++; } return n; };
  const t11 = tel(11), t15 = tel(15), t20 = tel(20);
  let tien = 0; for (let L = 11; L < 20; L++) tien += tel(L);
  console.log(`  tempo: verhaal alleen → level ${lv.join(" en ")}; in gebied 2 kost level 11 ${t11}, 15 ${t15} en 20 ${t20} gevechten (11 → 20: ${tien})`);
  if (t11 > 2) faal(`net in een nieuw gebied kost een level ${t11} gevechten (hoort 1 of 2)`);
  if (t20 < 20 || t20 > 30) faal(`van level 20 naar 21 in gebied 2 kost ${t20} gevechten (hoort ±24: een uur)`);
  if (gevechtenVoor(20, 3) > 2) faal("het volgende gebied geeft niet veel meer ervaring");
  if (!(gevechtenVoor(25, 2) > gevechtenVoor(20, 2) * 3)) faal("blijven hangen in een oud gebied wordt niet langzamer");
  // verliezen geeft minder dan winnen, meteen verliezen of opgeven niets
  const s0 = mens(), v = (deel, o = {}) => xpUit(s0, "noviomagus", "vrij", { klaar: true, gewonnen: false, deel, ...o });
  if (v(0) || v(1, { opgegeven: true }) || !(v(0.9) > v(0.3)) || !(v(1) < xpUit(s0, "noviomagus", "vrij", win))) faal("xp van een verloren gevecht klopt niet");
  if (!(xpUit(s0, null, { modus: "raid", id: "cohort" }, win) > xpUit(s0, "noviomagus", "vrij", win))) faal("een raid geeft niet meer xp dan vrij spel");
  if (!(xpUit(s0, null, { modus: "raid", id: "duel" }, { ...win, deel: 0.1 }) < xpUit(s0, null, { modus: "raid", id: "duel" }, win))) faal("een tweegevecht dat de ander meteen opgeeft, geeft volle xp");
  if (geefXp(mens(), NaN).xp || geefXp(mens(), -5).xp) faal("geefXp neemt onzin aan");

  // punten verdelen: gratis erbij, een respec kost Soulpoints, en nooit meer dan je hebt
  const NU = 1_800_000_000_000, p = mens({ ervaring: XP_VOOR[11], soul: { n: 3, t: NU } });
  if (totaalPunten(p) !== 10) faal("level 11 is geen 10 punten");
  handel(p, "verdeel", { punten: { kracht: 4, pantserdracht: 3 } }, NU);
  if (vrijePunten(p) !== 3 || p.soul.n !== 3) faal("punten erbij zetten kost Soulpoints of telt verkeerd");
  nee(() => handel(p, "verdeel", { punten: { kracht: 11 } }, NU), "meer punten verdelen dan je hebt lukt");
  for (const fout of [{ kracht: -1 }, { kracht: 1.5 }, { onzin: 1 }, { __proto__: null, constructor: 1 }, { kracht: "3" }, null]) nee(() => handel(p, "verdeel", { punten: fout }, NU), `een rare verdeling lukt: ${JSON.stringify(fout)}`);
  nee(() => handel(mens({ ervaring: XP_VOOR[60] }), "verdeel", { punten: { kracht: MAX_PUNTEN + 1 } }, NU), "meer dan het maximum in een stat lukt");
  handel(p, "koop", { basis: "lorica", gebied: "noviomagus" }, NU);
  if (basisVan(p.aan.pantser) !== "lorica") faal("eisen: een lorica kopen met genoeg pantserdracht lukt niet");
  const r = handel(p, "verdeel", { punten: { kracht: 10 } }, NU);
  if (!r.respec || p.soul.n !== 3 - RESPEC || r.uit.join() !== "lorica" || p.aan.pantser !== "geen-pantser" || !heeft(p, "lorica")) faal(`respec klopt niet: ${JSON.stringify(r)}`);
  nee(() => handel(p, "verdeel", { punten: { gezondheid: 10 } }, NU), "een respec zonder Soulpoints lukt");
  if (p.punten.kracht !== 10) faal("een geweigerde respec verandert toch je punten");
  nee(() => handel(p, "draag", { slot: "pantser", ref: p.inventaris.find((x) => x.basis === "lorica").uid }, NU), "eisen: een lorica aantrekken zonder pantserdracht lukt");
  nee(() => handel(p, "koop", { basis: "lorica", gebied: "noviomagus" }, NU), "eisen: een lorica kopen zonder pantserdracht lukt");
  for (const i of ITEMS) for (const [id, n] of Object.entries(i.eis ?? {})) if (!STATS[id] || !(n >= 1 && n <= MAX_PUNTEN)) faal(`item ${i.id} heeft een rare eis: ${id} ${n}`);

  // Soulpoints: elke twee uur een, tot tien; uitgeven gooit de wachttijd niet weg
  const z = (n, uur) => soulStand({ soul: { n, t: NU } }, NU + uur * 3600_000);
  if (z(0, 1.9).n !== 0 || z(0, 2).n !== 1 || z(0, 24).n !== SOUL_MAX || z(9, 100).n !== SOUL_MAX || z(3, -50).n !== 3) faal("Soulpoints komen er niet goed bij");
  const q = mens({ ervaring: XP_VOOR[5], punten: { kracht: 4 }, soul: { n: 2, t: NU } });
  handel(q, "verdeel", { punten: { gezondheid: 4 } }, NU + SOUL_MS * 1.5);
  if (q.soul.n !== 1 || soulStand(q, NU + SOUL_MS * 2).n !== 2) faal("na een respec ben je je wachttijd kwijt");

  // oude saves: je level volgt uit het verhaal, je oude skills vervallen
  const oud = vulAan({ ch: { naam: "O" }, voortgang: { woud: 4, noviomagus: 4 }, xp: { _v: 2, kracht: 885000 }, training: { hp: 9 } });
  if (oud.xp || oud.training || levelNu(oud) !== 11 || vrijePunten(oud) !== 10) faal(`een oude save wordt niet goed omgezet (level ${levelNu(oud)})`);
  if (vulAan(structuredClone(oud)).ervaring !== oud.ervaring) faal("een oude save wordt twee keer omgezet");
  // … en op de server ook, zonder de save van de speler te geloven
  const boek = grootboekVan(mens({ voortgang: { woud: 4, noviomagus: 0 } })); for (const k of ["ervaring", "punten", "soul"]) delete boek[k];
  boek.xp = { kracht: 5 };
  const vals = mens({ ervaring: 1e6, punten: { kracht: 25 }, soul: { n: 9999, t: 0 } });
  aangevuld(boek, vals);
  const eerlijk = metGrootboek(vals, boek);
  if (eerlijk.ervaring !== beginXp({ woud: 4 }) || verdeeld(eerlijk.punten) || soulStand(eerlijk).n > SOUL_MAX) faal("een vervalst level uit de save komt in het grootboek");
  if (nodig(10) !== XP_VOOR[11] - XP_VOOR[10]) faal("nodig() en XP_VOOR kloppen niet met elkaar");
  const w0 = vechtwaarden(vulAan({}), {}), w1 = vechtwaarden(train(vulAan({}), { kracht: 8, hp: 8 }), {});
  if (!(w1.kracht > w0.kracht) || !(w1.hp > w0.hp)) faal("punten maken je niet sterker");
}
// ---- aanpassingen (spel/kenmerken.js): uitrusting verandert wat acties kosten en doen
{
  const met = (aan) => { const s = vulAan({}); for (const [slot, id] of Object.entries(aan)) s.aan[slot] = geef(s, id).uid; return A({ ...vechtwaarden(s, s.aan) }); };
  const kaal = A({ ...vechtwaarden(vulAan({}), {}) }), laars = met({ schoenen: "laarzen" }), lorica = met({ pantser: "lorica" });
  if (!(kostVan(laars, "renvooruit", 10) < kostVan(kaal, "renvooruit", 10))) faal("laarzen maken rennen niet goedkoper");
  if (!(kostVan(lorica, "renvooruit", 10) > kostVan(kaal, "renvooruit", 10))) faal("een lorica maakt rennen niet duurder");
  if (kostVan(laars, "aanval", 10) !== kostVan(kaal, "aanval", 10)) faal("laarzen veranderen ook de kosten van een aanval");
  const u = train(vulAan({}), { sta: 15 });
  if (!(kostVan(A({ ...vechtwaarden(u, {}) }), "renvooruit", 30) < kostVan(kaal, "renvooruit", 30))) faal("uithouding maakt rennen niet goedkoper");
}
