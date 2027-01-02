// Handelingen: alles wat je buiten een gevecht met je spullen doet. Puur (geen beeld, geen
// netwerk), zodat het spel en de server precies hetzelfde doen:
//   spel    kern/handel.js voert de handeling meteen uit en stuurt hem dan naar de server
//   server  worker/api.js (POST /api/handeling) voert hem uit op het grootboek
//
//   handel(save, soort, args, nu) → wat het opleverde (prijs …), of gooit Nee met de reden
//
//   koop      { basis, gebied }     kopen bij de smid of kleermaakster (en meteen aantrekken)
//   verkoop   { uid }
//   sloop     { uid }              tot schroot maken, voor de smid (spel/slopen.js)
//   ruil      { basis, uids }      drie epische stukken voor een setstuk naar keuze (spel/slopen.js)
//   verf      { uid, veld, waarde } een kleur of patroon (gratis)
//   verbeter  { uid, gebied }     een stap beter bij de smid of kleermaakster (spel/smeden.js)
//   extra     { uid, extra }      een extra kiezen op Lv 4 en Lv 6 (spel/extras.js)
//   betover   { gebied, uid, spreuk }  een spreuk van Wiske of Gunna op een ding (spel/betoveren.js)
//   draag     { slot, ref }         aantrekken: een uid uit je inventaris, of "niks" (LEEG)
//             (kopen en aantrekken alleen als je genoeg punten hebt voor de eis van het item)
//   verdeel   { punten: { kracht: 3, … } }   de hele nieuwe verdeling van je punten (spel/level.js).
//             Alleen erbij is gratis; ergens minder is een respec en kost Soulpoints.
//   kies      { keuze, optie }      een keuze in het verhaal (data/keuzes.js), één keer en voorgoed
//   moves     { gekozen: [ids] }    welke geleerde moves je meeneemt (hoogstens plekken(save))
//   leer      { move }              een move kopen van de reiziger in dit kamp (spel/reiziger.js)
//   kracht    { id }                een kracht na een gewonnen golf (overleven: data/modi/krachten.js)
//   reis, weg, vlucht, slaap, koopbed   je tocht over de kaart: spel/reizen.js
//   koopeten, eet, koopdrank, koopbuidel     eten, dranken en runenstenen: spel/proviand.js
//
//   praat, samen, mee, aandenken   je makkers in het kamp: spel/makkers.js
//   arm, dobbel                    spelletjes in het kamp: spel/kampspel.js
//
//   opnieuw   {}                  het verhaal nog een keer, een ronde zwaarder: spel/opnieuw.js
//   prestatie { id }, titel { id }  een beloning ophalen, en hoe je genoemd wilt worden: spel/prestaties.js
//
//   open      { kist }              een kist openmaken (data/kisten.js); alleen de server mag loten
//   gok       { kist }              een kist van de koopman kopen, die meteen opengaat (spel/koopman.js); ook de server
//
// nu: de tijd (voor de Soulpoints). De server gebruikt zijn eigen klok.
// rnd: toeval, alleen voor handelingen in LOOT. Die doet het spel niet vast zelf, het wacht op de server
// (kern/handel.js: vraag), anders zou de speler zijn buit kunnen kiezen.
//
// Een nieuwe handeling = een functie in HANDELINGEN; controleer alles wat de speler meestuurt.
import { ITEM, VERF } from "../data/items.js";
import { REGELS } from "../data/gevechten.js";
import { openKist } from "./buit.js";
import { MAX_TAS, geef, verkoop, kanVerkopen, isLeeg, heeft, standaardVoor, STANDAARD_VERF } from "./inventaris.js";
import { PATTERNS } from "./kleuren.js";
import { Nee } from "./nee.js";
import { REISHANDELINGEN } from "./reizen.js";
import { PROVIANDHANDELINGEN } from "./proviand.js";
import { MAKKERHANDELINGEN } from "./makkers.js";
import { KAMPSPEL } from "./kampspel.js";
import { TOVERHANDELINGEN } from "./betoveren.js";
import { smeedHandelingen } from "./smeden.js";
import { REIZIGERHANDELING } from "./reiziger.js";
import { SLOOPHANDELINGEN } from "./slopen.js";
import { KOOPMANHANDELING } from "./koopman.js";
import { OPNIEUW } from "./opnieuw.js";
import { PRESTATIEHANDELINGEN } from "./prestaties.js";
import { vulMoves, plekken } from "./moves.js";
import { keuzeOpen, bestaatOptie, goudVoor } from "./keuzes.js";
import { eisMist, puntenIn, totaalPunten, verdeeld, geefUit, STATS, STAT_IDS, MAX_PUNTEN, RESPEC } from "./level.js";

export { Nee };
const nee = (tekst) => { throw new Nee(tekst); };
// uitrusting met een eis (ITEMS: eis: { verdediging: 3 }): pas met zoveel punten (spel/level.js)
const eisOk = (save, it) => { const m = eisMist(save, it?.eis); if (m.length) nee(`Daarvoor heb je ${m.map((x) => `${x.nodig} ${x.nodig === 1 ? "punt" : "punten"} ${x.naam}`).join(" en ")} nodig.`); };
const tasOk = (save) => { if (save.inventaris.length >= MAX_TAS) nee("Je tas is vol. Verkoop eerst iets."); };
const exemplaarVan = (save, uid) => save.inventaris.find((x) => x.uid === uid) ?? nee("Dat heb je niet.");

// een save zonder voortgang (nieuw of half) is gewoon dicht
const isOpen = (save, gebied) => { try { return Object.hasOwn(REGELS, gebied) && !!REGELS[gebied].open(save); } catch { return false; } };

// Wat je aanhebt maar waar je de punten niet meer voor hebt: per slot het item.
export const teZwaar = (save, punten = save.punten) => Object.entries(save.aan).map(([slot, ref]) => [slot, ITEM[save.inventaris.find((x) => x.uid === ref)?.basis]]).filter(([, it]) => it?.eis && eisMist({ punten }, it.eis).length);
function trekUit(save) {
  const weg = teZwaar(save);
  for (const [slot] of weg) save.aan[slot] = standaardVoor(slot);
  return weg.map(([, it]) => it.id);
}

export const HANDELINGEN = {
  ...REISHANDELINGEN, ...PROVIANDHANDELINGEN, ...MAKKERHANDELINGEN, ...KAMPSPEL, ...REIZIGERHANDELING, ...KOOPMANHANDELING, ...SLOOPHANDELINGEN, ...OPNIEUW, ...PRESTATIEHANDELINGEN, ...TOVERHANDELINGEN, ...smeedHandelingen(isOpen),
  koop(save, { basis, gebied }) {
    const it = ITEM[basis];
    if (!it?.winkel || it.buit || !(it.prijs > 0)) nee("Dat is niet te koop.");
    if (!isOpen(save, gebied)) nee("Daar kun je nog niet komen.");
    if (!it.waar.includes(gebied) && !heeft(save, basis)) nee("Dat verkopen ze hier niet.");
    eisOk(save, it);
    tasOk(save);
    if (save.goud < it.prijs) nee("Te duur.");
    save.goud -= it.prijs;
    save.aan[it.slot] = geef(save, basis).uid;
    return { prijs: it.prijs };
  },
  verkoop(save, { uid }) {
    const x = exemplaarVan(save, uid);
    if (!kanVerkopen(x)) nee("Dat kun je niet verkopen.");
    return { prijs: verkoop(save, uid) };
  },
  verf(save, { uid, veld, waarde }) {
    const x = exemplaarVan(save, uid), soort = ITEM[x.basis]?.kleur;
    if (!soort || !Object.hasOwn(STANDAARD_VERF[soort], veld)) nee("Dat kun je niet verven.");
    if (!(veld === "patroon" ? PATTERNS : VERF).includes(waarde)) nee("Die kleur hebben ze niet.");
    x.verf = { ...STANDAARD_VERF[soort], ...x.verf, [veld]: waarde };
    return {};
  },
  draag(save, { slot, ref }) {
    const ok = isLeeg(ref) ? ITEM[ref]?.slot === slot : ITEM[save.inventaris.find((x) => x.uid === ref)?.basis]?.slot === slot;
    if (!ok) nee("Dat past daar niet.");
    if (!isLeeg(ref) && save.aan[slot] !== ref) eisOk(save, ITEM[save.inventaris.find((x) => x.uid === ref).basis]);
    save.aan[slot] = ref;
    return {};
  },
  open(save, { kist }, nu, rnd) {
    if (!save.kisten?.includes(kist)) nee("Die kist heb je niet.");
    tasOk(save);
    return { exemplaar: openKist(save, kist, rnd) };
  },
  kies(save, { keuze, optie }) {
    if (!bestaatOptie(keuze, optie)) nee("Die keuze bestaat niet.");
    if (!keuzeOpen(save, keuze)) nee("Zover ben je nog niet.");
    save.keuzes ??= {};
    if (save.keuzes[keuze] && save.keuzes[keuze] !== optie) nee("Die keuze heb je al gemaakt.");
    if (!save.keuzes[keuze]) save.goud += goudVoor(keuze, optie);
    save.keuzes[keuze] = optie;
    return {};
  },
  moves(save, { gekozen }) {
    vulMoves(save);
    if (!Array.isArray(gekozen) || gekozen.length > plekken(save) || new Set(gekozen).size !== gekozen.length) nee(`Kies hoogstens ${plekken(save)} moves.`);
    if (!gekozen.every((id) => save.moves.geleerd.includes(id))) nee("Die move ken je nog niet.");
    save.moves.gekozen = [...gekozen];
    return {};
  },
  kracht(save, { id }) {
    const run = save.overleven?.run;
    if (!run?.keuze?.includes(id)) nee("Die kracht kun je nu niet kiezen.");
    run.krachten = [...(run.krachten ?? []), id]; run.keuze = null;
    return {};
  },
  verdeel(save, { punten }, nu) {
    if (!punten || typeof punten !== "object" || Object.keys(punten).some((id) => !Object.hasOwn(STATS, id))) nee("Die stat bestaat niet.");
    const nieuw = Object.fromEntries(STAT_IDS.map((id) => [id, punten[id] ?? 0]).filter(([, n]) => n !== 0));
    if (Object.values(nieuw).some((n) => !Number.isInteger(n) || n < 0 || n > MAX_PUNTEN)) nee(`Hoogstens ${MAX_PUNTEN} punten per stat.`);
    if (verdeeld(nieuw) > totaalPunten(save)) nee("Zoveel punten heb je niet.");
    const respec = STAT_IDS.some((id) => (nieuw[id] ?? 0) < puntenIn(save, id));
    if (respec && !geefUit(save, RESPEC, nu)) nee(`Een respec kost ${RESPEC} Soulpoints. Je krijgt er elke twee uur een.`);
    save.punten = nieuw; vulMoves(save);       // minder spreukkunst: minder moves mee
    return { respec, uit: respec ? trekUit(save) : [] };
  },
};

// Handelingen met toeval: alleen de server (of een spel zonder server) voert ze uit.
export const LOOT = new Set(["open", "gok"]);

export function handel(save, soort, args = {}, nu = Date.now(), rnd = null) {
  if (!Object.hasOwn(HANDELINGEN, soort)) nee("Onbekende handeling.");
  if (LOOT.has(soort) && !rnd) throw new Error(`${soort} heeft toeval nodig: gebruik vraag() (kern/handel.js)`);
  return HANDELINGEN[soort](save, args && typeof args === "object" ? args : {}, nu, rnd);
}
