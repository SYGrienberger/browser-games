// De clanoorlog (worker/sociaal/clanoorlog.js, data/clanoorlog.js): zoeken, aanvallen, sterren, het einde en de buit; en of
// een aanval op de server hetzelfde oplevert als in het spel.
import { sql, later, nee, is, kaart } from "./hulp/sociaal.js";
import { faal } from "./hulp.js";
import { maakDelen, hier } from "../../worker/sociaal/delen.js";
import { vechterVan } from "../../worker/kaart.js";
import { begin, beoordeel, grootboekVan, metGrootboek, Ongeldig } from "../../worker/scheidsrechter.js";
import { DUUR, ZOEKTIJD, UITLOOP, KAS, GOUD_PER_STER, sterrenVan, tel, winnaar } from "../../src/data/clanoorlog.js";
import { NEPCLANS } from "../../src/data/nepclans.js";
import { soortVan, uitkomstVan } from "../../src/data/gevechten.js";
import { xpUit } from "../../src/data/ervaring.js";
import { geefXp, XP_VOOR } from "../../src/spel/level.js";
import { maakGevecht, doe } from "../../src/spel/strijd.js";
import { kiesActie } from "../../src/spel/ai.js";
import { toeval } from "../../src/spel/toeval.js";
import { vulAan } from "../../src/spel/winkel.js";

const D = maakDelen(sql), { mensen, clans, clanvragen, vechters, clanoorlog: O } = D, W = { kleur: 1, kleur2: 3, patroon: "zon" };
const pid = (i) => String(i).padStart(12, "0");
const strijder = (naam, L = 10) => Object.assign(vulAan({ v: 5, ch: { naam, kapsel: "kort", haarkleur: 1, baard: "geen" }, verhaal: "klaar", voortgang: { woud: 4, noviomagus: 1 }, vrij: {}, vlaggen: {} }), { ervaring: XP_VOOR[L] });
function speler(i, naam, L) { mensen.zet(pid(i), kaart(naam)); vechters.zet(pid(i), vechterVan(strijder(naam, L), null)); return pid(i); }
function clan(naam, van, namen, L = 10) {
  const p = namen.map((n, i) => speler(van + i, n, L - i)), id = clans.maak(p[0], { naam, wapen: W, open: true });
  for (const x of p.slice(1)) clanvragen.erbij(x, { id });
  return { id, p, zie: (i = 0) => clans.overzicht(p[i]).clan };
}
const WIN = { klaar: true, gewonnen: true, hp: 60, maxHp: 80, deel: 1 }, KRAP = { ...WIN, hp: 10 }, BIJNA = { ...WIN, gewonnen: false, hp: 0, deel: 0.7 };

// ---- sterren en wie er wint
is([WIN, KRAP, BIJNA, { ...BIJNA, deel: 0.3 }].map(sterrenVan), [3, 2, 1, 0], "de sterren");
is(tel([{ doel: 1, sterren: 1, deel: 0.6 }, { doel: 1, sterren: 3, deel: 1 }, { doel: 2, sterren: 0, deel: 0.4 }], 2).sterren, 3, "per vijand telt het beste gevecht");
is([winnaar({ sterren: 3, deel: 1 }, { sterren: 2, deel: 1 }), winnaar({ sterren: 2, deel: 0.5 }, { sterren: 2, deel: 0.8 }), winnaar({ sterren: 0, deel: 0 }, { sterren: 0, deel: 0 })], ["a", "b", ""], "wie wint");

// ---- twee clans vinden elkaar
const A = clan("De Wolven", 10, ["Hilde", "Brinno", "Fenna"]), B = clan("De Beren", 20, ["Udo", "Gerda"]);
nee(() => O.zoek(A.p[1]), 403, "een lid begint een oorlog");
O.meedoen(A.p[2], false); is([A.zie().oorlog.strijders, A.zie(2).oorlog.doetMee], [2, false], "wie niet mee wil, doet niet mee"); O.meedoen(A.p[2], true);
O.zoek(A.p[0]); nee(() => O.zoek(A.p[0]), 409, "twee keer zoeken"); is([!!A.zie().oorlog.zoekt, A.zie().oorlog.nu], [true, null], "we zoeken");
O.stopZoek(A.p[0]); is(A.zie().oorlog.zoekt, null, "gestopt met zoeken"); O.zoek(A.p[0]);
const Z = clan("De Reuzen", 30, ["Reus", "Kolos"], 60); O.zoek(Z.p[0]); is([Z.zie().oorlog.nu, A.zie().oorlog.nu], [null, null], "een veel te sterke clan is geen tegenstander"); O.stopZoek(Z.p[0]);
O.zoek(B.p[0]);
let N = A.zie().oorlog.nu;
is([N.tegen.naam, N.n, N.computer, N.ik, N.over, N.vijanden.map((v) => v.naam)], ["De Beren", 2, false, 1, 2, ["Udo", "Gerda"]], "de oorlog begint");
is([A.zie(2).oorlog.nu.ik, B.zie().oorlog.nu.tegen.naam], [null, "De Wolven"], "even veel strijders aan elke kant");
if (JSON.stringify(A.zie().oorlog).includes("waarden")) faal("clanoorlog: de vechtwaarden van een ander gaan naar buiten");
is([hier(D, A.p[0]).clan.oorlog.over, hier(D, A.p[2]).clan.oorlog], [2, null], "wie nog moet vechten, hoort het");

// ---- aanvallen
nee(() => O.valAan(A.p[2], 1), 409, "wie niet meedoet, valt aan"); nee(() => O.valAan(A.p[0], 9), 404, "een vijand die er niet is"); nee(() => O.valAan(Z.p[0], 1), 409, "aanvallen zonder oorlog");
let a = O.valAan(A.p[0], 2); is([a.vechter.naam, a.vechter.speler, A.zie().oorlog.nu.over], ["Gerda", true, 1], "een aanval kost meteen een beurt");
O.aanvalTerug(a.aanval); is(A.zie().oorlog.nu.over, 2, "een gevecht dat niet begon, kost niets");
a = O.valAan(A.p[0], 2); is([O.uitslag(a.aanval, KRAP), O.uitslag(a.aanval, WIN), A.zie().oorlog.nu.wij], [true, false, { sterren: 2, deel: 0.5 }], "een uitslag telt één keer");
O.valAan(A.p[0], 1); nee(() => O.valAan(A.p[0], 1), 409, "drie aanvallen");
is([A.zie().oorlog.nu.wij.sterren, A.zie().oorlog.nu.log.length], [2, 1], "een afgebroken aanval geeft niets");
O.uitslag(O.valAan(B.p[1], 1).aanval, BIJNA);
is([B.zie().oorlog.nu.wij.sterren, A.zie().oorlog.nu.ploeg[0].beste], [1, { sterren: 1, deel: 0.7, door: "Gerda" }], "de ander valt aan");
// een aanval vlak voor het einde telt nog mee, als hij op tijd klaar is
later(DUUR - 60_000); const laat = O.valAan(B.p[0], 2); later(120_000);
nee(() => O.valAan(B.p[1], 2), 409, "aanvallen als de tijd om is"); is(O.uitslag(laat.aanval, WIN), true, "een gevecht dat nog liep");
later(UITLOOP);

// ---- het einde: de kas, de buit en het verleden
const kasA = A.zie().kas, kasB = B.zie().kas;
is([kasA, kasB, A.zie().oorlog.nu, A.zie().oorlog.vorige[0].uitslag, B.zie().oorlog.vorige[0].uitslag], [KAS.verlies * 2, KAS.winst * 2, null, "verlies", "winst"], "het einde");
is([B.zie(0).oorlog.buit, B.zie(1).oorlog.buit, A.zie(0).oorlog.buit], [1, 1, 0], "buit voor wie won en aanviel");
const ids = O.buit(B.p[0]); nee(() => O.buit(B.p[0]), 409, "twee keer buit"); O.buitTerug(B.p[0], ids); is(O.buit(B.p[0]).length, 1, "na een mislukte poging"); nee(() => O.buit(A.p[0]), 409, "buit voor wie verloor");
is(sql.exec("SELECT COUNT(*) AS n FROM oorlogdeel WHERE vechter != ''").one().n, 0, "kopieën van strijders blijven staan");

// ---- geen tegenstander: een clan van het spel zelf
O.zoek(A.p[0]); later(ZOEKTIJD + 1); N = A.zie().oorlog.nu;
is([N.computer, N.n, N.zij.sterren, NEPCLANS.some((c) => c.naam === N.tegen.naam)], [true, 3, 0, true], "een nepclan");
if (N.vijanden.some((v) => v.speler || !v.stijl)) faal("clanoorlog: aan een speler van het spel zelf zie je niet dat hij dat is"); later(DUUR - 1000); if (!A.zie().oorlog.nu.log.length) faal("clanoorlog: een nepclan valt nooit aan");
later(UITLOOP); is([A.zie().oorlog.nu, A.zie().oorlog.vorige.length], [null, 2], "ook die oorlog eindigt");
is(A.zie().kas, kasA + (A.zie().oorlog.vorige[0].uitslag === "verlies" ? 0 : 0), "wie nooit aanvalt, krijgt niets in de kas");
// midden in een oorlog weg: de ander vecht door, en wie weg is niet
O.zoek(A.p[0]); O.zoek(B.p[0]); clans.weg(B.p[1]); nee(() => O.valAan(B.p[1], 1), 409, "aanvallen voor je oude clan"); clans.weg(B.p[0]);
O.uitslag(O.valAan(A.p[0], 1).aanval, WIN); later(DUUR + UITLOOP); is(A.zie().oorlog.vorige[0].uitslag, "winst", "de andere clan bestaat niet meer");

// ---- een aanval op de server = een aanval in het spel; de ghost is even sterk als de speler zelf
{
  const ik = strijder("Test", 12), boek = grootboekVan(ik), vechter = JSON.parse(JSON.stringify(vechterVan(strijder("Ander", 12), null, { n: 40, s: { gewoon: { zwaar: [30, 40], snel: [10, 40] } }, z: { hoofd: [40, 40] } })));
  const n = { modus: "oorlog", aanval: 1, vechter };
  try { begin(ik, boek, "woud", { modus: "oorlog", tegen: 1 }, 1); faal("clanoorlog: een aanval zonder tegenstander begint"); } catch (e) { if (!(e instanceof Ongeldig)) throw e; }
  for (let i = 0; i < 12; i++) {
    const { lopend, antwoord } = begin(ik, boek, "woud", n, 40 + i), g = maakGevecht(JSON.parse(JSON.stringify(antwoord.opzet))), r = toeval(i);
    if (JSON.stringify(antwoord.opzet.strijders[1].stukken.map((s) => s.id)) !== JSON.stringify(antwoord.opzet.strijders[0].stukken.map((s) => s.id)) || g.s.b.maxHp !== g.s.a.maxHp) faal("clanoorlog: de ghost is anders dan de speler");
    while (!g.klaar) doe(g, g.beurt === "a" ? kiesActie({ ...g, rndAi: r }, "a") : kiesActie(g, "b"));
    const eigen = metGrootboek(ik, boek), uit = uitkomstVan(g), kaal = { modus: "oorlog", tegen: 1 };      // het spel kent alleen het nummer
    geefXp(eigen, xpUit(eigen, "woud", kaal, uit)); const b = soortVan("woud", kaal).verwerk(eigen, uit), s = beoordeel(lopend, boek, g.log);
    is([s.boek.goud, s.boek.ervaring, s.boek.winst], [eigen.goud, eigen.ervaring, ik.winst], "server en spel rekenen anders"); is(b.goud, sterrenVan(uit) * GOUD_PER_STER, "het goud per ster");
    if (!s.stijl.n) faal("clanoorlog: de server leert niets van een aanval");
  }
}
