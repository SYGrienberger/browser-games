// Hoe een computerstrijder kiest. kiesActie geeft een actie ({ type, doel }) voor strijder id.
// Hij gebruikt alleen g.rndAi (niet de worpen van het gevecht), zodat de server en andere spelers
// precies dezelfde keuzes zien als ze het gevecht naspelen (naspel.js).
//
// Elke strijder heeft een brein (strijder.brein, een id uit BREINEN): gewichten bovenop het
// standaardgedrag. Een baas kan in een nieuwe fase van brein wisselen (zie fases in regels.js).
// Vaardigheden doen vanzelf mee: hoe graag zegt de vaardigheid zelf (ai in vaardigheden.js).
//
// Voornemens: na zijn beurt kiest hij al wat hij de volgende keer doet (strijder.plan, via zetPlanner
// in strijd.js), zodat jij het ziet aankomen (voornemenTekst) en erop kunt reageren. Kan het dan niet
// meer (je liep weg, hij is te moe), dan kiest hij opnieuw. Een baas (met fases) doet soms alsof:
// plan.toon is dan iets anders dan wat hij echt doet. Een truc (vaardigheden/trucs.js) kondigt hij altijd eerlijk aan.
import { AANVALLEN, ZONES, heel } from "./regels.js";
import { VAARDIGHEDEN } from "./vaardigheden.js";
import { TRUCS } from "./vaardigheden/trucs.js";
import { kiesStijl } from "./speelstijl.js";
import { opties, afstand, doelVan, vijanden, dichtste, gunst, zetPlanner, samenspel } from "./strijd.js";
import { terreinZet, terreinZin } from "./strijd/terrein.js";

// Gewichten per actie (× het standaardgewicht; 0 = nooit). vaardigheid: × alle vaardigheden.
//   doelwit: "zwakste" (binnen bereik de zwakste, standaard) of "sterkste" (een beest op de grootste)
export const BREINEN = {
  standaard: {},
  woest: { zwaar: 2, normaal: 1.2, verdedig: 0.3, rust: 0.5, vaardigheid: 1.5, uitdagen: 0.3 },
  voorzichtig: { verdedig: 2.5, snel: 1.5, zwaar: 0.5, schop: 1.5 },
  showman: { uitdagen: 3, zwaar: 1.3 },
  pop: {},                                              // de stropop: doet niks (kiesVers)
  beest: { uitdagen: 0, schop: 0, verdedig: 0.4, vaardigheid: 2, doelwit: "sterkste" },
};
// staat de ander open (hij miste), dan liever hard erop en niet afwachten
const OPEN_ERBIJ = { zwaar: 1.8, normaal: 1.2, verdedig: 0.5, uitdagen: 0.5 };
// wat de ander aankondigt (zijn plan.toon): daar speelt hij op in
const TEGEN_PLAN = {
  zwaar: { verdedig: 2.5, zwaar: 0.6 },                    // een zware klap komt: schild omhoog
  verdedig: { schop: 3, zwaar: 0.5, normaal: 0.7 },        // hij zet zich schrap: trap hem omver
  rust: { zwaar: 2.2, verdedig: 0.3 },                     // hij gaat rusten: sla hard
};
// Hoe graag hij verdedigt, hangt af van zijn schild: ((1 − blok) / ijk)^macht. Zonder schild (blok 0,75)
// ×0,4, rond schild ×1,9, parma ×2,4, scutum ×3,2. blok = het deel van de klap dat doorkomt.
export const SCHILD_AI = { ijk: 0.4, macht: 2 };
export const schildMaal = (ik) => ((1 - (ik.blok ?? 0.75)) / SCHILD_AI.ijk) ** SCHILD_AI.macht;
// Hoe graag hij schiet: de kans als de ander buiten bereik van zijn wapen staat (anders loopt hij door), en het
// gewicht tussen zijn klappen als hij wel binnen bereik is, een vak ertussen (bereik) of er pal naast (dicht).
export const SCHIETLUST = { ver: 0.85, bereik: 2, dicht: 0.3 };
const brein = (ik) => BREINEN[ik.brein] ?? BREINEN.standaard;
// Hoe vaak de computer het antwoord op een aangekondigde truc weet (als hij jou speelt, of naast je vecht), en hoe
// zwaar hij een voorspelbare aanval laat liggen.
const DOORZIET = 0.6, HERHAAL = 2.5;
const ULTIEM = 5;                                          // is hij bezield, dan wacht hij niet lang met zijn move
const LES = 4;                                             // de move die hij je leert (strijder.les), tot hij hem heeft laten zien
const gewicht = (B, a, n) => n * (B[a] ?? (VAARDIGHEDEN[a] ? B.vaardigheid ?? 1 : 1));

// Op wie gaat hij af? Binnen bereik de zwakste (of sterkste); anders de dichtstbijzijnde.
export function kiesDoel(g, ik) {
  const binnen = vijanden(g, ik).filter((v) => afstand(ik, v) <= ik.W.bereik).sort((p, q) => p.hp - q.hp);
  if (brein(ik).doelwit === "sterkste") binnen.reverse();
  // in een ploeg: liefst wie een bondgenoot net raakte (samenspel)
  return (ik.ploeg && binnen.find((v) => samenspel(g, ik, v))) || binnen[0] || dichtste(g, ik);
}

// Waar mikt hij op? Ligt een stuk pantser eraf, dan vaak daar (het hoofd het liefst). Anders om wat
// een plek doet (ZONES), in een tweegevecht: de benen van wie verder reikt, de armen van wie hard slaat. Verder meestal
// de romp (makkelijk te raken), soms zomaar ergens (null: waar de klap valt).
export function kiesZone(g, ik, hij, R = g.rndAi) {
  const bloot = Object.keys(ZONES).filter((z) => !hij.stukken.some((p) => !p.vast && heel(p) && p.dekt[z] >= 0.5));
  if (bloot.includes("hoofd") && R() < 0.55) return "hoofd";
  if (bloot.length && R() < 0.5) return bloot[Math.floor(R() * bloot.length)];
  // alleen in een tweegevecht (met meer om je heen loont het niet) en niet tegen een groot monster
  const loont = (hij.grootte ?? 1) === 1 && vijanden(g, ik).length === 1;
  if (loont && hij.mank == null && hij.W.bereik > ik.W.bereik && R() < 0.4) return "benen";
  if (loont && hij.zwak == null && hij.W.schade[1] >= 13 && R() < 0.3) return "armen";
  return R() < 0.6 ? "romp" : null;
}

// De actie voor deze beurt: wat hij vorige keer al aankondigde, als dat nog kan; anders opnieuw kiezen.
export function kiesActie(g, id, R = g.rndAi) {
  if (g.terrein && !g.s[id].stijl) { const z = terreinZet(g, g.s[id], opties(g, id), R); if (z) return { type: z }; }   // het veld gaat voor zijn plan
  const p = g.s[id].plan, hij = p && g.s[p.doel];
  if (p && p.type !== "help" && p.type !== "dek" && (!p.doel || (hij && hij.hp > 0)) && opties(g, id, p.doel, p.zone)[p.type]?.mag) return { type: p.type, ...(p.doel ? { doel: p.doel } : {}), ...(p.zone ? { zone: p.zone } : {}) };
  return kiesVers(g, id, R);
}
// Het voornemen voor de volgende beurt (strijd.js roept dit aan na zijn beurt).
const SCHIJN = ["zwaar", "verdedig", "rust"];
function maakPlan(g, id) {
  const R = g.rndAi, ik = g.s[id];
  if (ik.laadt) { const hij = kiesDoel(g, ik); return { type: ik.truc, toon: ik.truc, vol: true, ...(hij ? { doel: hij.id } : {}) }; }   // opgeladen: nu moet het eruit
  const a = kiesVers(g, id, R);
  const p = { type: a.type, toon: a.type, ...(a.doel ? { doel: a.doel } : {}), ...(a.zone ? { zone: a.zone } : {}) };
  if (a.type === ik.truc) { const d = doelVan(g, ik, a.doel); p.ver = d ? afstand(ik, d) : 0; return p; }   // van hoe ver hij hem aankondigde
  if (ik.fases?.length && R() < 0.25) { const n = SCHIJN.filter((t) => t !== a.type); p.toon = n[Math.floor(R() * n.length)]; }
  return p;
}
zetPlanner(maakPlan);
// Hoe je het ziet aankomen (boven zijn hoofd).
const VOORNEMEN = {
  zwaar: "haalt uit voor een zware klap…", normaal: "maakt zich klaar om toe te slaan", snel: "loert op een snelle uitval",
  schop: "wil je wegtrappen", verdedig: "zet zijn schild schrap", rust: "hijgt en wil op adem komen", uitdagen: "kijkt naar het publiek",
  schiet: "legt op je aan…", vooruit: "komt op je af", renvooruit: "neemt een aanloop", terug: "zoekt ruimte", renterug: "wil weg",
};
// opWie: de naam van zijn doelwit, als dat iemand anders is dan jij.
export function voornemenTekst(p, wie = "", opWie = null) {
  if (!p) return null;
  const V = VAARDIGHEDEN[p.toon], T = TRUCS[p.toon];
  const t = T ? (p.vol && T.vol) || T.ziet : V ? `bereidt ${V.naam.toLowerCase()} voor` : VOORNEMEN[p.toon] ?? null;
  return t && `${wie ? `${wie} ` : ""}${t}${opWie ? ` (op ${opWie})` : p.zone && (AANVALLEN[p.toon] || p.toon === "schiet") ? ` (op je ${ZONES[p.zone].naam.toLowerCase()})` : ""}`;
}

function kiesVers(g, id, R) {
  const ik = g.s[id], hij = kiesDoel(g, ik), B = brein(ik);
  if (!hij) return { type: "verdedig" };
  if (ik.brein === "pop") return { type: "niks" };
  // de ghost van een speler: meestal wat die hier zou doen; hoe minder we van hem weten, hoe vaker de AI kiest
  const ghost = ik.stijl && kiesStijl(g, ik, hij, R);
  if (ghost) return { ...ghost, doel: hij.id };
  const o = opties(g, id, hij.id), Z = kiesZone(g, ik, hij, R);
  const doe = (type) => ({ type, doel: hij.id, ...(Z && (AANVALLEN[type] || type === "schiet" || VAARDIGHEDEN[type]) ? { zone: Z } : {}) });
  if (o.drink?.mag && ik.hp < ik.maxHp * 0.4) return { type: "drink" };    // (alleen als de computer jou speelt: de tests)
  if (o.hulp?.mag && ik.hp < ik.maxHp * (ik.hulp.id === "ebbo" ? 0.95 : 0.6)) return { type: "hulp", doel: hij.id };
  // zijn truc zien aankomen, en er iets op weten
  const truc = TRUCS[hij.plan?.toon];
  if (truc?.antwoord && R() < DOORZIET) { const a = truc.antwoord.find((t) => o[t]?.mag); if (a) return doe(a); }
  if (hij.verdedigt && o.schop.mag && TRUCS[hij.truc]?.soort === "riposte" && R() < DOORZIET) return doe("schop");
  // in een ploeg: wie neerligt overeind helpen, of voor een zwaargewonde gaan staan
  if (o.help?.mag && R() < 0.75) return { type: "help", doel: o.help.doel };
  if (o.dek?.mag && ik.hp > ik.maxHp * 0.5) { const v = g.s[o.dek.doel]; if (v.hp < v.maxHp * 0.4 && R() < 0.35) return { type: "dek", doel: v.id }; }
  // vaardigheden die nu kunnen, met hun eigen gewicht (een vaardigheid zonder doelwit of met een
  // groter bereik kan ook al van verder weg)
  const vaard = Object.entries(o).filter(([, x]) => x.vaardigheid && x.mag)
    .map(([v]) => [v, gewicht(B, v, VAARDIGHEDEN[v].ai?.({ g, ik, hij, afstand: (x) => afstand(ik, x), vijanden: (b = Infinity) => vijanden(g, ik).filter((x) => afstand(ik, x) <= b) }) ?? 2.5) * (VAARDIGHEDEN[v].set ? ULTIEM : 1) * (v === ik.les && !g.log.some((a) => a.wie === id && a.type === v) ? LES : 1)])
    .filter(([, n]) => n > 0);
  const kies = (lijst) => {
    lijst = lijst.filter(([a, n]) => n > 0 && o[a]?.mag);
    let t = R() * lijst.reduce((s, [, n]) => s + n, 0);
    for (const [a, n] of lijst) if ((t -= n) <= 0) return doe(a);
    return null;
  };
  const zin = terreinZin(g, ik, hij);
  if (afstand(ik, hij) > ik.W.bereik) {
    if (vaard.length && R() < 0.5) return kies(vaard);
    if (ik.sta < 12) return doe(o.rust.mag ? "rust" : "verdedig");
    if (o.schiet?.mag && R() < SCHIETLUST.ver * (B.schiet ?? 1) * (zin.schiet ?? 1)) return doe("schiet");
    if (gunst(g, ik) < -0.4 && o.uitdagen.mag && (B.uitdagen ?? 1) > 0 && R() < 0.35) return doe("uitdagen");
    if (o.renvooruit.mag && ik.sta > 30 && R() < 0.6) return doe("renvooruit");
    return doe(o.vooruit.mag ? "vooruit" : "rust");
  }
  if (ik.sta < 10) return doe(R() < 0.5 ? "verdedig" : "rust");
  // met een lang wapen: de ander eerst wegtrappen
  if (o.schop.mag && ik.W.bereik > 1 && (B.schop ?? 1) > 0 && R() < 0.4) return doe("schop");
  const basis = [
    ["schop", hij.verdedigt ? 2 : 0.6],
    ...Object.keys(AANVALLEN).map((a) => [a, { snel: 3, normaal: 4, zwaar: hij.hp < hij.maxHp * 0.35 ? 4 : 2 }[a] ?? 2]),
    ["schiet", o.schiet?.dicht ? SCHIETLUST.dicht : SCHIETLUST.bereik],
    ["verdedig", ik.hp < ik.maxHp * 0.35 ? 2.5 : 1], ["uitdagen", gunst(g, ik) > 0.7 ? 0.2 : 0.7],
  ].map(([a, n]) => [a, gewicht(B, a, n) * (TRUCS[ik.truc]?.brein?.[a] ?? 1) * Math.max(0.1, 1 - HERHAAL * (o[a]?.straf ?? 0)) * (zin[a] ?? 1) * (hij.open ? OPEN_ERBIJ[a] ?? 1 : 1) * (TEGEN_PLAN[hij.plan?.toon]?.[a] ?? 1) * (a === "verdedig" ? schildMaal(ik) : 1)]);
  return kies([...basis, ...vaard]) ?? doe("verdedig");
}
