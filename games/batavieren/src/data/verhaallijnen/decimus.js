// De verhaallijn van Decimus: de man voor wie hij ooit de zweep kreeg (velden: data/verhaallijnen.js).
import { boef } from "./bouw.js";

const gokbaas = boef("Dikke Drusus", "Leent uit, telt dubbel", [5, 1, 2, 2], ["kalend", "#1e1a18"], "sik", { boven: ["lang", "#5a2a5a", "#e8b830"], onder: ["broek", "#3a3226"] }, "knots");
const uitsmijter = boef("Pius", "Gooit gasten naar buiten", [4, 2, 1, 2], ["kaal", "#2e2624"], "geen", { boven: ["mouwloos", "#3a3a3a", "#8a6a2a"], onder: ["broek", "#2e2a24"] }, "hamer");
const jager = boef("Scaevola", "Jaagt op oude soldaten", [3, 1, 0, 1], ["staart", "#5a4a3a"], "kort", { boven: ["tuniek", "#4a4a3a", "#8a8a7a"], onder: ["broek", "#3a3226"], pantser: "leer", mantel: ["mantel", "#2e3a2e"] }, "spatha");
const jaagster = boef("Norbana", "Vindt iedereen", [2, 1, 0, 1], ["vlecht", "#8a3a1a"], "geen", { boven: ["lang", "#4a4a3a", "#c9b48e"], onder: ["broek", "#3a3226"], pantser: "leer" }, "pilum");
const lijfwacht = boef("Oude Fronto", "Bewaakt de deur, uit gewoonte", [3, 2, 1, 2], ["kort", "#b8b4ae"], "ruig", { boven: ["tuniek", "#8a3a3a", "#c9b48e"], onder: ["lendendoek", "#c9b48e"], pantser: "malien", helm: "galea" }, "gladius", "scutum");
const cassius = boef("Cassius", "De man van toen", [4, 1, 0, 1], ["lang", "#b8b4ae"], "ruig", { boven: ["tuniek", "#8a3a3a", "#3a3a3a"], onder: ["lendendoek", "#c9b48e"], mantel: ["mantel", "#3a3a3a"] }, "gladius");

export const DECIMUS_LIJN = {
  decimus: {
    naam: "Tweeëntwintig slagen",
    aandenken: { naam: "Een stukje zweep", tekst: "Hij heeft er een knoop in gelegd. Zo kan hij niet meer slaan.", icoon: "zweep", doet: "+2 pantser", aanpassingen: [{ stat: "pantser", plus: 2 }] },
    delen: [
      { naam: "Een oude naam", bg: "/bg/castellum-nacht.webp",
        tekst: "\"Ik hoorde een naam vandaag. Cassius. Iemand in de herberg kent hem. Ik ga praten. Ga mee, voor als praten niet genoeg is.\"",
        ploeg: (nr) => [gokbaas(nr, 1.2), uitsmijter(nr, 1.07)],
        intro: ["In de herberg zit een oude soldaat vastgebonden aan een tafelpoot. Hij heeft verloren met dobbelen. \"Decimus!\" roept hij. \"Zeg dat ik goed ben voor mijn geld!\"", "\"Dat ben je niet. Maar je weet iets. Laat hem los, Drusus.\""],
        klaar: ["De oude soldaat wrijft over zijn polsen. \"Cassius leeft,\" fluistert hij. \"Maar hij wordt gezocht. Hij heeft weer eens iets meegenomen wat niet van hem was.\"", "\"Tweeëntwintig slagen kreeg ik. Voor een beurs die hij stal. Hij stond ernaast en zei niets. Ik ook niet.\""] },
      { naam: "De jagers", bg: "/bg/rijn-woud.webp",
        tekst: "\"Er zijn twee jagers op hem uit. Ze krijgen geld voor zijn hoofd. Ik wil niet dat ze hem vinden. Niet voor ik er ben.\"",
        ploeg: (nr) => [jager(nr, 0.94, { beh: 1 }), jaagster(nr, 0.84, { beh: 2 })],
        intro: ["Tussen de bomen ligt een koud vuurtje. Twee mensen lezen de sporen, en wijzen dezelfde kant op.", "\"Een kaalkop met een rekening,\" zegt de vrouw. \"Sluit maar aan, opa. Wij waren eerst.\"", "\"Ik was eerst. Dertig jaar geleden al.\""],
        klaar: ["In hun tas zit een tekening van een oude man, en een prijs. Op de achterkant staat waarom: hij stal graan. Zes zakken. Voor een weeshuis.", "\"Graan.\" Hij leest het nog eens. \"Hij stal nooit iets waar je van kon eten.\""] },
      { naam: "Ga zitten, Cassius", bg: "/bg/dorp-schuur.webp",
        tekst: "\"Ik weet waar hij is. Ik heb de zweep nog. Vraag me niet wat ik ga doen. Ik weet het niet. Ga je mee?\"",
        ploeg: (nr) => [lijfwacht(nr, 1.2), cassius(nr, 1.03, { beh: 1 })],
        intro: ["In de schuur slapen elf kinderen in het stro. Een oude man gaat ervoor staan, met een zwaard dat trilt.", "\"Decimus,\" zegt hij. \"Ik wist dat je zou komen. Doe het buiten. Niet waar zij bij zijn.\"", "\"Pak je zwaard goed vast, Cassius. Zo heb ik het je niet geleerd.\""],
        klaar: ["Cassius ligt op zijn rug en wacht. Decimus haalt de zweep van zijn riem. Hij kijkt ernaar, en naar de kinderen achter de deur. Dan snijdt hij hem in stukken.", "\"Ik heb er dertig jaar over nagedacht wat ik zou zeggen.\" Hij helpt hem overeind. \"Ga zitten, Cassius. Je ziet er moe uit.\""] },
    ],
  },
};
