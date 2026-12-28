// Batavieren. Dit bestand start alleen het spel; de rest staat in:
//   kern/      router (schermen), opslag + exportcode, instellingen, geluid, podium, verteller
//   spel/      regels van een gevecht, winkel en uitrusting, de 3D-pixelfiguren
//   data/      verhaal, tegenstanders, reiskaart en de gebieden (data/gebieden.js)
//   schermen/  titel, proloog, maker, kamp, winkel, strijder, uitrusting, kisten, koopman, verzameling, logboek, moves, reis (wereldkaart), gebied (kaart van een gebied), ontmoeting, gevecht, meer, nieuws, ranglijst, vrienden, gesprek, clan, raid (lobby), galerij (alleen in de demo)
//   ui/        de UI: vaste indeling en onderdelen (onderdelen.js, css/), pixel-iconen, HUD, strijder
import "./kern/verhuizing.js";   // eerst: voortgang van het oude adres (arena.grienberger.net) overnemen
import "./kern/app.js";       // telefoon of tablet: als app op het hele scherm
import "./ui/css/index.css";
import { ga, scherm, bijAnderScherm } from "./kern/schermen.js";
import { overgang } from "./ui/onderdelen.js";
import { paneel } from "./kern/panelen.js";
import { bijOverzicht } from "./kern/toetsen.js";
import { wolk, bijVervangen, DEMO } from "./kern/opslag.js";
import "./schermen/maker.js";
import "./schermen/titel.js";
import "./schermen/proloog.js";
import "./schermen/kamp.js";
import "./schermen/herberg.js";
import "./schermen/vuur.js";
import "./schermen/winkel.js";
import "./schermen/magie.js";
import "./schermen/strijder.js";
import "./schermen/uitrusting.js";
import "./schermen/kisten.js";
import "./schermen/koopman.js";
import "./schermen/verzameling.js";
import "./schermen/logboek.js";
import "./schermen/moves.js";
import "./schermen/reis.js";
import "./schermen/gebied.js";
import "./schermen/ontmoeting.js";
import "./schermen/gevecht.js";
import "./schermen/meer.js";
import "./schermen/nieuws.js";
import "./schermen/ranglijst.js";
import "./schermen/vrienden.js";
import "./schermen/gesprek.js";
import "./schermen/clan.js";
import "./schermen/raid.js";
import { start as oproepen } from "./kern/oproepen.js";
import { neemOver, bijgewerkt, bijVerplaatst } from "./kern/handel.js";
import { weggelopen, scheidsrechter } from "./kern/scheidsrechter.js";
import { zetBericht, WEGGELOPEN, gaVerder, opnieuw } from "./kern/tocht.js";

bijAnderScherm(() => overgang());

// de toets ?: het overzicht van de sneltoetsen (in Meer; staat Meer al open, dan daarheen scrollen)
bijOverzicht(() => {
  const t = document.querySelector(".sneltoetsen");
  if (!t) return paneel("meer", "toetsen");
  t.querySelector(".toetsenlijst")?.classList.remove("verborgen");
  t.scrollIntoView({ block: "start", behavior: "smooth" });
});

// een nieuwere voortgang van de server (of een ingevoerde code): toon het opnieuw
bijVervangen(() => { if (["titel", "kamp"].includes(scherm())) ga(scherm()); });

// de server zegt dat je ergens anders bent: een kaart of kamp van de oude plek klopt niet meer
bijVerplaatst(() => { if (["gebied", "reis"].includes(scherm())) opnieuw("Je was al ergens anders. De kaart is bijgewerkt."); else if (["kamp", "ontmoeting"].includes(scherm())) gaVerder(); });

if (DEMO) import("./demo.js");   // ?demo: meteen ergens heen, zonder op te slaan
else {
  const dood = weggelopen(); if (dood) zetBericht(WEGGELOPEN, dood);     // midden in een gevecht gestopt
  ga("titel");
  // eerst wat de server nog niet weet (je laatste gevecht), dan pas zijn stand: die wint (kern/handel.js)
  scheidsrechter.inhalen().then(bijgewerkt).catch(() => {}).then(() => wolk.ophalen()).then((boek) => { if (neemOver(boek) && scherm() === "titel") ga("titel"); });
  oproepen();             // wie daagt je uit, vraagt je mee of wil vrienden worden (en: je bent online)
}
