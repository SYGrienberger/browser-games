// De vete (spel/vete.js), prestaties en titels (spel/prestaties.js), en nieuw spel+ (data/ronde.js, spel/opnieuw.js).
import { handel, Nee } from "../../src/spel/handelingen.js";
import { telGevecht } from "../../src/spel/tellers.js";
import { naGevecht } from "../../src/spel/tocht.js";
import { soortVan, REGELS, bouwOpzet, uitkomstVan } from "../../src/data/gevechten.js";
import { overvaller, HINDERLAAG } from "../../src/data/hinderlaag.js";
import { vrijTegen } from "../../src/data/vrijspel.js";
import { maakGevecht, doe } from "../../src/spel/strijd.js";
import { kiesActie } from "../../src/spel/ai.js";
import { geefXp } from "../../src/spel/level.js";
import { xpUit } from "../../src/data/ervaring.js";
import { winkans } from "../../src/spel/inschatting.js";
import { plaatsenOpen } from "../../src/data/plaatsen.js";
import { toeval } from "../../src/spel/toeval.js";
import { RUST } from "../../src/spel/vete.js";
import { PRESTATIES, TELLERS } from "../../src/data/prestaties.js";
import { opTeHalen, titelVan, loonVan } from "../../src/spel/prestaties.js";
import { vergeetVerhaal } from "../../src/spel/opnieuw.js";
import { RAIDS } from "../../src/data/raids.js";
import { ICON } from "../../src/ui/pixel.js";
import { begin, beoordeel, grootboekVan } from "../../worker/scheidsrechter.js";
import { kaartVan } from "../../worker/kaart.js";
import { faal, opWeg } from "./hulp.js";
import { halverwege as speler } from "./hulp/ver.js";

const moet = (x, t) => { if (!x) faal(`ronde: ${t}`); };
const nee = (f, t) => { try { f(); faal(`ronde: ${t}`); } catch (e) { if (!(e instanceof Nee)) throw e; } };
const HINDER = { modus: "hinderlaag" };
// een gevecht dat al beslist is, in de volgorde van het spel
function klaar(s, gebied, n, gewonnen, meer = {}) {
  const uit = { klaar: true, gewonnen, hp: gewonnen ? 50 : 0, maxHp: 100, ronde: 9, deel: gewonnen ? 1 : 0.3, publiek: 0, deed: {}, zag: [], ...meer };
  geefXp(s, xpUit(s, gebied, n, uit)); telGevecht(s, gebied, n, uit, 1e12); naGevecht(s, gebied, n, uit, 1e12);
  return { uit, r: soortVan(gebied, n).verwerk(s, uit) };
}

{ // ---- de vete
  const s = opWeg(speler(5), "dorp", "vrij"), wie = vrijTegen(s, REGELS.dorp);
  klaar(s, "dorp", "vrij", false);
  moet(s.vete?.naam === wie.naam && s.vete.keer === 1, "wie je neerslaat, wordt geen vete");
  const zelfde = JSON.stringify(s.vete); s.tocht.nr++; klaar(s, "dorp", "vrij", false);
  moet(JSON.stringify(s.vete) === zelfde, "er kan maar één vete tegelijk zijn");
  let reizen = 0, vroeg = 0;
  while (!s.tocht.val?.vete && reizen < 200) { if (s.tocht.val) { s.tocht.val = null; vroeg++; } reizen++; handel(s, "reis", { naar: s.tocht.plek === "kamp" ? plaatsenOpen(s, "dorp").find((x) => x !== "kamp") : "kamp" }); }
  moet(s.tocht.val?.vete && s.tocht.nr - s.vete.nr >= RUST, `hij komt niet (of te vroeg) terug: ${reizen} reizen`);
  const V = overvaller(s), gewoon = overvaller({ ...s, vete: null });
  moet(V.naam === wie.naam && V.ch.huid === wie.ch.huid && V.uitrusting.wapen.id === wie.uitrusting.wapen.id, "hij ziet er anders uit dan toen");
  moet(V.stats.hp > gewoon.stats.hp && V.beloning === gewoon.beloning * HINDERLAAG.vete.loon, "hij is niet sterker, of levert niet meer op");
  const val = { ...s.tocht.val };
  klaar(s, "dorp", HINDER, false);
  moet(s.vete.keer === 2, "van hem verliezen telt niet");
  s.tocht.val = val; const goud = s.goud, { r } = klaar(s, "dorp", HINDER, true);
  moet(s.vete === null && r.vete === wie.naam && r.kist && s.goud - goud >= V.beloning && !s.tocht.val, "na je winst is de vete niet voorbij");
  moet(s.prestaties.tel.vete === 1, "een gewonnen vete telt niet als prestatie");
  // hoe zwaar hij is, per keer dat hij won
  const kans = [1, 2, 3].map((keer) => { const t = opWeg(speler(5), "dorp", HINDER); Object.assign(t, { vete: { gebied: "dorp", p: 2, naam: "X", keer, nr: 0 } }); t.tocht.val = { gebied: "dorp", doel: "kamp", nr: 9, vete: true }; return Math.round(100 * winkans(t, "dorp", HINDER, 200)); });
  moet(kans[0] <= 97 && kans[2] >= 40, `de vete is te makkelijk of te zwaar: ${kans}`);
  console.log(`  vete: ${reizen} reizen tot hij je vindt; je wint ${kans.join("%, ")}%`);
}

{ // ---- prestaties
  const s = speler(5); s.winst = 30;
  for (const [id, P] of Object.entries(PRESTATIES)) moet(ICON[P.icoon] && P.titel && P.doel > 0 && Number.isFinite(P.stand(s)), `prestatie ${id} klopt niet`);
  moet(new Set(Object.values(PRESTATIES).map((P) => P.titel)).size === Object.keys(PRESTATIES).length, "twee prestaties geven dezelfde titel");
  nee(() => handel(s, "prestatie", { id: "legende" }), "je haalt een prestatie op die je niet hebt");
  nee(() => handel(s, "prestatie", { id: "constructor" }), "een prestatie die niet bestaat");
  nee(() => handel(s, "titel", { id: "vechter" }), "je draagt een titel die je niet hebt");
  const goud = s.goud, n = opTeHalen(s);
  handel(s, "prestatie", { id: "vechter" }); handel(s, "titel", { id: "vechter" });
  moet(s.goud === goud + loonVan(s) && opTeHalen(s) === n - 1 && titelVan(s) === "de Vechter", "de beloning of de titel klopt niet");
  nee(() => handel(s, "prestatie", { id: "vechter" }), "je haalt een prestatie twee keer op");
  moet(kaartVan(s, grootboekVan(s)).info.titel === "vechter", "anderen zien je titel niet");
  moet(kaartVan({ ...s, prestaties: { titel: "legende" } }, { ...grootboekVan(s), prestaties: { gehad: [], titel: null, tel: {} } }).info.titel === null, "een titel uit de save telt op de ranglijst");
  opWeg(s, "dorp", "vrij"); klaar(s, "dorp", "vrij", true, { hp: 100, ronde: 3 }); klaar(s, "dorp", "vrij", true, { hp: 4 }); klaar(s, "dorp", "vrij", false);
  moet(Object.keys(TELLERS).filter((k) => k !== "vete").every((k) => s.prestaties.tel[k] === 1), `de tellers kloppen niet: ${JSON.stringify(s.prestaties.tel)}`);
}

{ // ---- nieuw spel+
  const s = speler(10); s.voortgang.vetera = 4; s.tocht.plek = "kamp";
  nee(() => handel(s, "opnieuw"), "je begint opnieuw voor het verhaal uit is");
  s.voortgang.vetera = REGELS.vetera.verhaal.length;
  Object.assign(s.vlaggen, { "missie:draak": 1, "makker:titus:0": 1, "raid:draak": 1 }); s.keuzes = { ansgar: "laten" }; s.band.aandenken = ["titus"]; s.band.mee = "romein"; s.gezien = { dorp: true, "dorp:1": true, "les:pad": true };
  const voor = structuredClone(s);
  handel(s, "opnieuw"); vergeetVerhaal(s);
  for (const k of ["ervaring", "punten", "goud", "inventaris", "aan", "winst"]) moet(JSON.stringify(s[k]) === JSON.stringify(voor[k]), `je raakt je ${k} kwijt`);
  moet(s.moves.geleerd.length === voor.moves.geleerd.length && s.band.aandenken[0] === "titus" && s.band.mee === null, "je moves of aandenkens zijn weg, of je makker loopt nog mee");
  moet(s.ronde === 1 && s.voortgang.woud === 1 && s.voortgang.vetera === 0 && s.tocht.gebied === "woud" && !Object.keys(s.keuzes).length, "het verhaal begint niet opnieuw");
  moet(Object.keys(s.vlaggen).join() === "raid:draak" && Object.keys(s.gezien).join() === "les:pad", "de missies of wat je zag, zijn niet vergeten");
  moet(Object.values(RAIDS).every((R) => R.open(s)), "in ronde 2 gaan er raids dicht");
  moet( kaartVan(s, grootboekVan(s)).klaar === true, "in ronde 2 raak je de raids of de ranglijst kwijt");
  nee(() => handel(s, "opnieuw"), "je begint twee keer achter elkaar opnieuw");

  // hoe zwaar de nieuwe ronde is, en of de server hetzelfde rekent
  const regels = [];
  for (const G of Object.values(REGELS)) {
    const t = structuredClone(s); for (const H of Object.values(REGELS)) if (H.nr <= G.nr) t.voortgang[H.id] = H.verhaal.length;
    const kans = (n) => { opWeg(t, G.id, n); t.tocht.wond = 0; return Math.round(100 * winkans(t, G.id, n, 60)); };
    const K = G.verhaal.map((_, n) => (n >= (G.begin ?? 0) ? kans(n) : null)).filter((k) => k !== null), v = kans("vrij");
    regels.push(`${G.id} ${K.join("/")} · ${v}`);
    if (Math.max(...K) < 50 || Math.min(...K) < 8 || K.reduce((a, b) => a + b, 0) / K.length > 95) faal(`ronde 2, ${G.id}: ${K} (vrij ${v})`);
  }
  console.log(`  ronde 2 (winkans per gevecht, vrij): ${regels.join(", ")}`);
  for (const n of [1, "vrij", 3]) {
    const t = structuredClone(s); if (n !== 1) t.voortgang.woud = 3; opWeg(t, "woud", n);
    const boek = grootboekVan(t), { lopend, antwoord } = begin(t, boek, "woud", n, 77), g = maakGevecht(antwoord.opzet);
    moet(JSON.stringify(antwoord.opzet) === JSON.stringify(bouwOpzet(t, "woud", n, 77).opzet), "de server zet het gevecht anders op");
    const eigen = toeval(5); while (!g.klaar) doe(g, kiesActie(g.beurt === "a" ? { ...g, rndAi: eigen } : g, g.beurt));
    const uit = uitkomstVan(g); geefXp(t, xpUit(t, "woud", n, uit)); telGevecht(t, "woud", n, uit, 1e12); naGevecht(t, "woud", n, uit, 1e12); soortVan("woud", n).verwerk(t, uit);
    const r = beoordeel(lopend, boek, g.log, { nu: 1e12 }), norm = (b) => JSON.stringify({ ...b, soul: null });
    moet(norm(r.boek) === norm(grootboekVan(t)), `de server rekent in ronde 2 anders (${n})`);
    if (uit.gewonnen) moet(uit.extra?.goud > 0 && !!uit.extra.kist === (n === 3), `wat ronde 2 extra geeft klopt niet (${n}): ${JSON.stringify(uit.extra)}`);
  }
}
