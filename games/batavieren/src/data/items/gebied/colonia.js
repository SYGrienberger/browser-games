// Gebied 9, Colonia: staal met zilver, voor ruiters en lijfwachten.
import { spullen } from "./bouw.js";

const zilver = (id) => ({ id, stof: "zilver" });
export const COLONIA = spullen("colonia", 9, {
  smid: {
    speer: ["Zo mooi gepoetst dat je tegenstander eerst zijn haar goed doet.", "Voor vanaf een paard. Het paard zit er niet bij, dat zijn aparte kosten.", "Vier passen lang. De punt komt een uur eerder aan dan jij."],
    zwaard: ["Zilver langs de goot. Dat snijdt niet beter, maar wel duurder.", "Bewaakte drie keizers. Twee ervan leefden daarna nog best lang.", "Past in een mouw. In Colonia past er veel in een mouw."],
    knots: ["Voor een heer van stand die toch graag slaat.", "Het publiek noemt hem De Toegift.", "Zes ribben, zilver ingelegd. Laat een heel chique deuk achter."],
    bijl: ["Voor optochten. En voor na optochten.", "Eén keer gebruikt per klant.", "Draait mooi in de lucht, zegt de smid. Toch liever vasthouden."],
    helm: ["Met een paardenstaart van een echt, zeer beledigd paard.", "Wie deze draagt, stelt geen vragen. Hij beantwoordt ze ook niet.", "Zeventien lagen linnen. Zelfs je zorgen komen er niet doorheen."],
    borst: ["Elke schub is met de hand gepoetst, door iemand die daar een hekel aan heeft.", "Een borstkas van staal, met spieren erop. Mooier dan die van jou. Sorry.", "Gelijmd linnen, zoals bij Alexander de Grote. Alleen dan nieuw."],
    armen: ["Dun, licht en veel te duur.", "Uit de arena. De vlekken zijn van druivensap, zegt men.", "Linnen banden, strak gewikkeld. Je kunt er ook mee zwaaien naar het publiek."],
    benen: ["Je ziet je eigen tegenstander erin. Handig.", "Hoog tot over de knie. Je loopt wat stijf, maar je rijdt vorstelijk.", "Een nette broek. In Colonia zijn die heel stiekem in de mode."],
    schild: ["Een spiegel met een handvat.", "Met een schorpioen, het teken van de lijfwacht. Hij prikt niet zelf.", "Klein, zilver en vlug. Zoals een zakkenroller."],
  },
  anders: { "speer-B": { look: zilver("framea") }, "zwaard-C": { look: zilver("pugio") } },
  kleren: [
    ["zijdehemd", "Hemd van zijde", "lang", "Van zó ver weg dat niemand weet hoe het gemaakt wordt. Iemand zei: wormen."],
    ["ruiterrok", "Ruiterrok", "rok", "Leren stroken met zilveren knopjes. Rinkelt bij elke stap."],
    ["rijlaars", "Rijlaarzen", { id: "laarzen" }, "Hoog en glimmend. Je paard ziet er slonzig naast uit.", { aanpassingen: [{ kenmerk: "ren", kost: 0.75 }] }],
    ["purpermantel", "Purperen mantel", "mantel", "Gemaakt van tienduizend zeeslakken. Ze vroegen er niets voor terug."],
    ["ridderring", "Ring van een prefect", { id: "beide" }, "Goud, met jouw zegel. Er staat een paard op. Het lijkt meer een hond."],
  ],
});
