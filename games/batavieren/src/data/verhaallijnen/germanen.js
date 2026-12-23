// De verhaallijnen van Tammo en Ebbo (velden: data/verhaallijnen.js).
import { boef, gast } from "./bouw.js";

const smokkelaar = boef("Barend Tweeboot", "Vaart voor wie betaalt", [1, 1, 2, 2], ["warrig", "#e8c060"], "ruig", { boven: ["lang", "#2e3a4a", "#8a8a7a"], onder: ["broek", "#3a3226"] }, "bijl");
const roeier = boef("Sietse", "Roeit, en vraagt niets", [2, 2, 0, 2], ["staart", "#8a5a30"], "geen", { boven: ["mouwloos", "#2e3a4a", "#3a3a3a"], onder: ["broek", "#4a3a2a"] }, "knots");
const opstandeling = boef("Harde Hessel", "Houdt gasten vast", [1, 1, 1, 2], ["lang", "#c08040"], "lang", { boven: ["lang", "#3f8f46", "#d9b44a"], onder: ["ruit", "#6a5a3a"], pantser: "leer" }, "hasta", "rond");
const bewaker = boef("Wolbert", "Slaapt op wacht", [2, 1, 2, 1], ["kort", "#8a5a30"], "ruig", { boven: ["mouwloos", "#3f8f46", "#6a5a3a"], onder: ["ruit", "#6a5a3a"] }, "bijl");
const derde = boef("Lange Radbod", "Heeft een verband om zijn duim", [1, 2, 0, 2], ["warrig", "#c08040"], "geen", { boven: ["mouwloos", "#6a5a3a", "#3f8f46"], onder: ["broek", "#4a3a2a"] }, "knots");
const soldaat = boef("Soldaat Pius", "Is bang voor geiten", [3, 0, 1, 1], ["kort", "#2e2624"], "geen", { boven: ["tuniek", "#b8323a", "#8a6a2a"], onder: ["lendendoek", "#c9b48e"], pantser: "leer" }, "gladius");
const decurio = boef("Decurio Lentulus", "Zoekt opstandelingen, vindt geiten", [4, 1, 1, 1], ["kort", "#2e2624"], "geen", { boven: ["tuniek", "#b8323a", "#e8b830"], onder: ["lendendoek", "#c9b48e"], pantser: "malien", helm: "galea", mantel: ["mantel", "#b8323a"] }, "spatha", "scutum");
const femke = gast(boef("Femke", "Het zusje van Tammo", [1, 0, 0, 0], ["vlecht", "#e8c060"], "geen", { boven: ["lang", "#4a6a8a", "#e4dcc6"], onder: ["ruit", "#d9b44a"] }, "framea"));

const premie = boef("Kromme Aldo", "Verkoopt mensen die gezocht worden", [2, 1, 1, 1], ["kalend", "#5a4a3a"], "sik", { boven: ["tuniek", "#5a4a3a", "#8a6a2a"], onder: ["broek", "#3a3226"], pantser: "leer" }, "gladius");
const luisteraar = boef("Lijs", "Vergeet nooit een stem", [1, 2, 0, 0], ["lang", "#8a3a1a"], "geen", { boven: ["lang", "#5a4a3a", "#c9b48e"], onder: ["broek", "#3a3226"] }, "pugio");
const strandrover = (n, h) => boef(n, "Voer mee met Gorm", [0, 2, 1, 2], h, "vlecht", { boven: ["mouwloos", "#2e4a4a", "#c9b48e"], onder: ["broek", "#2e2a24"], helm: "kap" }, "bijl", "rond");
const gorm = boef("Gorm Harpenbreker", "Kwam ooit met zeven schepen", [0, 2, 2, 2], ["lang", "#b8b4ae"], "lang", { boven: ["lang", "#2e4a4a", "#e8b830"], onder: ["broek", "#2e2a24"], pantser: "malien", helm: "brons", mantel: ["mantel", "#1e2a2a"] }, "bijl");

export const GERMAANSE_LIJNEN = {
  tammo: {
    naam: "De overkant",
    aandenken: { naam: "Het belletje van de geit", tekst: "Als het rinkelt, weet de geit dat jij het bent. Zegt Femke.", icoon: "belletje", doet: "+30 leven", aanpassingen: [{ stat: "hp", plus: 30 }] },
    delen: [
      { naam: "Twee boten", bg: "/bg/rijn-voorde.webp",
        tekst: "\"Een smokkelaar zegt dat mijn familie hem nog zwaarden schuldig is. Mijn schuld. Letterlijk. Ga je mee, dan ga ik zeggen dat het klaar is.\"",
        ploeg: (nr) => [smokkelaar(nr, 1.25), roeier(nr, 1.12)],
        intro: ["Aan de oever liggen twee boten naast elkaar. Op allebei staat dezelfde man, met één voet.", "\"Tammo!\" zegt Barend. \"Vier zwaarden per maand. Of ik haal iets anders bij je thuis.\"", "\"Er komen geen zwaarden meer. Nooit meer. Zo. En nu ben ik heel bang, maar ik heb het gezegd.\""],
        klaar: ["De boten drijven weg, allebei een andere kant op. Barend staat er nog steeds met één voet op. Even maar.", "\"Hij zei iets over Femke. Mijn zusje. Dat ze haar al gehaald hebben. Dat is niet waar, toch?\""] },
      { naam: "Femke", bg: "/bg/rijn-hal.webp",
        tekst: "\"Het is waar. Opstandelingen hebben haar meegenomen. Tot ik weer zwaarden breng. Ze is elf en ze bijt. Maar toch. Alsjeblieft.\"",
        ploeg: (nr) => [opstandeling(nr, 1.12), bewaker(nr, 1.0), derde(nr, 0.65)],
        gasten: (nr) => [femke(nr, 0.3)],
        intro: ["In de hal zit een meisje op een ton. Drie grote mannen staan zo ver mogelijk bij haar vandaan. Een van hen heeft een verband om zijn duim.", "\"Neem haar mee,\" fluistert de bewaker. \"Neem haar alsjeblieft mee.\" Maar Hessel pakt zijn speer.", "\"FEMKE! Niet bijten! Of… nou ja! Wel bijten!\""],
        klaar: ["Femke geeft jou een hand, als een groot mens. \"Jij bent van de brief,\" zegt ze. \"Tammo ruikt naar jullie soep.\"", "\"Je hebt mijn zusje gehaald. Ik weet niet wat je daarop zegt. Ik ga het opzoeken.\""] },
      { naam: "De laatste boom", bg: "/bg/kust-wrak.webp",
        tekst: "\"Romeinen zijn bij de geit. Bij mijn ouders dus. Ze zeggen dat het een schuilplaats is. Ik ga erheen in mijn Romeinse helm. Dan moeten ze eerst nadenken.\"",
        ploeg: (nr) => [decurio(nr, 1.2), bewaker(nr, 0.9), soldaat(nr, 0.55)],
        gasten: (nr) => [femke(nr, 0.3)],
        intro: ["Bij de boerderij staan een Romeinse ruiter en zijn soldaat, met een verrader uit de hal ernaast. Hij wijst naar een heel oude geit. \"Dat beest geeft tekens aan de vijand.\"", "Tammo gaat tussen hen in staan. Voor het eerst weet hij precies aan welke kant.", "\"Dit is mijn vader. Dit is mijn moeder. En dit is mijn geit. U gaat weg.\""],
        klaar: ["Die avond zit iedereen aan één tafel: Bataven, een meisje dat bijt, en jij. De moeder van Tammo tilt voor het toetje de geit op. Met één hand.", "\"Zie je? Ik zei het toch! Niemand geloofde me!\""] },
    ],
  },
  ebbo: {
    naam: "Het lied van Ebbo",
    aandenken: { naam: "Een snaar", tekst: "Van zijn harp. Als je hem aanraakt, zoemt hij. Ebbo knikt dan.", icoon: "snaar", doet: "+4 charisma en +5 uithouding", aanpassingen: [{ stat: "charisma", plus: 4 }, { stat: "sta", plus: 5 }] },
    delen: [
      { naam: "Iemand kent hem", bg: "/bg/venen-kamp.webp",
        tekst: "Ebbo staat naast je. Hij wijst naar de weg. Er zijn twee mensen die naar hem vragen. \"Mee?\" vraagt hij.",
        ploeg: (nr) => [premie(nr, 1.17), luisteraar(nr, 1.0, { beh: 2 })],
        intro: ["Een vrouw doet haar ogen dicht als Ebbo hoest. \"Dat is hem,\" zegt ze. \"Dat is de Zanger. Ik zou die borst overal herkennen.\"", "\"De Zanger!\" zegt Kromme Aldo. \"Gorm betaalt jouw gewicht in zilver. En je bent zwaar, jongen.\"", "\"Nee,\" zegt Ebbo. Hij zegt het heel zacht."],
        klaar: ["Je kijkt naar Ebbo. De Zanger? Hij kijkt naar zijn laarzen. Dan neuriet hij drie noten. Alle vogels in het veen houden hun snavel.", "\"Vroeger,\" zegt Ebbo. Meer krijg je die avond niet."] },
      { naam: "De baai", bg: "/bg/kust-wad.webp",
        tekst: "\"Zee,\" zegt Ebbo. Hij heeft zijn bijl al bij zich. Hij wil je iets laten zien.",
        ploeg: (nr) => [strandrover("Ketil", ["staart", "#e8c060"])(nr, 1.01), strandrover("Ulf", ["opgeschoren", "#8a5a30"])(nr, 0.97)],
        intro: ["In de baai staan zwarte palen in het zand. Het waren huizen. Ebbo legt zijn hand op de derde paal.", "\"Ik zong,\" zegt hij. \"Iedereen keek naar mij. Niemand keek naar zee.\" Hij wijst. Zeven schepen, bedoelt hij.", "Achter het duin lacht iemand. Twee mannen met Gorms teken op hun schild. Ze kennen deze baai ook."],
        klaar: ["Ebbo zit bij de palen tot het vloed wordt. Jij blijft zitten. Het water komt tot jullie knieën.", "\"Jij kijkt wel naar zee,\" zegt hij. \"Als ik praat.\" Hij knikt. \"Dat is goed.\""] },
      { naam: "Eén keer nog", bg: "/bg/kust-schip.webp",
        tekst: "\"Gorm is hier,\" zegt Ebbo. \"Met mijn harp. Ik ga zingen.\" Hij kijkt je aan. \"Jij kijkt naar zee.\"",
        ploeg: (nr) => [gorm(nr, 1.25, { kracht: 1 }), strandrover("Ketil", ["staart", "#e8c060"])(nr, 0.79)],
        intro: ["Op het schip ligt een harp zonder snaren. Op één na. Gorm gebruikt hem als plank voor zijn beker.", "Dan zingt Ebbo. Het is geen mooi lied. Het is groot. Elke rover op het dek kijkt naar hem. En niemand kijkt naar jou.", "\"NU!\" roept Ebbo."],
        klaar: ["Gorm geeft de harp terug. Ebbo haalt er de laatste snaar af, en rolt hem op in jouw hand.", "\"Het lied was niet de schuld,\" zegt hij langzaam. \"Dat weet ik nu. Dank je.\" Hij ademt uit. \"Zo. Dat waren veel woorden.\""] },
    ],
  },
};
