// De gevechtsmotor: beurten, acties en wat daaruit volgt. Puur en voorspelbaar: geen graphics,
// geen Math.random. Hetzelfde begin (opzet + seed) met dezelfde acties geeft precies hetzelfde
// gevecht; daarom kan naspel.js een gevecht nadoen (server, raids, tests).
//
// Een gevecht heeft twee teams ("a" links, "b" rechts) met elk één of meer strijders (maakStrijder in
// regels.js) op een baan van vakken. Om de beurt doet één strijder één actie: de teams wisselen elkaar
// af en binnen een team is steeds de volgende aan de beurt; wie knock-out is, slaat over. Een ronde is
// om als iedereen één keer is geweest. Het team dat als laatste nog iemand overeind heeft, wint.
//
// Een actie is { type, doel? }: type uit opties() (vooruit, snel, schop …), doel het id van een
// vijand (standaard de dichtstbijzijnde). Een tekst ("snel") mag ook. doe() geeft een lijst
// gebeurtenissen terug voor animaties en tekst, elk met wie (id) en waar nodig doel:
//   herstel { wie, hp, sta }   lopen { van, naar, ren }   schop { raak, schade, van, naar, muur }   aanval { soort, raak, graad, schade,
//   zone, stuk, crit, geblokt, deuk, geholpen? } (geholpen: je makker hield zijn schild ervoor; graad: mis, schampt, raak of voltreffer; raak is waar bij alles behalve mis)   pantserweg { plek, id, naam }   verdoofd   suf   verdedig
//   uitdagen { erbij }   rust { erbij }   publiek { publiek, delta, tekst }   ko { door, winnaar? }
//   vaardigheid { id, naam } (daarna de klappen die hij geeft)   fase { naam, tekst } (een baas verandert)
//   moe { schade } (uithouding kwijt)   tegenaanval { wie, doel } (daarna de klap die hij geeft)
//   drink { hp, sta?, wat? } (een drankje; wat: uit je buidel, strijd/buidel.js)   steen { id } (een runensteen breekt; daarna de spreuk)   offer { schade } (eigen leven gegeven voor een move)
//   vergiftigd { soort } en gif { soort, schade } (gif of brand: elke beurt leven kwijt)   los { wie, doel } (een maat bevrijdt je)
//   zwak (in de armen geraakt)   mank (in de benen geraakt)
//   truc { id, uit: laadt | raak | doorzien, tekst } (de truc van een verhaalvechter: strijd/truc.js)
//   hulp { wie, id, naam, doel? } (de makker die met je meeloopt helpt: strijd/hulp.js; daarna wat hij doet)
//   help { wie, doel, hp, van, naar } (een bondgenoot staat weer op)   dek { wie, doel }
//   aanval met schot { over, vakken } is een schot met je afstandswapen (over: munitie die je nog hebt)
//   terrein { soort, wie?, … } (wat het veld zelf doet: strijd/terreinwerk.js)
//   bezield { wie } (zijn balk is vol: hij kan een move doen)
//   opgevangen { wie, doel } (wie dekt, vangt de klap die voor doel was; daarna die klap)
//
// Samen (SAMEN): wie met bondgenoten vecht (strijder.ploeg, gezet in de opzet: spelers en hun helpers,
// niet de vijanden) kan drie dingen extra. Samenspel: sla je op wie een bondgenoot net raakte, dan
// doet je klap meer. Dekken: de eerste klap per beurt op je bondgenoot komt op jouw schild. Helpen:
// een neergeslagen bondgenoot staat weer op, één keer per gevecht. Bij die twee is doel een bondgenoot.
//
// Een actie mag ook een zone hebben (hoofd, romp, armen, benen: ZONES in regels.js): daar mik je op.
// Pantser vangt een klap daar stevig op, maar maar één of twee keer; daarna ligt het eraf. Elke zone
// doet ook iets eigens (verdoven, zwak, mank: zie ZONES); zwak en mank duren tot na zijn volgende beurt.
// Verdedigen geeft alleen uithouding (ADEM) als niemand je raakt voor je weer aan de beurt bent.
// Ritme (RITME): drie treffers op rij en je volgende aanval is een combo (telt als zwaar); afwisselen
// tussen snel, normaal en zwaar geeft wat trefkans; steeds hetzelfde verveelt het publiek en raakt minder vaak.
//
// Missen is niet alleen een verloren beurt. Wie mist, bouwt focus op (strijder.focus, tot FOCUS.max):
// elk punt geeft meer trefkans en kritiekkans, en de volgende treffer verbruikt alles. Maar wie mist
// met een klap staat ook open (strijder.open, tot zijn volgende beurt): de ander raakt hem makkelijker
// en harder, en wie stond te verdedigen slaat meteen terug (een tegenaanval, gratis).
//
// Moves en spreuken (vaardigheden met een set) zijn zeldzaam: ze kunnen pas als je bezield bent (BEZIELING). Raak slaan vult
// strijder.bezieling, een move maakt hem leeg. De vaardigheid van je wapen koelt gewoon af.
//
// Het publiek is de derde partij: een meter van -100 (voor team b) tot +100 (voor team a).
// Spektakel trekt het publiek naar je toe, saai of laf spel duwt het weg. Wie het publiek mee
// heeft, slaat harder; bij een volle meter volgt een kritieke treffer.
//
// Uitrusting en punten veranderen een strijder via strijder.aanp (spel/kenmerken.js): wat acties
// met een kenmerk kosten (kostVan), hoe vaak ze raken (kansErbij) en hoe hard (schadeMaal).
//
// De delen staan in strijd/: getallen, veld (wie en waar), kansen, klap, motor (vaardigheden), opties, acties.
// Een nieuwe actie: een regel in opties() (wanneer mag het) en een tak in ACTIES (wat doet het);
// de HUD (ui/hud.js, ui/pult.js) laat hem zien. Iets dat maar sommige strijders kunnen, is een
// vaardigheid (vaardigheden.js): die hoeft hier niet bij.
import { overeind, aanZet, gunst, doelVan, strijders, heeftMoves, isBezield, bezield } from "./strijd/veld.js";
import { ZONES, AANVALLEN } from "./regels.js";
import { ADEM, BEZIELING } from "./strijd/getallen.js";
import { haak } from "./mods.js";
import { opties } from "./strijd/opties.js";
import { VAARDIGHEDEN } from "./vaardigheden.js";
import { vaardigheid } from "./strijd/motor.js";
import { ACTIES } from "./strijd/acties.js";
import { gifWerkt } from "./strijd/gif.js";
import { uitBuidel, pakUitBuidel, brouwWerkt } from "./strijd/buidel.js";
import { terreinBeurt, terreinNa, terreinRonde } from "./strijd/terreinwerk.js";
export { BEZIELING, FOCUS, OPEN, RITME, ADEM, SAMEN, UITDAGEN } from "./strijd/getallen.js";
export { maakGevecht, strijders, overeind, vijanden, bondgenoten, aanZet, richting, afstand, dichtste, doelVan, teHelpen, teDekken, samenspel, gunst, heeftMoves, volVan, isBezield } from "./strijd/veld.js";
export { trefkans, schopkans, schietkans } from "./strijd/kansen.js";
export { opties } from "./strijd/opties.js";

// Een computerstrijder kiest na zijn beurt al wat hij de volgende keer doet (ik.plan, zie ai.js), zodat
// de ander het kan zien aankomen. ai.js meldt zich hier aan (geen kringverwijzing).
// Een ghost (ik.stijl) kiest pas als hij aan de beurt is, net als de speler die hij nadoet.
let planner = null;
export const zetPlanner = (f) => { planner = f; };
function plan(g, ik) {
  if (planner && ik.besturing === "ai" && !ik.stijl && overeind(ik) && !g.klaar) ik.plan = planner(g, ik.id);
  else delete ik.plan;
}

// ---- een actie uitvoeren
// Doet de actie van wie er aan zet is en geeft de gebeurtenissen terug. Mag de actie niet (te moe,
// te ver weg), dan verdedigt de strijder. Daarna is de volgende aan de beurt.
export function doe(g, actie) {
  if (g.klaar) return [];
  const a = typeof actie === "string" ? { type: actie } : { ...actie };
  const ik = aanZet(g), ev = [];
  const zone = ZONES[a.zone] ? a.zone : null;
  g.log.push({ wie: ik.id, type: a.type, ...(a.doel ? { doel: a.doel } : {}), ...(zone ? { zone } : {}) });
  // verdedigd en niemand raakte je (ook geen blok): dan kwam je op adem
  if (ik.verdedigt && !ik.gestoord) {
    const voor = ik.sta; ik.sta = Math.min(ik.maxSta, ik.sta + ADEM);
    if (ik.sta > voor) ev.push({ type: "herstel", wie: ik.id, hp: 0, sta: ik.sta - voor, adem: true });
  }
  ik.verdedigt = false; ik.gestoord = false; delete ik.dekt;
  if (gifWerkt(g, ik, ev)) { if (!g.klaar) volgende(g, ev); return ev; }
  terreinBeurt(g, ik, ev); brouwWerkt(ik, ev);
  if (ik.verdoofd) {
    // verdoofd: deze beurt sla je over (wel wat op adem komen)
    ik.verdoofd = false; ik.sta = Math.min(ik.maxSta, ik.sta + 5);
    ev.push({ type: "suf", wie: ik.id });
    plan(g, ik);
    volgende(g, ev);
    return ev;
  }
  // elke beurt een beetje op adem komen; het publiek mee hebben geeft vleugels
  ik.sta = Math.min(ik.maxSta, ik.sta + 5 + (gunst(g, ik) > 0.5 ? 3 : 0));
  haak(g, ik, "beurt", { ev });
  const hij = doelVan(g, ik, a.doel), o = opties(g, ik.id, hij?.id, null, a.doel);
  const type = o[a.type]?.mag ? a.type : "verdedig";
  g.mik = zone; g.treffers = 0; g.missers = 0;          // alleen voor deze actie (zie klap)
  if (VAARDIGHEDEN[type]) vaardigheid(g, ik, hij, ev, type);
  else if (uitBuidel(type)) pakUitBuidel(g, ik, hij, ev, uitBuidel(type));
  else if (type === "help" || type === "dek") ACTIES[type](g, ik, g.s[o[type].doel], ev);
  else (ACTIES[type] ?? ACTIES[AANVALLEN[type] ? "aanval" : "verdedig"])(g, ik, hij, ev, type);
  // treffers op rij (een combo): een misser breekt de reeks, lopen of verdedigen niet
  if (g.missers) ik.reeks = 0; else if (g.treffers) ik.reeks = (ik.reeks ?? 0) + 1;
  // raak slaan geeft bezieling (niet met een move zelf): is de balk vol, dan kan er een move
  if (g.treffers && !VAARDIGHEDEN[type]?.set && heeftMoves(ik) && !isBezield(ik)) {
    bezield(ik, g.hard ? BEZIELING.hard : BEZIELING.raak);
    if (isBezield(ik) && !g.klaar) ev.push({ type: "bezield", wie: ik.id });
  }
  haak(g, ik, "actie", { ev, type, hij });
  delete g.mik; delete g.treffers; delete g.missers; delete g.hard;
  // zwak of mank van een eerdere klap: na deze beurt is het over (wat in deze beurt gebeurde, blijft)
  for (const k of ["zwak", "mank"]) if (ik[k] != null && ik[k] < g.log.length) delete ik[k];
  if (ik.stil && --ik.stil <= 0) delete ik.stil;
  delete ik.verstoord;
  plan(g, ik);
  if (!g.klaar) terreinNa(g, ev);
  if (!g.klaar) volgende(g, ev);
  return ev;
}

// De volgende in de beurtvolgorde die nog overeind staat; na de laatste begint een nieuwe ronde.
function volgende(g, ev) {
  const ronde = g.ronde;
  let i = g.volgorde.indexOf(g.beurt);
  for (let n = 0; n < g.volgorde.length; n++) {
    if (++i >= g.volgorde.length) { i = 0; g.ronde++; }
    const x = g.s[g.volgorde[i]];
    if (!overeind(x)) continue;
    g.beurt = x.id;
    x.open = false;            // je opening is voorbij zodra je weer aan de beurt bent
    // wie jij vorige beurt raakte: het samenspel daarop is voorbij
    if (x.ploeg) for (const y of strijders(g)) if (y.geraakt === x.id) delete y.geraakt;
    // afkoelen: als je aan de beurt komt een tel minder (zodat de knoppen meteen kloppen)
    for (const v of Object.keys(x.afkoel ?? {})) if (--x.afkoel[v] <= 0) delete x.afkoel[v];
    if (g.ronde !== ronde) terreinRonde(g, ev);
    return;
  }
}
