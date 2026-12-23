// De trucs van verhaalvechters (src/spel/vaardigheden/trucs.js): iedereen heeft er één, het antwoord werkt echt, en
// steeds dezelfde aanval gaat vaker mis.
import { TRUCS } from "../../src/spel/vaardigheden/trucs.js";
import { REGELS } from "../../src/data/gevechten.js";
import { MENSEN } from "../../src/data/mensen.js";
import { maakStrijder } from "../../src/spel/regels.js";
import { maakGevecht, doe, opties } from "../../src/spel/strijd.js";
import { RITME } from "../../src/spel/strijd/getallen.js";
import { vulAan } from "../../src/spel/winkel.js";
import { faal } from "./hulp.js";

// iedereen in het verhaal (ook wie door je keuzes een ander is) heeft een truc; een monster heeft zijn eigen aanvallen
const wie = [];
for (const keuzes of [{}, { gerulf: "laten", dief: "verraden" }, { gerulf: "afmaken" }]) for (const G of Object.values(REGELS)) G.verhaal.forEach((_, n) => {
  if (G.id === "woud" && n === 0) return;
  const T = G.tegen(vulAan({ keuzes, voortgang: {} }), n); wie.push(T.truc);
  if (!T.monster && !TRUCS[T.truc]) faal(`${G.id} ${n}: ${T.naam} heeft geen truc`);
});
for (const [id, M] of Object.entries(MENSEN)) if (M.truc && !TRUCS[M.truc]) faal(`${id} heeft een onbekende truc ${M.truc}`);
const los = Object.keys(TRUCS).filter((id) => !wie.includes(id)); if (los.length) faal(`niemand gebruikt de truc ${los.join(", ")}`);
for (const T of Object.values(TRUCS)) if (`${T.ziet}`.length > 70) faal(`truc ${T.id}: "${T.ziet}" past niet in de ballon`);

// ---- het antwoord werkt. hij doet zijn truc; jij doet ervoor zet (ver: hoeveel vakken ertussen). Geeft de gebeurtenis.
const paar = (truc, ver, seed) => {
  const a = maakStrijder({ id: "a", team: "a", naam: "Jij", hp: 900, sta: 200, beh: 4, x: 4, blok: 0.4, besturing: "speler" }), b = maakStrijder({ id: "b", team: "b", naam: "Hij", hp: 900, sta: 200, beh: 4, wapen: "gladius", truc, x: 4 + ver });
  const g = maakGevecht({ strijders: [a, b], baan: 13, seed }); while (g.beurt !== "a") doe(g, "rust"); return g;
};
const uitkomst = (truc, ver, zet, laad = false) => {
  const tel = { raak: 0, doorzien: 0 };
  for (let i = 0; i < 40; i++) {
    const g = paar(truc, ver, i + 1), ev = [];
    if (laad) { doe(g, "rust"); ev.push(...doe(g, truc)); if (g.beurt !== "a") faal(`${truc}: opladen kost geen beurt`); }
    g.s.b.plan = { type: truc, toon: truc, ver };
    ev.push(...doe(g, zet)); if (g.beurt === "b") ev.push(...doe(g, truc));
    for (const e of ev) if (e.type === "truc" && e.wie === "b" && tel[e.uit] != null) { tel[e.uit]++; if (e.uit === "doorzien" && !g.s.b.open && !ev.some((x) => x.type === "verdoofd")) faal(`${truc}: doorzien, maar je hebt er niets aan`); }
  }
  return tel;
};
for (const [truc, ver, fout, goed, laad] of [["aambeeld", 1, "rust", "schop", true], ["berserk", 2, "rust", "verdedig"], ["mistspeer", 1, "verdedig", "rust"], ["graai", 1, "rust", "terug"], ["aardschok", 1, "terug", "renterug"], ["visnet", 3, "rust", "renvooruit"]]) {
  const f = uitkomst(truc, ver, fout, laad), h = uitkomst(truc, ver, goed, laad);
  if (f.raak < 35) faal(`${truc}: na "${fout}" lukt hij maar ${f.raak} van de 40 keer`);
  if (h.doorzien < (laad ? 20 : 35)) faal(`${truc}: "${goed}" helpt maar ${h.doorzien} van de 40 keer`);
}
// een truc die hij aankondigt, doet hij ook
{ let beloofd = 0, gedaan = 0; const { kiesActie } = await import("../../src/spel/ai.js");
  for (let i = 0; i < 60; i++) { const g = paar("berserk", 2, 500 + i); while (!g.klaar && g.log.length < 80) { const plan = g.beurt === "b" ? g.s.b.plan?.toon : null, a = kiesActie(g, g.beurt); if (plan === "berserk" && opties(g, "b").berserk.mag) { beloofd++; if (a.type === "berserk") gedaan++; } doe(g, a); } }
  if (!beloofd || gedaan < beloofd) faal(`een aangekondigde truc komt maar ${gedaan} van de ${beloofd} keer`); }

// ---- steeds dezelfde aanval
{ const g = paar("graai", 1, 3), kans = [], straf = [];
  for (let i = 0; i < 6; i++) { const o = opties(g, "a").normaal; kans.push(o.kans); straf.push(Math.round(o.straf * 100) / 100); doe(g, "normaal"); g.s.a.sta = 200; g.s.a.x = 4; g.s.b.x = 5; doe(g, "rust"); g.s.a.focus = 0; }
  if (JSON.stringify(straf) !== JSON.stringify([0, 0, 0.08, 0.16, 0.24, 0.24])) faal(`de straf op herhalen is ${straf.join(", ")}`);
  if (opties(g, "a").snel.straf) faal("een andere aanval is ook voorspelbaar"); }
{ const g = paar("dossier", 1, 3); doe(g, "normaal"); doe(g, "rust"); if (opties(g, "a").normaal.straf !== RITME.geheugen) faal("wie je aanvallen onthoudt, ziet de tweede keer niet aankomen"); }
console.log(`  ${Object.keys(TRUCS).length} trucs, voor ${new Set(wie.filter(Boolean)).size} verschillende vechters`);
