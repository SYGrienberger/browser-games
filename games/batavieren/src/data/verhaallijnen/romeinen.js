// De verhaallijnen van Titus en Felix (velden: data/verhaallijnen.js).
import { boef, gast } from "./bouw.js";

const koerier = boef("Snelle Sabinus", "Bezorgt niet alles", [4, 2, 0, 0], ["kort", "#2e2624"], "sik", { boven: ["tuniek", "#c9b48e", "#8a3a3a"], onder: ["lendendoek", "#8a3a3a"], mantel: ["mantel", "#8a3a3a"] }, "pugio");
const heler = boef("Bulla", "Koopt brieven per pond", [5, 1, 2, 2], ["kaal", "#2e2624"], "ruig", { boven: ["mouwloos", "#4a3a5a", "#c9b48e"], onder: ["broek", "#3a3226"] }, "knots");
const tolman = boef("Tolman Titius", "Rekent per voet", [3, 1, 2, 1], ["kalend", "#5a4a3a"], "snor", { boven: ["lang", "#6a2a3a", "#e8b830"], onder: ["broek", "#3a3a3a"], helm: "brons" }, "hasta", "rond");
const tolhulp = boef("Kleine Mucius", "Telt voeten", [2, 0, 0, 1], ["warrig", "#8a5a30"], "geen", { boven: ["mouwloos", "#6a2a3a", "#3a3a3a"], onder: ["broek", "#4a3a2a"] }, "pugio");
const tolknecht = boef("Mucius", "Houdt de slagboom vast", [2, 2, 1, 2], ["warrig", "#8a5a30"], "geen", { boven: ["mouwloos", "#6a2a3a", "#3a3a3a"], onder: ["broek", "#4a3a2a"] }, "hamer");
const karrover = (n, h) => boef(n, "Rooft karren leeg", [1, 1, 1, 1], h, "ruig", { boven: ["mouwloos", "#5a4a3a", "#2e2a24"], onder: ["broek", "#3a3226"], helm: "kap" }, "bijl");
const livia = gast(boef("Moeder Livia", "De moeder van Titus", [4, 0, 2, 1], ["vlecht", "#b8b4ae"], "geen", { boven: ["lang", "#8a3a3a", "#e4dcc6"], onder: ["ruit", "#c9b48e"] }, "knots"));

const schrijver = boef("Schrijver Nepos", "Beheert de post, zegt hij", [3, 1, 1, 0], ["kalend", "#5a3a24"], "geen", { boven: ["lang", "#e4dcc6", "#6a2a3a"], onder: ["lendendoek", "#6a2a3a"] }, "pugio");
const sjouwer = boef("Grote Gallus", "Tilt de postzakken", [5, 2, 2, 2], ["kort", "#1e1a18"], "stoppel", { boven: ["mouwloos", "#8a6a2a", "#3a2a1a"], onder: ["broek", "#4a3a2a"] }, "hamer");
const werver = boef("Werver Porcius", "Kocht jongens voor het leger", [4, 1, 2, 1], ["krullen", "#4a3a2a"], "sik", { boven: ["tuniek", "#b8323a", "#e8b830"], onder: ["lendendoek", "#c9b48e"], pantser: "leer" }, "gladius", "scutum");
const knecht = boef("Tubero", "Draagt het kasboek", [2, 0, 1, 1], ["warrig", "#c08040"], "geen", { boven: ["tuniek", "#8a8a7a", "#3a3a3a"], onder: ["broek", "#3a3a3a"] }, "knots");
const inner = boef("Inner Crassus", "Haalt schulden op, en meer", [3, 2, 1, 2], ["opgeschoren", "#2e2624"], "kort", { boven: ["tuniek", "#2e3a5a", "#c0c0c0"], onder: ["lendendoek", "#c9b48e"], pantser: "malien", helm: "galea" }, "spatha", "scutum");
const hulpje = boef("Kleine Crassus", "Zijn neef, moet het leren", [3, 1, 0, 0], ["kort", "#2e2624"], "geen", { boven: ["tuniek", "#2e3a5a", "#c0c0c0"], onder: ["lendendoek", "#c9b48e"] }, "gladius");

export const ROMEINSE_LIJNEN = {
  titus: {
    naam: "Een stukje zee",
    aandenken: { naam: "Een potje zee", tekst: "Er zit een schelpje in, en een etiket: voor onderweg.", icoon: "potje", doet: "+10 uithouding", aanpassingen: [{ stat: "sta", plus: 10 }] },
    delen: [
      { naam: "De brief van thuis", bg: "/bg/castellum-kamp.webp",
        tekst: "\"Ik krijg al drie weken geen post meer. Mijn moeder slaat nooit een week over. Nooit. Ga je mee naar de koerier?\"",
        ploeg: (nr) => [koerier(nr, 1.09, { beh: 2 }), heler(nr, 1.17)],
        intro: ["Achter de stallen telt de koerier zijn geld. Naast hem staat een zak vol brieven, en alle zegels zijn open.", "\"Dat is haar handschrift. Dat is háár handschrift! Er zit nog meel aan!\""],
        klaar: ["In de zak zitten drie brieven voor Titus. Hij leest ze staand, met zijn helm nog op.", "\"Ze komt hierheen. Lopend. Ze is al onderweg! Met een kar! Ze schrijft: schrik niet.\""] },
      { naam: "Moeder onderweg", bg: "/bg/bosrand.webp",
        tekst: "\"Ze had er gisteren al moeten zijn. Er zijn rovers op die weg. Ze is maar klein. Nou ja. Breed. Maar klein.\"",
        ploeg: (nr) => [karrover("Drikus", ["lang", "#3a2a1a"])(nr, 1.04), karrover("Lange Joris", ["warrig", "#c08040"])(nr, 0.94), karrover("Teun", ["kaal", "#3a2a1a"])(nr, 0.65)],
        gasten: (nr) => [livia(nr, 0.5)],
        intro: ["Op de weg staat een kar vol meel. Eronder ligt een rover. Erop staat een kleine vrouw met een deegroller.", "\"MAM!\"", "\"Titus,\" zegt ze. \"Je bent mager. Wie zijn deze heren, en waar is je sjaal?\""],
        klaar: ["Moeder Livia veegt haar deegroller af. Ze kijkt jou lang aan. Dan geeft ze je een brood zo groot als een schild. \"Jij hielp hem overeind,\" zegt ze. \"Eet.\"", "\"Mam, dit is mijn vriend. Dit is de vriend uit de brieven.\""] },
      { naam: "Naar de zee", bg: "/bg/kust-duinen.webp",
        tekst: "\"Ze is er. Ze is er echt. En ze heeft nog nooit de zee gezien. Eén dag, meer vraag ik niet. Ga je mee?\"",
        ploeg: (nr) => [tolman(nr, 1.1, { kracht: 1 }), tolknecht(nr, 1.0), tolhulp(nr, 0.5)],
        gasten: (nr) => [livia(nr, 0.35)],
        intro: ["Tussen de duinen ligt een slagboom. Je hoort de zee al. Een man met een lijst houdt zijn hand op.", "\"Zee kijken is tien sestertii,\" zegt hij. \"Per oog.\"", "\"Meneer. Ze heeft hier haar hele leven op gewacht. Ga opzij. Alstublieft. Nu.\""],
        klaar: ["Moeder Livia loopt het laatste duin op. Ze staat daar heel lang. \"O,\" zegt ze. \"Hij beweegt.\" Dan pakt ze de hand van Titus, en die van jou.", "\"Ze huilt. Dat is goed. Dat doet ze ook bij grote broden. Hier. Ik heb voor jou ook een potje gevuld.\""] },
    ],
  },
  felix: {
    naam: "Post voor Felix",
    aandenken: { naam: "De eenendertigste brief", tekst: "Hij is aan jou. Er staat: bedankt dat je mijn naam riep.", icoon: "brief", doet: "+2 behendigheid", aanpassingen: [{ stat: "beh", plus: 2 }] },
    delen: [
      { naam: "Echte post", bg: "/bg/castellum-hoofdkwartier.webp",
        tekst: "\"Ik vond een leeg zegel op de grond. Mijn naam stond erop. En ik had het níét zelf geschreven. Wil je even mee? Ik durf niet te kijken.\"",
        ploeg: (nr) => [schrijver(nr, 0.91, { beh: 1 }), sjouwer(nr, 1.3)],
        intro: ["In het hok van de post ruikt het naar was en naar munten. Schrijver Nepos schuift snel een kist dicht met zijn voet.", "\"Goedemiddag. Is er iets voor Felix? Nee, hè? Zeg maar nee. Dan ga ik weer.\"", "Achter Nepos valt de kist om. Er rollen brieven uit. Heel veel brieven."],
        klaar: ["Er zijn er dertig. Allemaal voor Felix. Uit elke brief is het geld gehaald. De woorden lieten ze zitten.", "\"Van mijn moeder. Ze denkt… ze vraagt in elke brief of ik nog leef. Dertig keer.\""] },
      { naam: "De prijs van een ezel", bg: "/bg/stad1.webp",
        tekst: "\"In de brieven staat dat er nooit een ezel was. Er was een werver met een kasboek. Ik wil dat boek zien. Jij mag vooraan lopen.\"",
        ploeg: (nr) => [werver(nr, 1.27, { charisma: 4 }), knecht(nr, 0.99)],
        intro: ["Werver Porcius eet een gans, alleen, aan een tafel voor tien. Zijn kasboek ligt naast de saus.", "\"Felix! De jongen van de ezel! Wat ben je… wat ben je nog hier!\" zegt hij.", "\"Ik ben ook verbaasd. Mag ik even in uw boek kijken? Het gaat over mij.\""],
        klaar: ["Onder de vette vingers staat het: zoon Felix, meegenomen voor de belasting. Ouders huilden. Ezel beloofd, niet geleverd.", "\"Ze hebben me niet verkocht. Ze hebben me niet verkocht! Er was niet eens een ezel!\""] },
      { naam: "Niet weglopen", bg: "/bg/venen-boerderij.webp",
        tekst: "\"Er staan mannen op de boerderij van mijn ouders. Ze nemen alles mee. Ik ga erheen. Ik loop voorop. Loop jij dan wel heel dicht achter mij?\"",
        ploeg: (nr) => [inner(nr, 1.27), hulpje(nr, 0.89)],
        intro: ["Op het erf laden twee mannen een bed op een kar. Er zit nog iemand in: een oude vrouw met haar armen over elkaar.", "\"Aan de kant, soldaatje,\" zegt Inner Crassus. Iedereen kijkt naar Felix. Felix kijkt naar de weg terug.", "\"Nee. Ik blijf hier. Zet dat bed neer.\""],
        klaar: ["Zijn moeder klimt van de kar. Ze raakt zijn gezicht aan, alsof ze leest. In de stal balkt iets. \"Die is van jou,\" zegt zijn vader. \"We hebben ervoor gespaard.\"", "\"Een ezel. Ik heb een ezel. En ik ben niet weggerend. Heb je het gezien? Zeg dat je het gezien hebt!\""] },
    ],
  },
};
