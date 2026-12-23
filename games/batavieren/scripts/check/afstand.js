// Afstandswapens: nooit meer schoten dan je bij je hebt, je gebruikt ze naast je gewone wapen, en elke
// schietbeweging en elk model klopt.
import { AFSTANDSWAPENS, schietWaarden, SCHIET } from "../../src/spel/regels.js";
import { AFSTAND } from "../../src/data/items/afstand.js";
import { maakGevecht, opties, doe } from "../../src/spel/strijd.js";
import { schotVan } from "../../src/spel/aanvallen/schieten.js";
import { vechtwaarden, vulAan } from "../../src/spel/winkel.js";
import { geef } from "../../src/spel/inventaris.js";
import { kiesActie } from "../../src/spel/ai.js";
import { A, rnd, faal } from "./hulp.js";

const wil = (waar, m) => { if (!waar) faal(`afstand: ${m}`); };
const ids = Object.keys(AFSTANDSWAPENS);
const schutter = (id, extra = {}) => A({ naam: "Schutter", wapen: "speer", schiet: schietWaarden(id), hp: 90, sta: 90, x: 1, ...extra });
const doelwit = (extra = {}) => ({ ...A({ naam: "Doelwit", wapen: "zwaard", hp: 90, sta: 90, x: 5, ...extra }), id: "b", team: "b" });
const gevecht = (a, b, seed) => maakGevecht({ strijders: [a, b], baan: 9, seed });

// zoveel mogelijk schieten: het houdt op bij de munitie, en een kruisboog slaat beurten over
for (const id of ids) {
  const W = AFSTANDSWAPENS[id], g = gevecht(schutter(id, { sta: 900 }), doelwit({ hp: 9000 }), 7), beurten = [];
  for (let i = 0; i < 80 && !g.klaar; i++) {
    if (g.beurt !== "a") { doe(g, "rust"); continue; }
    const o = opties(g, "a").schiet;
    wil(o, `${id}: geen knop om te schieten`); if (!o) break;
    wil(o.heeft === W.munitie - beurten.length, `${id}: de teller zegt ${o.heeft} na ${beurten.length} schoten`);
    const ver = Math.abs(g.s.a.x - g.s.b.x) > W.bereik;
    if (o.mag) { wil(!ver, `${id}: schiet verder dan ${W.bereik}`); doe(g, "schiet"); beurten.push(i); } else doe(g, ver ? "vooruit" : "rust");
  }
  wil(beurten.length === W.munitie, `${id}: ${beurten.length} schoten in plaats van ${W.munitie}`);
  wil(!opties(g, "a").schiet.mag && /op$/.test(opties(g, "a").schiet.waarom), `${id}: kan zonder munitie nog schieten`);
  for (let k = 1; k < beurten.length; k++) wil(beurten[k] - beurten[k - 1] >= 2 * (1 + W.herladen), `${id}: schiet sneller dan herladen mag`);
  const voor = g.s.a.munitie; if (g.beurt === "a") { try { doe(g, "schiet"); } catch { /* geweigerd mag ook */ } }
  wil(g.s.a.munitie === voor && voor === 0, `${id}: munitie onder nul`);
}
// zonder afstandswapen is er geen knop
wil(!opties(gevecht(A({ wapen: "speer", x: 1 }), doelwit(), 1), "a").schiet, "je kunt schieten zonder afstandswapen");
// dichtbij mik je slechter
{ const k = (x) => opties(gevecht(schutter("boog"), doelwit({ x }), 1), "a").schiet.kans; wil(k(3) - k(2) > -SCHIET.dicht - 0.05, "met iemand naast je mik je net zo goed"); }

// de computer gebruikt allebei: schieten van ver, slaan van dichtbij; en hetzelfde gevecht loopt twee keer gelijk af
{
  let schoten = 0, klappen = 0;
  for (let n = 0; n < 60; n++) {
    const id = ids[n % ids.length], seed = (rnd() * 2 ** 32) >>> 0, g = gevecht(schutter(id), doelwit(), seed), zetten = [];
    for (let i = 0; i < 600 && !g.klaar; i++) { const z = kiesActie(g, g.beurt); zetten.push(z); for (const e of doe(g, z)) if (e.type === "aanval" && e.wie === "a") e.schot ? schoten++ : klappen++; }
    const h = gevecht(schutter(id), doelwit(), seed); for (const z of zetten) doe(h, z);
    wil(h.klaar === g.klaar && h.s.a.hp === g.s.a.hp && h.s.a.munitie === g.s.a.munitie, `${id}: naspelen loopt anders af`);
  }
  wil(schoten > 60 && klappen > 60, `niet allebei gebruikt: ${schoten} schoten, ${klappen} klappen`);
}

// elk gebied heeft er drie, en ze worden per gebied sterker
const gebieden = [...new Set(AFSTAND.filter((i) => i.wapen).map((i) => i.id.split("-")[0]))];
const kracht = gebieden.map((g) => {
  const drie = AFSTAND.filter((i) => i.id.startsWith(`${g}-afstand-`)); wil(drie.length === 3, `${g} heeft ${drie.length} afstandswapens, geen 3`);
  return drie.reduce((s, i) => s + (i.wapen.schade[0] + i.wapen.schade[1]) * i.wapen.munitie / (1 + i.wapen.herladen), 0);
});
wil(kracht.length === 10 && kracht[9] > kracht[0] * 1.5, "de afstandswapens groeien niet mee met de gebieden");
// dragen: je gewone wapen blijft gewoon in je hand
{ const s = vulAan({}), voor = vechtwaarden(s); s.aan.afstand = geef(s, "woud-afstand-a").uid; const na = vechtwaarden(s);
  wil(!voor.schiet && na.schiet?.munitie === 10, "een boog aantrekken geeft geen 10 pijlen"); wil(JSON.stringify(voor.W) === JSON.stringify(na.W), "een boog verandert je gewone wapen"); }

// de bewegingen: momenten op volgorde, en overal echte getallen
for (const id of ids) {
  const B = schotVan(id, AFSTANDSWAPENS[id].cat, "romp"), M = B.momenten, tijden = B.k.map(([t]) => t);
  wil(M.laad <= M.los && M.los < B.duur && (!M.opnieuw || (M.los <= M.opnieuw && M.opnieuw < M.geladen && M.geladen <= B.duur)), `${id}: de momenten staan niet op volgorde`);
  wil(tijden.every((t, i) => !i || t > tijden[i - 1]), `${id}: de tijden lopen niet op`);
  for (const [t, h] of B.k) for (const [n, v] of Object.entries(h)) wil([v].flat().every((x) => typeof x !== "number" || Number.isFinite(x)), `${id}: ${n} op ${t} is geen getal`);
}
