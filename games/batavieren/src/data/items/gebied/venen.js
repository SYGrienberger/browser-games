// Gebied 4, de Venen: moerasijzer. Zwart, taai en altijd een beetje nat.
import { spullen } from "./bouw.js";

const veen = (id) => ({ id, stof: "veen" });
export const VENEN = spullen("venen", 4, {
  smid: {
    speer: ["Een lange piek waarmee je eerst voelt of de grond er nog is. Daarna pas prik je.", "Zwaar, breed en vies. Wat hij vasthoudt, laat hij niet los.", "Dun genoeg voor een paling. Een Romein is een stuk dikker."],
    zwaard: ["Het lag honderd jaar in het veen, zegt de smid. Hij bedoelt: sinds dinsdag.", "Lang en zwart. In de mist ziet niemand hem aankomen, ook jij niet altijd.", "Snijdt riet, touw en gesprekken af."],
    knots: ["Eikenhout uit het veen wordt hard als steen. En weegt ook zoveel.", "Een boomstronk met een steel. De boom was er zelf ook niet blij mee.", "Vier ribben van moerasijzer. Maakt een geluid als een natte klap, want dat is het."],
    bijl: ["Voor hout, voor ijs, en voor wie op jouw plank staat.", "Steekt turf en hakt schilden. Vaak op dezelfde dag.", "Klein, snel, en meestal kwijt in de modder."],
    helm: ["Zwart ijzer met een randje mos. Het mos is gratis.", "Er zat al eens een hoofd in. De smid heeft hem goed uitgespoeld.", "Warm, zacht, en hij groeit nog."],
    borst: ["Ringetjes van moerasijzer. Roesten doen ze niet meer: dat hebben ze al gehad.", "Zware platen. Val er niet mee van het vlonder.", "Vilt van drie schapen en een heleboel geduld."],
    armen: ["Zwarte platen, met leer erachter. Ze piepen alleen als je sluipt.", "Van schouder tot pols. Muggen komen er niet doorheen.", "Dik vilt. Zuigt klappen op, en helaas ook water."],
    benen: ["Hoog genoeg voor de meeste plassen. Niet voor alle.", "Scheenplaten tegen slangen, stronken en schoppen.", "Vilt om je kuiten. Je soppende stappen klinken er deftiger door."],
    schild: ["Hout met een zwarte knop. Drijft, als het moet.", "Groot genoeg om als vlonder te gebruiken. Dat is getest.", "Klein en rond. Ook handig als pannenkoekenpan."],
  },
  anders: { "zwaard-C": { look: veen("pugio") }, "borst-A": { look: veen("malien") }, "speer-C": { look: veen("framea") }, "knots-B": { look: veen("knuppel") } },
  kleren: [
    ["veentrui", "Turfstekerstrui", "lang", "Bruin. Hij was ooit wit, maar daar praat niemand over."],
    ["veenbroek", "Waadbroek", "broek", "Ingevet met schapenvet. Water blijft buiten, vrienden ook."],
    ["veenlaars", "Vlonderlaarzen", { id: "laarzen" }, "Altijd twee links verkocht. Hij heeft er nog tien.", { aanpassingen: [{ kenmerk: "ren", kost: 0.8 }] }],
    ["mistmantel", "Mistmantel", "mantel", "Grijs als de ochtend. Je makkers struikelen over je."],
    ["amberkralen", "Blauwe kralen", { id: "torques" }, "Veenboeren dragen ze tegen dwaallichten. Het helpt niet, maar het staat goed."],
  ],
});
