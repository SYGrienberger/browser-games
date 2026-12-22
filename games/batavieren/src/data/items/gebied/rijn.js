// Gebied 8, over de Rijn: staal met runen, van de vrije Germanen.
import { spullen } from "./bouw.js";

const runen = (id) => ({ id, stof: "runen" });
export const RIJN = spullen("rijn", 8, {
  smid: {
    speer: ["De runen lichten op als het donker is. Handig, tenzij je je wilt verstoppen.", "Hij mist nooit, zegt men. Men is er zelf nooit bij geweest.", "Gesneden uit een boom waar de bliksem omheen ging."],
    zwaard: ["In het blad staat één woord. De smid zegt dat het 'au' betekent.", "Arminius versloeg er drie legioenen mee. Dit is een kopie. Waarschijnlijk.", "Kort, breed en heel persoonlijk."],
    knots: ["Eik met ijzer en runen. Eén tik, en je leest sterren.", "Als je slaat, rommelt het in de verte. Of dat door de hamer komt, weet niemand.", "Uit een heilig bos. Hij is dus eigenlijk geleend."],
    bijl: ["De runen op het blad zeggen: niet aanraken. Te laat.", "Genoemd naar de dondergod. Klinkt ook zo.", "Licht genoeg om te gooien. Doe het niet, je krijgt hem hier nooit terug."],
    helm: ["Een spreuk rondom je hoofd. Zo denk je niets verkeerds.", "Gevonden in het bos waar Varus zijn legioenen verloor. Hij zit verrassend lekker.", "Een beer, van bovenaf gezien."],
    borst: ["Tussen de ringen zitten plaatjes met runen. Elk plaatje is een voorouder.", "Romeins gemaakt, Germaans afgepakt, en daarna verbeterd.", "Mos, wol en leer. In het bos zie je alleen je eigen neus."],
    armen: ["Zilverblauwe ringen. Ze trillen als er iets aankomt.", "Zwarte platen met een raaf op elke schouder.", "Groen en bruin. Vogels gaan erop zitten."],
    benen: ["Met een rune onder elke hak. Je laat spreuken achter in de modder.", "Bliksems op de schenen. Dat maakt ze sneller, zegt iedereen die ze draagt.", "Stroken schors en wol."],
    schild: ["Beschilderd met een zon die nooit ondergaat.", "Er ontbreekt een hoek. Die mist Varus ook.", "Klein en rond, met een oog erop. Het knipoogt."],
  },
  anders: { "speer-A": { look: runen("framea") }, "zwaard-C": { look: runen("seax") }, "borst-A": { look: runen("malien") }, "helm-B": { look: runen("galea") }, "helm-C": { look: { id: "wolf" } } },
  kleren: [
    ["woudhemd", "Woudhemd", "lang", "Rode rand, tegen boze geesten. Tegen gewone mensen helpt je speer."],
    ["woudbroek", "Vrije broek", "ruit", "Er is hier geen Romein die er iets van zegt."],
    ["woudschoen", "Sluipschoenen", { id: "windsels" }, "Zachte zolen. De takken knappen nu ergens anders.", { aanpassingen: [{ kenmerk: "lopen", kost: 0.7 }, { kenmerk: "ren", kost: 0.8 }] }],
    ["wolvenmantel", "Wolvenmantel", "vel", "Je kreeg er de staart gratis bij."],
    ["runenring", "Runenringen", { id: "beide" }, "Drie ringen, drie wensen. De eerste twee zijn al op."],
  ],
});
