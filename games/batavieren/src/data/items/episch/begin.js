// De vondsten van gebied 1 tot en met 3: het Woud, Noviomagus en Castellum. De velden: zie bouw.js.
import { vondst, stat, doet } from "./bouw.js";

export const BEGIN = [
  vondst("woud", 1, {
    set: { id: "roedel", naam: "De Roedel", stof: "wolf", verf: ["#4a4e58", "#c8ccd4", "half"], tekst: "Acht jagers, één roedel. Ze jaagden tot er niemand meer wegliep.", bonus: {
      2: { aanpassingen: [stat("hp", 2)] }, 4: { aanpassingen: [doet("snel", { schade: 1.05 }), doet("ren", { kost: 0.8 })] }, 6: { mods: "bloed=1" }, 8: { mods: "beul=10" } } },
    stukken: {
      wapen: ["bijl-A", "Muil van de Roedel", "Stenen tanden in een kaak van eikenhout. Hij hapt.", "scherp vlug"],
      schild: ["schild-A", "Rug van de Roedel", "Met een vel eroverheen, dus hij ruikt als het regent.", "taai doornen"],
      helm: ["helm-C", "Kop van de Leider", "Hij was de grootste van de roedel. Nu ben jij dat.", "taai ontzag", { id: "wolf" }],
      pantser: ["borst-C", "Winterpels", "Drie winters gedragen. Er zitten nog twee pijlen in.", "taai gehard", { id: "leer" }],
      armen: ["armen-A", "Klauwen van de Roedel", "Aan de binnenkant zacht, aan de buitenkant niet.", "gehard adem"],
      benen: ["benen-A", "Lopers", "Een wolf loopt tachtig kilometer op een dag. Jij loopt nu iets verder dan gisteren.", "vlug adem"],
      mantel: ["", "Vacht van de Oude", "De oudste wolf van het woud. Hij stierf in zijn slaap, vol konijn.", "taai adem", { id: "vel" }],
      sieraad: ["", "Snoer van tanden", "Eén tand per jacht. Je hebt er nog plek op.", "ontzag adem", { id: "torques" }],
    },
    los: [
      ["uilenroep", "afstand", "boog", "Uilenroep", "De pees klinkt als een uil. Muizen schrikken, Romeinen ook.", "koker zuiver"],
      ["donderkei", "wapen", "knots-B", "Donderkei", "Een zwerfsteen aan een stok. Hij zwerft nu met jou mee.", "scherp eersteslag=20", { id: "keihamer", stof: "steen" }],
      ["sluipschoenen", "schoenen", "", "Sluipschoenen", "De zolen zijn van mos. Je hoort jezelf niet eens aankomen.", "vlug adem", { id: "windsels" }],
    ],
    legende: ["fenrirsketen", "sieraad", "", "Fenrirs Keten", "De goden bonden er een wolf mee vast. Hij is gebroken. Waar de wolf nu is, staat er niet bij.", "wrok taai=8 vlug", { id: "torques" }],
  }),
  vondst("noviomagus", 2, {
    set: { id: "lieveling", naam: "Lieveling van de Arena", stof: "arena", verf: ["#b8323a", "#ffe08a", "zon"], tekst: "Wat de grote kampioen droeg op zijn laatste dag. Het volk gooide bloemen. En een geit.", bonus: {
      2: { aanpassingen: [stat("charisma", 3)] }, 4: { aanpassingen: [doet("zwaar", { schade: 1.08 }), doet("aanval", { kost: 0.94 })] }, 6: { mods: "applaus" }, 8: { mods: "ritme" } } },
    stukken: {
      wapen: ["zwaard-A", "Zwaard van de Kampioen", "Er staan zeventig streepjes in het heft. Eén is doorgekrast: dat was een misverstand.", "scherp ontzag"],
      schild: ["schild-C", "Spiegelschild", "Zo glad gepoetst dat de ander zichzelf ziet verliezen.", "taai ontzag"],
      helm: ["helm-B", "Helm met de Rode Kam", "Achteraan in de arena zien ze alleen de kam. Dat is genoeg.", "ontzag taai"],
      pantser: ["borst-B", "Kuras van de Kampioen", "De buikspieren zijn van brons. Niemand hoeft te weten hoe het eronder zit.", "gehard taai"],
      armen: ["armen-B", "Zwaaiarm", "Voor het vechten, en vooral voor het zwaaien erna.", "gehard woest"],
      benen: ["benen-B", "Scheenplaten van het Zand", "Er zit zand in dat er nooit meer uit gaat.", "gehard adem"],
      mantel: ["", "Mantel van de Ereronde", "Lang genoeg om te wapperen, kort genoeg om niet te struikelen.", "ontzag adem"],
      sieraad: ["", "Lauwerbanden", "Eigenlijk is het laurier. De kok wilde hem terug.", "ontzag taai"],
    },
    los: [
      ["marktmes", "wapen", "zwaard-C", "Mes van de Marktmeester", "Snijdt kaas, touw en slechte afspraken door.", "scherp bloed", { id: "pugio" }],
      ["volksgooi", "afstand", "plumbata", "De Volle Tribune", "Wat het publiek gooide, raapte iemand op. En maakte er punten aan.", "koker vurig"],
      ["zandlopers", "schoenen", "", "Zandlopers", "Gemaakt om achteruit te lopen en er toch goed uit te zien.", "adem vlug", { id: "sandalen" }],
    ],
    legende: ["duimvandekeizer", "sieraad", "", "De Duim van de Keizer", "Een gouden duim aan een ketting. Hij wijst omhoog. Meestal.", "applaus ontzag=4 taai=10", { id: "beide" }],
  }),
  vondst("castellum", 3, {
    set: { id: "adelaar", naam: "Het Verloren Legioen", stof: "adelaar", verf: ["#8a2a2e", "#f2c84a", "zon"], tekst: "Drie legioenen gingen het bos in en kwamen er niet uit. Hun spullen soms wel.", bonus: {
      2: { aanpassingen: [stat("hp", 3)] }, 4: { aanpassingen: [stat("blok", -0.01), doet("verdedig", { kost: 0.8 })] }, 6: { mods: "kaatser=2" }, 8: { mods: "onverzettelijk" } } },
    stukken: {
      wapen: ["zwaard-A", "Zwaard van het Negentiende", "Het nummer is weggevijld. Je voelt het nog als je erover wrijft.", "vlug taai"],
      schild: ["schild-B", "Muur van Varus", "Hij hield alles tegen. Alleen de regen niet, en het bos.", "adem gehard"],
      helm: ["helm-A", "Helm van de Vaandrig", "Er zit een deuk in de vorm van een boomtak.", "taai gehard", { id: "galea" }],
      pantser: ["borst-B", "Platen van het Negentiende", "Elke plaat is van een andere man. Samen passen ze.", "gehard taai"],
      armen: ["armen-B", "Arm van de Centurio", "De arm waarmee hij wees. De verkeerde kant op, bleek later.", "gehard taai"],
      benen: ["benen-A", "Marsplaten", "Honderd mijl in drie dagen. De eerste negentig gingen prima.", "adem gehard", { id: "ocreae" }],
      mantel: ["", "Mantel van de Vaandrig", "Hij wikkelde de adelaar erin en liep het moeras in.", "taai ontzag", { kleur: "#8a2a2e" }],
      sieraad: ["", "Zeven medailles", "Voor zeven veldslagen. De achtste gaf geen medaille.", "ontzag taai"],
    },
    los: [
      ["nachtwacht", "wapen", "speer-A", "Speer van de Nachtwacht", "Hij leunde er elke nacht op. Slapen kon hij er ook mee.", "scherp adem"],
      ["torenboog", "afstand", "hoornboog", "Torenboog", "Van de hoogste toren. Wie hem spande, zag het altijd als eerste.", "zuiver koker"],
      ["stormladder", "wapen", "bijl-B", "Stormbijl", "Voor deuren. Alles is een deur als je hard genoeg slaat.", "scherp eersteslag=25"],
    ],
    legende: ["adelaarvanvarus", "helm", "helm-B", "De Adelaar van Varus", "Rome zoekt hem al jaren. Je hebt hem op je hoofd. Zeg er niets over.", "onverzettelijk taai=14 ontzag=3", { stof: "goud" }],
  }),
];
