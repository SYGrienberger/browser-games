// Eten, dranken en runenstenen (spel/proviand.js, spel/strijd/buidel.js): de winkel, eten, wat je in een gevecht gebruikt en weer
// kwijt bent, en wat je vindt. Wat een dure drank bij een baas scheelt: dranken.js.
import { ETEN, GANGEN, etenIn } from "../../src/data/eten.js";
import { BUIDEL, drankenIn, stenenIn } from "../../src/data/buidel.js";
import { REGELS, bouwOpzet, uitkomstVan } from "../../src/data/gevechten.js";
import { VAARDIGHEDEN } from "../../src/spel/vaardigheden.js";
import { handel } from "../../src/spel/handelingen.js";
import { Nee } from "../../src/spel/nee.js";
import { maakGevecht, doe, opties } from "../../src/spel/strijd.js";
import { levenNu } from "../../src/spel/reizen.js";
import { naGevecht } from "../../src/spel/tocht.js";
import { MAX_ETEN, MAX_BUIDEL, VONDST, prijsEten, prijsDrank, prijsBuidel, rijksteMaat, vindIets, inBuidel } from "../../src/spel/proviand.js";
import { ICON } from "../../src/ui/pixel.js";
import { faal, opWeg } from "./hulp.js";
import { aangekomen, halverwege } from "./hulp/ver.js";

const nee = (f, wat) => { try { f(); faal(`proviand: ${wat}`); } catch (e) { if (!(e instanceof Nee)) throw e; } };
const gelijk = (a, b, wat) => { if (JSON.stringify(a) !== JSON.stringify(b)) faal(`proviand: ${wat}: ${JSON.stringify(a)} in plaats van ${JSON.stringify(b)}`); };

// ---- elk gebied heeft zijn eigen kaart, en overal iets om je mee te redden
for (const G of Object.values(REGELS)) {
  gelijk(etenIn(G.id).map((id) => ETEN[id].gang), Object.keys(GANGEN), `de kaart van ${G.id}`);
  if (drankenIn(G.nr).length < 5 || !stenenIn(G.nr).length) faal(`proviand: in ${G.id} is te weinig te koop`);
}
if (new Set(Object.values(ETEN).map((E) => E.naam)).size !== Object.keys(ETEN).length) faal("proviand: twee gerechten heten hetzelfde");
for (const [id, X] of [...Object.entries(ETEN), ...Object.entries(BUIDEL)]) if (!ICON[X.icoon] || !X.tekst || !X.naam) faal(`proviand ${id}: geen icoon, naam of tekst`);
for (const X of Object.values(BUIDEL)) if (X.steen && !VAARDIGHEDEN[X.steen]) faal(`proviand: de spreuk ${X.steen} bestaat niet`);

// ---- kopen en eten
{
  const s = halverwege(5); s.goud = 1e6; const geld = s.goud, eigen = "dorp-maal", max = levenNu(s).max;
  handel(s, "koopeten", { id: eigen }); gelijk(geld - s.goud, prijsEten(eigen), "de prijs van eten");
  nee(() => handel(s, "koopeten", { id: "kust-maal" }), "je koopt eten van een ander gebied");
  nee(() => handel(s, "koopeten", { id: "constructor" }), "je koopt iets wat niet bestaat");
  nee(() => handel(s, "eet", { id: "dorp-hap" }), "je eet iets wat je niet hebt");
  while (Object.values(s.tocht.knapzak).reduce((a, b) => a + b, 0) < MAX_ETEN) handel(s, "koopeten", { id: eigen });
  nee(() => handel(s, "koopeten", { id: eigen }), "er past te veel in je knapzak");
  s.tocht.plek = "ergens"; s.tocht.wond = Math.round(max * 0.6);
  nee(() => handel(s, "koopeten", { id: eigen }), "je koopt eten buiten het kamp");
  handel(s, "eet", { id: eigen });
  gelijk([s.tocht.wond, s.tocht.maag, s.tocht.knapzak[eigen]], [Math.round(max * 0.6) - Math.round(max * GANGEN.maal.deel), GANGEN.maal.vol, MAX_ETEN - 1], "eten onderweg");
  handel(s, "eet", { id: eigen }); gelijk(s.tocht.wond, 0, "genoeg gegeten"); nee(() => handel(s, "eet", { id: eigen }), "je eet terwijl je vol zit");
  // de volle maag: extra leven in één gevecht, dat je daarna niet als wond meeneemt
  const ik = bouwOpzet(s, "dorp", "vrij", 1).opzet.strijders[0], extra = Math.round(max * GANGEN.maal.vol);
  gelijk([ik.hp, ik.maxHp, ik.extra], [max + extra, max + extra, extra], "een volle maag");
  const g = maakGevecht(bouwOpzet(s, "dorp", "vrij", 1).opzet); g.klaar = "a"; const uit = uitkomstVan(g);
  gelijk([uit.hp, uit.maxHp], [max, max], "geleend leven telt na het gevecht niet mee");
  naGevecht(s, "dorp", "vrij", uit); gelijk([s.tocht.wond, s.tocht.maag], [0, 0], "na het gevecht is je maag weer leeg");
}
{
  const s = halverwege(5); s.goud = 1e6;
  nee(() => handel(s, "koopbuidel", { id: "heel3" }), "de sterkste dranken zijn overal te koop"); nee(() => handel(s, "koopbuidel", { id: "steen-ravenzwerm" }), "elke steen is overal te koop");
  for (let i = 0; i < MAX_BUIDEL; i++) handel(s, "koopbuidel", { id: "kracht2" });
  nee(() => handel(s, "koopbuidel", { id: "kracht2" }), "er past te veel in je buidel");
  s.tocht.gebied = "woud"; if (prijsDrank(s) !== 4 * rijksteMaat(s) || rijksteMaat(s) !== REGELS.dorp.prijzen.maat) faal("proviand: terug in het woud zijn dranken goedkoper");
}

// ---- in een gevecht: elke drank en elke steen doet iets, is daarna op, en je moet even wachten
for (const [id, X] of Object.entries(BUIDEL)) {
  const s = opWeg(halverwege(6), "kust", "vrij"); s.tocht.buidel = { [id]: 1 };
  const g = maakGevecht(bouwOpzet(s, "kust", "vrij", 9).opzet), ik = g.s.a; while (g.beurt !== "a") doe(g, "rust");
  ik.hp = Math.round(ik.maxHp / 2); ik.sta = 30; if (X.steen) g.s.b.x = ik.x + 1;
  const type = `buidel:${id}`, o = opties(g, "a")[type]; if (!o?.mag) { faal(`proviand: ${id} kun je niet gebruiken (${o?.waarom})`); continue; }
  const ev = doe(g, type); if (!ev.some((e) => e.type === (X.steen ? "steen" : "drink"))) faal(`proviand: ${id} doet niets`);
  if (ik.buidel[id] || !(ik.afkoel?.drink > 0)) faal(`proviand: ${id} is niet op, of je hoeft niet te wachten`);
  g.klaar ||= "a"; const uit = uitkomstVan(g); naGevecht(s, "kust", "vrij", uit); if (inBuidel(s)) faal(`proviand: ${id} zit na het gevecht nog in je buidel`);
}
{
  const s = opWeg(halverwege(6), "kust", "vrij"); s.tocht.buidel = { heel2: 1 };
  if (bouwOpzet(s, "kust", { modus: "stropop" }, 1).opzet.strijders[0].buidel) faal("proviand: bij de stropop kun je dure dranken opmaken");
}

// wat je niet hebt, kun je niet gebruiken (ook niet als je de zet zelf naar de server stuurt)
{
  const s = opWeg(halverwege(6), "kust", "vrij"); s.tocht.buidel = { regen2: 1 }; const g = maakGevecht(bouwOpzet(s, "kust", "vrij", 3).opzet), ik = g.s.a; while (g.beurt !== "a") doe(g, "rust");
  for (const type of ["buidel:kracht3", "buidel:constructor", "buidel:"]) { const ev = doe(g, type); if (ik.brouw || ev.some((e) => e.type === "drink")) faal(`proviand: ${type} werkt zonder dat je hem hebt`); while (g.beurt !== "a" && !g.klaar) doe(g, "rust"); }
}

// ---- wat je vindt
{
  let n = 0; const N = 3000, soorten = new Set();
  for (let i = 0; i < N; i++) { const s = halverwege(4); s.winst = i; const v = vindIets(s, "venen"); if (v) { n++; soorten.add(v.id); if (inBuidel(s) !== 1) faal("proviand: wat je vindt, heb je niet"); } }
  if (Math.abs(n / N - VONDST.kans) > 0.02) faal(`proviand: je vindt iets na ${n} van de ${N} gevechten`);
  if (soorten.size < 8) faal("proviand: je vindt steeds hetzelfde");
  const vol = halverwege(4); vol.tocht.buidel = { heel2: MAX_BUIDEL }; for (let i = 0; i < 200; i++) { vol.winst = i; const v = vindIets(vol, "venen"); if (v && !v.vol) faal("proviand: je buidel stroomt over"); }
}

{
  const s = aangekomen(10), f = REGELS.vetera.tegen(s, 0).beloning;
  console.log(`  prijzen in Vetera (een gevecht levert ${f} op): eten ${etenIn("vetera").map(prijsEten).join(", ")}; geneesdrank ${prijsDrank(s)}; trap II ${prijsBuidel(s, "kracht2")}, III ${prijsBuidel(s, "kracht3")}; steen ${prijsBuidel(s, "steen-vuurbal")}`);
}
