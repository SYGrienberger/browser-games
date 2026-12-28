// De vondsten van gebied 4 tot en met 6: de Venen, het brandende dorp en de Kust. De velden: zie bouw.js.
import { vondst, stat, doet } from "./bouw.js";

export const NOORD = [
  vondst("venen", 4, {
    set: { id: "veenlijk", naam: "Wat het Veen Bewaart", stof: "veenlijk", verf: ["#3f5a2a", "#b8ff5a", "ring"], tekst: "Het veen geeft niets terug. Behalve dit. Er zat soms nog iemand in.", bonus: {
      2: { aanpassingen: [stat("sta", 5)] }, 4: { aanpassingen: [doet("lopen", { kost: 0.6 }), doet("aanval", { kost: 0.98 })] }, 6: { mods: "gif" }, 8: { mods: "levensbron=1" } } },
    stukken: {
      wapen: ["speer-C", "Prikkeldoorn", "Er drupt iets af. Niet aan ruiken.", "scherp gif"],
      schild: ["schild-C", "Deksel van de Poel", "Hij lag op iets. Dat iets is nu weg.", "taai adem"],
      helm: ["helm-C", "Kap van de Slaper", "Tweeduizend jaar oud en nog steeds netjes gestikt.", "taai adem"],
      pantser: ["borst-C", "Jak van de Slaper", "Zo soepel als de dag dat hij het aantrok. Alleen bruiner.", "taai gehard"],
      armen: ["armen-C", "Mouwen van Mos", "Het groeit nog. Af en toe bijknippen.", "gehard adem"],
      benen: ["benen-C", "Wortelbenen", "Wie stilstaat, wordt vastgehouden. Blijf dus lopen.", "adem taai"],
      mantel: ["", "Mistvanger", "Je loopt altijd in je eigen mist. Handig, behalve in deuropeningen.", "adem vlug"],
      sieraad: ["", "Koord van de Poel", "Het zat om zijn nek. Vraag niet waarom.", "taai adem", { id: "torques" }],
    },
    los: [
      ["heksenkies", "wapen", "knots-C", "Heksenkies", "Wiske zegt dat hij niet van haar is. Ze zegt het erg vaak.", "scherp adem", { id: "vleugel" }],
      ["fluisterriet", "afstand", "werpspies", "Fluisterriet", "Je hoort alleen een zucht. Daarna hoor je iemand anders.", "koker zuiver"],
      ["kikkerleer", "schoenen", "", "Kikkerleren Laarzen", "Zeventig kikkers. Ze springen nog een beetje mee.", "vlug adem"],
    ],
    legende: ["hartvanhetveen", "sieraad", "", "Het Hart van het Veen", "Een brok barnsteen met een druppel bloed erin. De druppel beweegt.", "levensbron=2 taai=12 adem", { id: "torques", stof: "goud" }],
  }),
  vondst("dorp", 5, {
    set: { id: "aambeeld", naam: "As en Aambeeld", stof: "as", verf: ["#3a2e2a", "#ff6a2a", "kruis"], tekst: "Gesmeed in de nacht van de brand, met het vuur dat er toch al was.", bonus: {
      2: { aanpassingen: [stat("kracht", 1)] }, 4: { aanpassingen: [doet("zwaar", { schade: 1.1 }), { stat: "slijt", maal: 0.8 }] }, 6: { mods: "brandwond" }, 8: { mods: "wrok" } } },
    stukken: {
      wapen: ["knots-A", "Hamer van de Laatste Nacht", "Hij sloeg tot het dak naar beneden kwam. Toen sloeg hij nog één keer.", "scherp woest", { id: "hamer" }],
      schild: ["schild-A", "Haarddeur", "Hij hield het vuur binnen. Nu houdt hij het buiten.", "taai doornen"],
      helm: ["helm-A", "Roetkap", "Je kijkt door twee gaatjes. Buiten is alles oranje.", "taai gehard"],
      pantser: ["borst-A", "Ringen uit de As", "Elke ring is gesmolten en opnieuw gemaakt. Net als jij.", "gehard taai"],
      armen: ["armen-A", "Smidsarmen", "Je kunt er een gloeiende staaf mee vasthouden. Doe het toch maar niet.", "woest gehard"],
      benen: ["benen-A", "Benen van het Aambeeld", "Je staat er zo stevig in dat de grond opzij gaat.", "taai gehard"],
      mantel: ["", "Asmantel", "Hij was wit. Dat gelooft niemand.", "taai adem", { kleur: "#4a4648" }],
      sieraad: ["", "Ringen van Buren", "Elke familie gaf er een. Samen zijn ze zwaarder dan je denkt.", "taai ontzag", { id: "armbanden" }],
    },
    los: [
      ["ovenstaaf", "wapen", "speer-A", "Ovenstaaf", "Om het vuur op te poken. Het vuur in anderen ook.", "vlug vurig", { id: "ever" }],
      ["fakkelregen", "afstand", "brandpot", "Fakkelregen", "Zes potten pek. Niet schudden.", "koker brandwond"],
      ["bakkersschort", "boven", "", "Schort van de Bakker", "Vol bloem en schroeiplekken. Het ruikt naar brood, en dat maakt mensen rustig. Even.", "adem=6 taai"],
    ],
    legende: ["hartwigsbelofte", "wapen", "zwaard-A", "Hartwigs Belofte", "Half af toen de brand kwam. Iemand heeft hem afgemaakt. In het heft staat jouw duimafdruk, van toen je vier was.", "brandwond=3 scherp", { id: "spatha", stof: "brand" }],
  }),
  vondst("kust", 6, {
    set: { id: "zeewolf", naam: "De Zeewolven", stof: "zeewolf", verf: ["#245868", "#e8f4ff", "half"], tekst: "Zeven schepen, geen haven. Ze betaalden overal met iets van een ander.", bonus: {
      2: { aanpassingen: [stat("sta", 10)] }, 4: { aanpassingen: [doet("ren", { kost: 0.6 }), doet("aanval", { schade: 1.04 })] }, 6: { mods: "onderstroom" }, 8: { mods: "eersteslag" } } },
    stukken: {
      wapen: ["bijl-B", "Enterhaak van de Kapitein", "Hij zei nooit gedag. Hij klopte.", "scherp eersteslag=20"],
      schild: ["schild-A", "Boegschild", "Met een oog erop, zodat het schip je kan zien aankomen.", "taai adem"],
      helm: ["helm-A", "Helm van de Branding", "Als je hem tegen je oor houdt, hoor je de zee. Als je hem opzet ook.", "taai adem"],
      pantser: ["borst-A", "Schubben van de Zeewolf", "Ze liggen de goede kant op. Zwemmen gaat dus goed, vooral naar beneden.", "gehard taai"],
      armen: ["armen-A", "Touwtrekkers", "Van touw dat een storm heeft overleefd.", "woest adem"],
      benen: ["benen-A", "Zeebenen", "Je staat overal recht. Behalve op het land.", "vlug gehard"],
      mantel: ["", "Zeil van de Zevende", "Uit het zeil van het laatste schip geknipt. Bij wind moet je je vasthouden.", "adem taai", { kleur: "#2f5d7a" }],
      sieraad: ["", "Loon van zeven havens", "Zeven ringen, zeven havens, zeven keer niet meer welkom.", "ontzag taai"],
    },
    los: [
      ["meeuwenschrik", "afstand", "harpoen", "Meeuwenschrik", "Zelfs de meeuwen blijven weg, en die blijven nooit weg.", "koker zuiver"],
      ["scheepsbel", "wapen", "knots-A", "De Scheepsbel", "Hij luidt bij elke klap. Eén keer: goedemorgen. Twee keer: welterusten.", "scherp donder", { stof: "brons" }],
      ["strandjutters", "schoenen", "", "Laarzen van de Strandjutter", "Een linker en een rechter, van twee verschillende schepen.", "adem=9 vlug"],
    ],
    legende: ["nehalennia", "schild", "schild-A", "Schild van Nehalennia", "De godin van de zee vaart mee. Ze zegt niet veel, maar je verdrinkt nooit.", "kaatser=11 taai=20 adem", { stof: "goud", kleur: "#2f8fa8", kleur2: "#fff4c8", patroon: "ring" }],
  }),
];
