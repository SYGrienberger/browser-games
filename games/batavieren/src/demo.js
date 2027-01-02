// ?demo: meteen ergens heen, zonder op te slaan. ?demo=N (arena-gevecht N), &kamp[=gebied], &vrij[=gebied], &kaart (de wereldkaart), &gebied[=id] (de kaart van een gebied), &verhaal,
// &tegen=n (de ontmoeting met tegenstander n, of vrij, overleven, een missie of raid:id), &hinderlaag, &weg=id (een ontmoeting onderweg: data/onderweg.js), &krachten[=n] (overleven: kies na golf n een kracht), &samen=lobby|kies|gekozen (samen overleven: demo/samen.js), &pop[=pantser] (de stropop), &wond=…, &bed,
// &herberg[=eten|dranken|stenen|slapen] (de voedselwinkel van het kamp), &buidel=heel2,steen-vuurbal en &knapzak=dorp-maal (die heb je bij je),
// &les (de tips van de tutorial; anders staan die in de demo uit),
// &bos (proloog-gevecht), &woud=N (gevecht N in het woud), &castellum=N (met demo=4: gevecht N in Castellum), &sterk (snel winnen), &meer,
// &moves=vuurbal,speerdans (die moves meenemen; &moves zonder iets: alle moves geleerd) en &aan=castellum-schild-a,torques (die spullen aan), &mv[=move] (het scherm Moves),
// &winkel=gebied:soort (bv. woud:smid), &pantser (leer en kap aan), &kapot (en kapot),
// &missie=id (een missie uit data/missies.js), &overleven[=golf] (spelmodus overleven),
// &band=n (zo goed zijn je makkers met je), &mee[=romein|decimus|germaan] (hij loopt mee), &makker=titus:0 (een missie uit zijn verhaal),
// &vete[=keer] (iemand zoekt je; met &hinderlaag is hij het), &roem (prestaties), &ronde[=n] (nieuw spel+), &reiziger=move (hij verkoopt die in dit kamp), &geoefend (je moves hebben al levels),
// &afstand=<item-id> (dat afstandswapen aan, bv. woud-afstand-a),
// &vuur[=gebied] (het kampvuur met je makkers; &kennismaking: ze stellen zich nog voor),
// &paneel=prikbord (met kamp: dat paneel open; &volledig: twee klussen af),
// &set=id (alle acht stukken van die set aan, bv. zegetocht), &verzameling[=gebied] (het scherm Verzameling, met een deel gevonden),
// &logboek (het scherm Logboek), &strijder (het scherm Strijder), &spullen (je tas), &nieuws[=id] (het titelscherm met wat er nieuw is sinds die ronde),
// &kisten (het scherm Kisten, met drie dichte kisten), &galerij (alle UI-onderdelen in elke stand), &galerij=knop (alleen dat onderdeel), &naam=…, &goud=…, &schroot=…, &ruil (negen losse epische stukken in je tas),
// &ranglijst, &vrienden[=toevoegen], &gesprek=pid, &clan[=deel], &aankomst (met kamp=noviomagus: de aankomst in de stad), &romein (lorica, galea, manica, ocreae, gladius, scutum), &deuk (lorica half kapot), &lang (lange strijder),
// &ver=gebied:n (gebied 4 en verder: n gevechten gewonnen, met de spullen van daar; samen met &kamp, &gebied, &winkel, &tegen of &missie),
// &kant=germaan|romein|midden (welke kant je steeds koos: voor het einde, de meter en de hinderlagen),
// &vergeten (de keuzes van het verhaal nog niet gemaakt: het kamp vraagt ze alsnog),
// &veel (honderden verzonnen spullen in de winkels van Noviomagus en in je tas: data/items/proef.js)
import { XP_VOOR } from "./spel/level.js";
import { ALLE_MOVES, plekken, leer } from "./spel/moves.js";
import { MAX_TAS, geef } from "./spel/inventaris.js";
import { toeval } from "./spel/toeval.js";
import { ITEMS } from "./data/items.js";
import { MISSIES } from "./data/missies.js";
import { RAIDS } from "./data/raids.js";
import { proefspullen, hangErbij } from "./data/items/proef.js";
import { KRACHTEN, kansenNa } from "./data/modi/krachten.js";
import { ga } from "./kern/schermen.js";
import { save, zetSave, migreer } from "./kern/opslag.js";
import { alleGemist, meter } from "./spel/keuzes.js";
import { GEBIED } from "./data/gebieden.js";
import { klussen, dagVan } from "./spel/prikbord.js";
import { maakVrienden } from "./data/proefvrienden.js";
import { MAKKERS } from "./data/makkers.js";
import { KEUZES } from "./data/keuzes.js";
import { plaatsBij } from "./data/plaatsen.js";
import { gaVerder, zetBericht, OPGEGEVEN } from "./kern/tocht.js";
import { nieuwKarakter } from "./schermen/maker.js";
import { zet } from "./kern/instellingen.js";

const q = new URLSearchParams(location.search);
const woud = q.has("woud") ? +q.get("woud") : q.has("bos") || q.has("verhaal") ? 1 : 4;
// de uitrusting als in een oude save (bezit, slijt): migreer maakt er exemplaren van
const aan = {}, slijt = {};
if (q.has("pantser") || q.has("kapot")) Object.assign(aan, { pantser: "leer", helm: "kap" });
if (q.has("kapot")) Object.assign(slijt, { leer: 0, kap: 7 });
if (q.has("romein") || q.has("deuk")) Object.assign(aan, { pantser: "lorica", helm: "galea", armen: "manica", benen: "ocreae", wapen: "gladius", schild: "scutum" });
if (q.has("deuk")) Object.assign(slijt, { lorica: 12, galea: 20 });
if (q.has("kist")) Object.assign(slijt, { leer: 11 });
const bezit = [...Object.values(aan), ...(q.has("kist") ? ["leer", "wambuis", "kap", "seax", "knots", "parma", "mantel", "torques"] : [])];
// &ver=kust:3 : alle gebieden ervoor uitgespeeld, en drie gevechten in de Kust gewonnen; je hebt het spul van dat gebied
const [verste, verN] = (q.get("ver") ?? "").split(":"), ver = verste ? Object.fromEntries(Object.values(GEBIED).filter((G) => G.verhaal && G.nr <= GEBIED[verste].nr).map((G) => [G.id, G.id === verste ? +verN || 0 : G.verhaal.length])) : {};
zetSave(migreer({ v: 3, ch: { ...nieuwKarakter(), naam: "Sjoerd" }, goud: q.has("bos") || q.has("verhaal") ? 0 : 400, verhaal: q.has("bos") || q.has("verhaal") ? "bos" : "klaar", voortgang: { woud, noviomagus: +(q.get("demo") || 0), castellum: +(q.get("castellum") || 0), ...ver }, bezit, slijt }));
Object.assign(save.aan, aan);
if (q.has("kist")) { const x = save.inventaris.find((x) => x.basis === "mantel"); x.verf.kleur = "#b8323a"; save.inventaris.push({ uid: "seax~gl", basis: "seax", niveau: 2, zeldzaam: "zeldzaam" }); }
if (q.has("afstand")) save.aan.afstand = geef(save, q.get("afstand") || "woud-afstand-a").uid;
if (q.has("spreukkunst")) Object.assign(save, { ervaring: XP_VOOR[40], punten: { spreukkunst: +q.get("spreukkunst") || 10 } });
if (q.has("moves")) { const mee = q.get("moves").split(",").filter(Boolean); for (const id of mee.length ? mee : ALLE_MOVES) leer(save, id); save.moves.gekozen = mee.slice(0, plekken(save)); }
if (q.has("level")) save.ervaring = XP_VOOR[+q.get("level")] ?? 0;   // ?demo&level=12: zo veel punten te verdelen
if (q.has("sterk")) Object.assign(save, { ervaring: XP_VOOR[60], punten: { aanval: 12, kracht: 12, verdediging: 8, gezondheid: 14, behendigheid: 8, pantserdracht: 5 } });
if (verste && !q.has("spreukkunst")) {
  const nr = GEBIED[verste].nr, e = 10 * nr - 4; Object.assign(save, { ervaring: XP_VOOR[e], punten: { aanval: 12, verdediging: 12, pantserdracht: 12, kracht: Math.min(25, nr * 2), gezondheid: Math.min(25, nr * 2), behendigheid: nr * 2 } });
  for (const [slot, x] of [["pantser", "borst-a"], ["helm", "helm-a"], ["wapen", "zwaard-a"], ["schild", "schild-a"], ["armen", "armen-a"], ["benen", "benen-a"]]) save.aan[slot] = geef(save, `${verste}-${x}`).uid;
}
if (q.has("aan")) for (const it of ITEMS.filter((i) => q.get("aan").split(",").includes(i.id))) save.aan[it.slot] = geef(save, it.id).uid;
if (q.has("set")) for (const it of ITEMS.filter((i) => i.set === q.get("set"))) save.aan[it.slot] = geef(save, it.id, { zeldzaam: it.zeldzaam, mods: it.mods }).uid;
if (q.has("verzameling")) save.gevonden = ITEMS.filter((it, i) => it.zeldzaam === "episch" && i % 3).map((it) => it.id);
if (q.has("volledig")) { const L = klussen(save, Date.now()); save.prikbord = { dag: dagVan(Date.now()), gebied: verste || "noviomagus", tel: { [L[0].id]: L[0].doel, [L[1].id]: L[1].doel }, vol: 3, week: 0 }; }
if (q.has("lang")) save.ch.lengte = 2;
if (q.has("naam")) save.ch.naam = q.get("naam").slice(0, 16);
if (q.has("schroot")) save.schroot = +q.get("schroot") || 0;
if (q.has("ruil")) for (const it of ITEMS.filter((i) => i.zeldzaam === "episch" && !i.set).slice(0, 9)) geef(save, it.id, { mods: it.mods, niveau: it.prijs % 3 });
if (q.has("goud")) save.goud = +q.get("goud") || 0;
if (!["vergeten", "bos", "verhaal"].some((k) => q.has(k))) for (const id of alleGemist(save)) {
  // de kant op die je vroeg (midden: steeds terug naar nul); anders de eerste optie
  const O = KEUZES[id].opties, k = q.get("kant"), wens = k === "germaan" ? -1 : k === "romein" ? 1 : k ? -Math.sign(meter(save)) || 1 : 0;
  save.keuzes[id] = Object.keys(O).sort((a, b) => wens * ((O[b].schuif ?? 0) - (O[a].schuif ?? 0)))[0];
}
save.gezien = q.has("aankomst") ? {} : { ...Object.fromEntries(Object.keys(GEBIED).map((g) => [g, true])) };
if (!q.has("kennismaking")) save.gezien.makkers = Object.fromEntries(Object.keys(MAKKERS).map((id) => [id, true]));
if (q.has("veel")) {
  const r = toeval(3), veel = proefspullen(), mods = [{ id: "scherp", kracht: 2 }, { id: "vurig" }, { id: "dorst" }]; hangErbij(veel);
  while (save.inventaris.length < MAX_TAS) {
    const it = veel[Math.floor(r() * veel.length)];
    geef(save, it.id, r() < 0.2 ? { zeldzaam: "legendarisch", mods: it.slot === "wapen" ? mods : [] } : {});
  }
}
if (q.has("band")) maakVrienden(save, +q.get("band"));
if (q.has("geoefend")) for (const [i, id] of save.moves.geleerd.entries()) save.moves.gebruikt[id] = 68 >> i;
if (q.has("reiziger")) save.moves.reiziger = { deel: 0, gebied: verste || "noviomagus", move: q.get("reiziger") || "meteoor", wie: 2 };
if (q.has("vete")) save.vete = { gebied: verste || "noviomagus", p: 3, naam: "Tullio de Trage", keer: +q.get("vete") || 1, nr: 0 };
if (q.has("roem")) Object.assign(save, { winst: 260, raids: { cohort: 5 }, prestaties: { gehad: ["vechter", "held"], titel: "held", tel: { gaaf: 3, neer: 12 } } });
if (q.has("ronde")) save.ronde = +q.get("ronde") || 1;
if (q.has("mee")) save.band.mee = q.get("mee") || "romein";
// waar je bent: vecht(gebied, n) zet je op de plek van dat gevecht (anders mag het niet)
const id = (v) => (v === "vrij" ? "vrij" : v === "overleven" ? { modus: "overleven" } : v.startsWith("raid:") && RAIDS[v.slice(5)] ? { modus: "raid", id: v.slice(5) } : MISSIES[v] ? { modus: "missie", id: v } : +v || 0);
const daar = (gebied, n) => { Object.assign(save.tocht, { gebied, plek: plaatsBij(gebied, n) ?? "kamp", nr: 3 }); return [gebied, n]; };
const vecht = (gebied, n) => ga("gevecht", ...daar(gebied, n));
const gebied = [q.get("vuur"), verste, q.get("kamp"), q.get("kisten"), q.get("verzameling"), q.get("gebied")].find((g) => g) || (woud < 4 ? "woud" : q.has("castellum") ? "castellum" : "noviomagus");
Object.assign(save.tocht, { gebied, wond: +q.get("wond") || 0, drank: 2, nr: 3, bed: q.has("bed") ? { [gebied]: true } : {} });
const vak = (k) => Object.fromEntries((q.get(k) ?? "").split(",").filter(Boolean).map((x) => [x, 1]));
Object.assign(save.tocht, { buidel: vak("buidel"), knapzak: vak("knapzak") });
if (q.has("gevallen")) zetBericht(OPGEGEVEN, { soul: 1 });
if (q.has("galerij")) import("./schermen/galerij.js").then(() => ga("galerij", q.get("galerij")));
else if (q.has("kaart")) ga("reis", q.get("kaart") || null);
else if (q.has("tegen")) ga("ontmoeting", ...daar(gebied, id(q.get("tegen"))));
else if (q.has("hinderlaag")) { save.tocht.val = { gebied, doel: "kamp", nr: 3, vast: false, ...(save.vete ? { vete: true } : {}) }; gaVerder(); }
else if (q.has("weg")) { save.tocht.weg = { id: q.get("weg") || "dobbelaar" }; ga("gebied"); }
else if (q.has("krachten")) { const k = +q.get("krachten") || 1, heb = Object.keys(KRACHTEN).slice(0, k - 1); save.overleven.run = { golf: k + 1, wond: 0, krachten: heb, keuze: kansenNa(save, k, heb) }; ga("ontmoeting", ...daar(gebied, { modus: "overleven" })); }
else if (q.has("samen")) (await import("./demo/samen.js")).toonSamen(gebied, q.get("samen"));
else if (q.has("pop")) ga("gevecht", gebied, { modus: "stropop", pantser: q.get("pop") });
else if (q.has("gebied")) ga("gebied");
else if (q.has("verhaal")) ga("proloog");
else if (q.has("nieuws")) { zet("nieuws", q.get("nieuws") || null); ga("titel"); }
else if (q.has("meer")) ga("meer", "kamp");
else if (q.has("ranglijst")) ga("ranglijst");
else if (q.has("vrienden")) ga("vrienden", "kamp", q.get("vrienden") || undefined);
else if (q.has("clan")) ga("clan", "kamp", q.get("clan") || null);
else if (q.has("gesprek")) ga("gesprek", q.get("gesprek"));
else if (q.has("makker")) vecht(gebied, { modus: "makker", id: q.get("makker") || "titus:0" });
else if (q.has("missie")) { const m = q.get("missie") || "draak"; vecht(MISSIES[m]?.gebied ?? "noviomagus", { modus: "missie", id: m }); }
else if (q.has("overleven")) { if (+q.get("overleven") > 1) save.overleven.run = { golf: +q.get("overleven") }; vecht("noviomagus", { modus: "overleven" }); }
else if (q.has("bos")) ga("gevecht", "woud", 0);
else if (q.has("woud") && !q.has("kamp")) vecht("woud", woud);
else if (q.has("strijder")) ga("strijder");
else if (q.has("spullen")) ga("uitrusting");
else if (q.has("kisten")) { save.kisten = ["woudkist", "woudkist", "legioenskist"]; ga("kisten", q.get("kisten") || null); }
else if (q.has("koopman")) ga("koopman");
else if (q.has("verzameling")) ga("verzameling", q.get("verzameling") || null);
else if (q.has("logboek")) ga("logboek");
else if (q.has("mv")) ga("moves", null, q.get("mv") || null);
else if (q.has("winkel")) ga("winkel", ...(q.get("winkel") || "woud:smid").split(":"));
else if (q.has("vuur")) ga("vuur");
else if (q.has("herberg")) ga("herberg", gebied, q.get("herberg") || null);
else if (q.has("kamp")) ga("kamp", null, q.get("paneel"));
else if (q.has("vrij")) vecht(q.get("vrij") || "noviomagus", "vrij");
else if (q.has("castellum")) vecht("castellum", GEBIED.castellum.volgende(save) ?? 0);
else if (verste) vecht(verste, GEBIED[verste].volgende(save) ?? 0);
else vecht("noviomagus", GEBIED.noviomagus.volgende(save) ?? 0);
