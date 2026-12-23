// Het terrein (src/spel/strijd/terrein.js): elke regel doet wat hij zegt, niemand gaat eraan dood, en naspelen klopt.
import { faal } from "./hulp.js";
import { maakStrijder, schietWaarden } from "../../src/spel/regels.js";
import { doe, maakGevecht, opties, trefkans, schietkans } from "../../src/spel/strijd.js";
import { TERREIN, inGevaar } from "../../src/spel/strijd/terrein.js";
import { kiesActie } from "../../src/spel/ai.js";
import { speelNa, stand } from "../../src/spel/naspel.js";
import { TERREINEN, terreinBij } from "../../src/data/terrein.js";
import { REGELS } from "../../src/data/gevechten.js";

import { ICON } from "../../src/ui/pixel.js";

const twee = (terrein, a = {}, b = {}, baan = 11, seed = 7) => maakGevecht({ baan, seed, terrein, strijders: [maakStrijder({ id: "a", team: "a", naam: "A", x: 1, hp: 100, sta: 60, ...a }), maakStrijder({ id: "b", team: "b", naam: "B", x: 9, hp: 100, sta: 60, ...b })] });
const rust = (g, keer) => { const ev = []; for (let i = 0; i < keer && !g.klaar; i++) ev.push(...doe(g, "rust")); return ev; };
const soort = (ev, s) => ev.filter((e) => e.type === "terrein" && e.soort === s);
const moet = (goed, wat) => { if (!goed) faal(`terrein: ${wat}`); };

// elke regel heeft een naam, uitleg en icoon, en elk gebied na het Woud heeft er een voor zichzelf
for (const id of Object.keys(TERREIN)) { const D = TERREINEN[id]; moet(D?.naam && D.kort && D.tip && ICON[D.icoon], `${id} mist een naam, uitleg of icoon`); }
const van = Object.keys(REGELS).filter((g) => g !== "woud").map((g) => [g, terreinBij(g, 0)]);
moet(terreinBij("woud", 0) === null, "het Woud heeft er geen");
moet(new Set(van.map(([, t]) => t)).size === van.length, `twee gebieden met dezelfde regel (${van.map((x) => x.join(":")).join(" ")})`);
for (const n of [{ modus: "raid", id: "worm" }, { modus: "overleven" }, { modus: "hinderlaag" }]) moet(terreinBij("kust", n) === null, `${n.modus} hoort er geen te hebben`);

{ const g = twee("modder", { x: 4 }); moet(!opties(g, "a").renvooruit.mag, "je kunt rennen in de modder");
  const vast = twee("modder", { x: 3 }, { x: 4 }), vrij = twee(null, { x: 3 }, { x: 4 }); moet(trefkans(vast, vast.s.a, vast.s.b, "normaal") > trefkans(vrij, vrij.s.a, vrij.s.b, "normaal"), "in de modder ben je niet makkelijker te raken");
  const r = twee("modder"); r.s.a.x = 2; doe(r, "renvooruit"); moet(r.s.a.x === 4, `rennend loop je vast in de modder (staat op ${r.s.a.x})`); }
{ const g = twee("vuur", { x: 3 }), voor = g.s.a.hp; doe(g, "rust"); moet(g.s.a.hp < voor, "vuur doet geen pijn");
  g.s.a.hp = 1; g.s.a.x = 3; rust(g, 2); moet(g.s.a.hp === 1 && !g.klaar, "vuur laat 1 leven over"); }
{ const g = twee("vloed", { x: 0 }, { x: 10 }), ev = rust(g, 60), n = g.terrein.vakken.length; moet(soort(ev, "vloed").length > 0 && soort(ev, "water").length > 0, "het water komt niet"); moet(11 - n >= TERREIN.vloed.droog, `er blijft te weinig droog (${11 - n})`); }
{ const op = twee("rots", { x: 5 }, { x: 6 }), naast = twee("rots", { x: 4 }, { x: 5 }); moet(trefkans(op, op.s.a, op.s.b, "normaal") > trefkans(naast, naast.s.a, naast.s.b, "normaal"), "op de rots raak je niet vaker"); }
{ const g = twee("mist", { x: 5 }, { x: 6 }), kans = (s) => trefkans(g, g.s.a, g.s.b, s), z = kans("zwaar"), s = kans("snel"); g.terrein.mist = true; moet(kans("zwaar") < z && kans("snel") === s, "mist hoort alleen de zwaardere klappen te raken");
  const S = schietWaarden("boog"), h = twee("mist", { x: 2, schiet: S }, { x: 6 }), schot = () => schietkans(h, h.s.a, h.s.b, 4), voor = schot(); h.terrein.mist = true; moet(schot() < voor - 0.1, "in de mist schiet je net zo goed");
  const ev = rust(twee("mist"), 20); moet(soort(ev, "mist").length > 1 && soort(ev, "helder").length > 0, "de mist komt en gaat niet"); }
{ const g = twee("gunst"); let ev = rust(g, 5); while (!soort(ev, "gooi").length) ev = rust(g, 1); const x = g.terrein.vakken[0].x; g.s.a.hp = 50; g.s.a.x = x; g.s.b.x = Math.max(x + 1, 9); ev = rust(g, 1);
  moet(soort(ev, "gunst").length === 1 && g.s.a.hp === 60 && !g.terrein.vakken.length, "het brood werkt niet"); }
{ const g = twee("onweer"), ev = rust(g, 12); moet(soort(ev, "donder").length && soort(ev, "inslag").length && soort(ev, "bliksem").length, "het onweer slaat niet in"); }
{ const g = twee("palissade", { x: 9, sta: 200 }, { x: 10 }); g.rnd = () => 0; const ev = doe(g, "schop"); moet(soort(ev, "palissade").length === 1 && g.s.b.mank != null, "de palen verwonden niet"); }
{ const g = twee("arena"), h = twee(null); doe(g, "uitdagen"); doe(h, "uitdagen"); moet(g.publiek > h.publiek, "het publiek telt niet zwaarder"); }

// hele gevechten: ze eindigen, het terrein beslist ze niet, en de server speelt ze precies zo na
for (const id of Object.keys(TERREIN)) {
  let uit = 0, laatste = 0;
  for (let seed = 1; seed <= 40; seed++) {
    const g = twee(id, {}, {}, 11, seed); let ev = [];
    while (!g.klaar && g.log.length < 600) ev = doe(g, kiesActie(g, g.beurt));
    if (g.klaar) uit++; if (ev.at(-1)?.type === "terrein") laatste++;
    if (stand(speelNa(g.opzet, g.log)) !== stand(g)) { faal(`terrein ${id}: naspelen geeft een ander gevecht`); break; }
    for (const s of Object.values(g.s)) if (s.x < 0 || s.x >= g.baan) faal(`terrein ${id}: iemand staat van de baan`);
  }
  if (uit < 40) faal(`terrein ${id}: ${40 - uit} van 40 gevechten eindigen niet`);
  if (laatste) faal(`terrein ${id} sloeg iemand neer`);
}
// de computer blijft niet in het vuur staan
{ let in_ = 0, tel = 0; for (let seed = 1; seed <= 40; seed++) { const g = twee("vuur", {}, {}, 11, seed); while (!g.klaar && g.log.length < 300) { tel++; if (inGevaar(g, g.s[g.beurt])) in_++; doe(g, kiesActie(g, g.beurt)); } } if (in_ / tel > 0.25) faal(`de computer staat te vaak in het vuur (${Math.round(100 * in_ / tel)}%)`); }
