// Batavieren. Dit bestand start alleen het spel; de rest staat in:
//   kern/      router (schermen), opslag + exportcode, instellingen, geluid, podium, verteller
//   spel/      regels van een gevecht, winkel en uitrusting, de 3D-pixelfiguren
//   data/      verhaal, tegenstanders, reiskaart en de gebieden (data/gebieden.js)
//   schermen/  titel, proloog, maker, kamp, winkel, uitrusting, reis (kaart), gevecht, meer, ranglijst, raid (lobby), galerij (alleen in de demo)
//   ui/        de UI: vaste indeling en onderdelen (onderdelen.js, css/), pixel-iconen, HUD, strijder
import { XP_VOOR } from "./spel/level.js";
import { MOVESETS, leer } from "./spel/moves.js";
import "./kern/verhuizing.js";   // eerst: voortgang van het oude adres (arena.grienberger.net) overnemen
import "./kern/app.js";       // telefoon of tablet: als app op het hele scherm
import "./ui/css/index.css";
import { ga, scherm, paneel } from "./kern/schermen.js";
import { bijOverzicht } from "./kern/toetsen.js";
import { save, zetSave, migreer, wolk, bijVervangen, DEMO } from "./kern/opslag.js";
import { nieuwKarakter } from "./schermen/maker.js";
import "./schermen/titel.js";
import "./schermen/proloog.js";
import "./schermen/kamp.js";
import "./schermen/winkel.js";
import "./schermen/uitrusting.js";
import "./schermen/reis.js";
import "./schermen/gevecht.js";
import { MISSIES } from "./data/missies.js";
import "./schermen/meer.js";
import "./schermen/ranglijst.js";
import "./schermen/raid.js";
import { start as uitdagingen } from "./kern/uitdagingen.js";
import { neemOver } from "./kern/handel.js";

// de toets ?: het overzicht van de sneltoetsen (in Meer; staat Meer al open, dan daarheen scrollen)
bijOverzicht(() => {
  const t = document.querySelector(".sneltoetsen");
  if (!t) return paneel("meer", "toetsen");
  t.querySelector(".toetsenlijst")?.classList.remove("verborgen");
  t.scrollIntoView({ block: "start", behavior: "smooth" });
});

// een nieuwere voortgang van de server (of een ingevoerde code): toon het opnieuw
bijVervangen(() => { if (["titel", "kamp"].includes(scherm())) ga(scherm()); });

// ?demo: meteen ergens heen, zonder op te slaan. ?demo=N (arena-gevecht N), &kamp[=gebied], &vrij[=gebied], &kaart, &verhaal,
// &bos (proloog-gevecht), &woud=N (gevecht N in het woud), &sterk (snel winnen), &monnik (moves), &meer,
// &winkel=gebied:soort (bv. woud:smid), &pantser (leer en kap aan), &kapot (en kapot),
// &missie=id (een missie uit data/missies.js), &overleven[=golf] (spelmodus overleven),
// &galerij (alle UI-onderdelen in elke stand), &galerij=uitslag, &naam=…, &goud=…,
// &ranglijst, &aankomst (met kamp=noviomagus: de aankomst in de stad), &romein (lorica, galea, manica, ocreae, gladius, scutum), &deuk (lorica half kapot), &lang (lange strijder)
const q = new URLSearchParams(location.search);
if (DEMO) {
  const woud = q.has("woud") ? +q.get("woud") : q.has("bos") || q.has("verhaal") ? 1 : 4;
  // de uitrusting als in een oude save (bezit, slijt): migreer maakt er exemplaren van
  const aan = {}, slijt = {};
  if (q.has("pantser") || q.has("kapot")) Object.assign(aan, { pantser: "leer", helm: "kap" });
  if (q.has("kapot")) Object.assign(slijt, { leer: 0, kap: 7 });
  if (q.has("romein") || q.has("deuk")) Object.assign(aan, { pantser: "lorica", helm: "galea", armen: "manica", benen: "ocreae", wapen: "gladius", schild: "scutum" });
  if (q.has("deuk")) Object.assign(slijt, { lorica: 12, galea: 20 });
  if (q.has("kist")) Object.assign(slijt, { leer: 11 });
  const bezit = [...Object.values(aan), ...(q.has("kist") ? ["leer", "wambuis", "kap", "seax", "knots", "parma", "mantel", "torques"] : [])];
  zetSave(migreer({ v: 3, ch: { ...nieuwKarakter(), naam: "Sjoerd" }, goud: q.has("bos") || q.has("verhaal") ? 0 : 400, verhaal: q.has("bos") || q.has("verhaal") ? "bos" : "klaar", voortgang: { woud, noviomagus: +(q.get("demo") || 0) }, bezit, slijt }));
  Object.assign(save.aan, aan);
  if (q.has("kist")) { const x = save.inventaris.find((x) => x.basis === "mantel"); x.verf.kleur = "#b8323a"; save.inventaris.push({ uid: "seax~gl", basis: "seax", niveau: 2, zeldzaam: "zeldzaam" }); }
  if (q.has("monnik")) for (const id of MOVESETS.monnik.moves) leer(save, id);   // de moves van de monnik (nog nergens te krijgen)
  if (q.has("level")) save.ervaring = XP_VOOR[+q.get("level")] ?? 0;   // ?demo&level=12: zo veel punten te verdelen
  if (q.has("sterk")) Object.assign(save, { ervaring: XP_VOOR[60], punten: { aanval: 12, kracht: 12, verdediging: 8, gezondheid: 14, behendigheid: 8, pantserdracht: 5 } });
  if (q.has("lang")) save.ch.lengte = 2;
  if (q.has("naam")) save.ch.naam = q.get("naam").slice(0, 16);
  if (q.has("goud")) save.goud = +q.get("goud") || 0;
  save.gezien = q.has("aankomst") ? {} : { noviomagus: true };
  if (q.has("galerij")) import("./schermen/galerij.js").then(() => ga("galerij", q.get("galerij")));
  else if (q.has("kaart")) ga("reis");
  else if (q.has("verhaal")) ga("proloog");
  else if (q.has("meer")) ga("meer", "kamp");
  else if (q.has("ranglijst")) ga("ranglijst");
  else if (q.has("missie")) { const id = q.get("missie") || "draak"; ga("gevecht", MISSIES[id]?.gebied ?? "noviomagus", { modus: "missie", id }); }
  else if (q.has("overleven")) { if (+q.get("overleven") > 1) save.overleven.run = { golf: +q.get("overleven") }; ga("gevecht", "noviomagus", { modus: "overleven" }); }
  else if (q.has("bos")) ga("gevecht", "woud", 0);
  else if (q.has("woud") && !q.has("kamp")) ga("gevecht", "woud", woud);
  else if (q.has("winkel")) ga("winkel", ...(q.get("winkel") || "woud:smid").split(":"));
  else if (q.has("kamp")) ga("kamp", q.get("kamp") || null);
  else if (q.has("vrij")) ga("gevecht", q.get("vrij") || "noviomagus", "vrij");
  else ga("gevecht", "noviomagus");
} else {
  ga("titel");
  wolk.ophalen().then((boek) => neemOver(boek));      // de stand van de server wint (kern/handel.js)
  uitdagingen();          // tweegevechten: wie daagt je uit (en de ranglijst weet dat je online bent)
}
