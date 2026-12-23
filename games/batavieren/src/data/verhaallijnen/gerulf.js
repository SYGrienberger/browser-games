// De verhaallijn van Gerulf: iets terugbrengen is moeilijker dan het stelen (velden: data/verhaallijnen.js).
import { boef } from "./bouw.js";

const maat = (n, h, b, w) => boef(n, "Reed vroeger met Gerulf", [2, 1, 1, 1], h, b, { boven: ["mouwloos", "#3a4a2a", "#2e2a24"], onder: ["broek", "#3a3226"], helm: "kap", mantel: ["vel"] }, w);
const eenoog = maat("Eenoog Evert", ["lang", "#4a3a2a"], "ruig", "bijl"), snorre = maat("Vette Snorre", ["kaal", "#4a3a2a"], "snor", "knots");
const molenaar = boef("Molenaar Folkert", "Mist al negen jaar een bel", [1, 2, 2, 2], ["kort", "#e8c060"], "ruig", { boven: ["lang", "#e4dcc6", "#8a6a4a"], onder: ["broek", "#6a5a3a"] }, "hamer");
const weduwe = boef("Weduwe Geertrui", "Heeft een riek, en gelijk", [1, 1, 1, 1], ["vlecht", "#b8b4ae"], "geen", { boven: ["lang", "#2e2a24", "#6a6a6a"], onder: ["ruit", "#3a3a3a"] }, "hasta");
const nieuwe = boef("Halfdan de Jonge", "De nieuwe Wolfshoofd", [2, 2, 0, 2], ["opgeschoren", "#c08040"], "kort", { boven: ["mouwloos", "#3a3a3a", "#8a1e24"], onder: ["broek", "#2e2a24"], pantser: "leer", mantel: ["vel"] }, "bijl", "rond");

export const GERULF_LIJN = {
  gerulf: {
    naam: "De bel van Folkert",
    aandenken: { naam: "De beste hoed", tekst: "Van Decimus teruggewonnen, met dobbelen. Of zo. Vraag niet door.", icoon: "hoed", doet: "+3 kracht", aanpassingen: [{ stat: "kracht", plus: 3 }] },
    delen: [
      { naam: "Oude vrienden", bg: "/bg/rovershol.webp",
        tekst: "\"Ik stal ooit een bel. Uit een heel klein dorp. Ik hoor hem 's nachts nog. Mijn oude mannen hebben hem. Ik ga hem halen. Ja. Lach maar.\"",
        ploeg: (nr) => [eenoog(nr, 1.0), snorre(nr, 0.95)],
        intro: ["In het hol hangt een bronzen bel aan een touw. Ze gebruiken hem om te zeggen dat het eten klaar is.", "\"Gerulf!\" roept Eenoog. \"Kom je weer bij ons? Of kom je iets stelen?\"", "\"Iets stelen. Voor het laatst. En ik breng het terug, dus eigenlijk telt het niet.\""],
        klaar: ["De bel is zwaarder dan hij eruitziet. Gerulf draagt hem op zijn rug, en bij elke stap zegt hij: bom.", "\"Ik was negen jaar jonger toen ik hem de andere kant op droeg. En een stuk lichter van binnen. Nee. Andersom.\""] },
      { naam: "Een warm welkom", bg: "/bg/dorpje.webp",
        tekst: "\"Nu het moeilijke stuk. Terugbrengen. Ik klop aan, ik zeg sorry, we gaan weg. Wat kan er misgaan? Ga toch maar mee.\"",
        ploeg: (nr) => [molenaar(nr, 1.06), weduwe(nr, 0.85, { beh: 1 })],
        intro: ["In het dorp gaat elke deur dicht. Behalve twee. Daar komen mensen uit met een hamer en een riek.", "\"DE BELLENDIEF!\" roept de molenaar. \"Hij komt ook de rest nog halen!\"", "\"Nee! Andersom! Ik breng hem… au! Ik breng hem térug!\""],
        klaar: ["Pas als iedereen op de grond zit, ziet de molenaar wat er op de rug van Gerulf hangt. Het wordt heel stil. Dan zegt de bel nog één keer bom.", "\"Sorry. Zo. Dat was het. Dat was het hele woord.\""] },
      { naam: "De nieuwe Wolfshoofd", bg: "/bg/dorp-hek.webp",
        tekst: "\"Mijn oude bende heeft een nieuwe baas. En die komt vannacht een bel halen. Uit een heel klein dorp. Raad eens wie dat hem geleerd heeft.\"",
        ploeg: (nr) => [nieuwe(nr, 1.27, { kracht: 1 }), eenoog(nr, 0.94)],
        intro: ["De bel luidt. Midden in de nacht. In de poort staat een jongen met een wolvenvel om. Het is dat van Gerulf.", "\"Oude man,\" zegt Halfdan. \"Jij zei altijd: neem alles. Wees blij. Ik heb geluisterd.\"", "\"Ik zei zoveel. Achter mij, jij. Niet jij, Halfdan. De molenaar.\""],
        klaar: ["De jongen geeft het vel terug. Gerulf hangt het om zijn schouders, kijkt er even naar, en geeft het aan de weduwe. Voor de kou. Ze zegt niets, maar ze zet een bord voor hem neer.", "\"Ze hebben me te eten gevraagd. Aan een tafel. Ik heb niets meegenomen. Voel maar in mijn zakken!\""] },
    ],
  },
};
