// De keuzes in het verhaal (zie VERHAAL.md, hoofdstuk 4 en 6). Je maakt ze na je eerste overwinning
// op iemand; ze blijven bewaard in save.keuzes = { ansgar: "laten", … } en veranderen later wie je
// tegenkomt. De meter Germaan ↔ Romein telt ze op (spel/keuzes.js). Puur: ook voor de server.
//
//   gebied, n     na welk verhaalgevecht
//   wie(save)     (optioneel) over wie het gaat; vraag, terug en na zijn dan { [wie]: … } (tekstVan leest ze)
//   vraag         boven de knoppen
//   terug         wie de keuze nog mist (een oude save), krijgt hem in het kamp met deze tekst (geen stem)
//   opties[id]    tekst (knop), schuif (min = Germaan, plus = Romein; weggelaten: niet over je volk, dan ook geen
//                 meter in beeld), goud (sestertii die je ervoor krijgt), na (regels van de verteller), blijft: true = hij staat niet meer op en loopt niet weg
// Regels in na horen bij stem (van het personage); zonder opname: scripts/nog-inspreken.json.
import { dief } from "./makkers.js";
import { KEUZES_4_6 } from "./keuzes/noord.js";
import { KEUZES_7_9 } from "./keuzes/overrijn.js";

export const KEUZES = {
  hrodulf: {
    gebied: "woud", n: 0, vraag: "Wat doe je met Hrodulf?",
    terug: "Je denkt terug aan Kale Hrodulf, naakt en rillend tussen de bomen. Zijn eigen lompen lagen nog in de struiken.",
    opties: {
      lompen: { tekst: "Geef hem zijn lompen terug", schuif: -5, na: ["\"Hm. Voor een naakte man ben je best fatsoenlijk.\"", "Hij rent het bos in, struikelend over zijn eigen lompen."] },
      naakt: { tekst: "Laat hem naakt lopen", schuif: 5, na: ["Dan rent hij het bos in. Kaler dan ooit."] },
    },
  },
  ansgar: {
    gebied: "woud", n: 1, vraag: "Wat doe je met Ansgar?",
    terug: "Je denkt terug aan Ansgar de Stroper, met die haas in zijn strik. Stropen mag niet van Rome.",
    opties: {
      laten: { tekst: "Laat hem de haas houden", schuif: -10, na: ["\"Dat vergeet ik niet, Batavier. Een stroper vergeet nooit een spoor.\""] },
      wacht: { tekst: "Breng hem naar de Romeinse wacht", schuif: 10, na: ["\"Eerst was het bos van niemand. Nu is het van de keizer. En die lust niet eens haas.\"", "De wacht neemt hem mee. De haas houden ze zelf."] },
    },
  },
  lucius: {
    gebied: "woud", n: 2, vraag: "Wat doe je met Lucius?",
    terug: "Je denkt terug aan Lucius de Deserteur bij zijn vuurtje. Niemand mocht hem gezien hebben.",
    opties: {
      laten: { tekst: "Laat hem gaan", schuif: -10, na: ["\"Ga je me niet aangeven? Dan ben jij een betere man dan mijn centurio.\""] },
      aangeven: { tekst: "Geef hem aan", schuif: 10, na: ["\"Jij had me niet gezien. Dat was alles wat ik vroeg.\"", "Soldaten voeren hem af. Zijn gedeukte schild blijft bij het vuurtje liggen."] },
    },
  },
  gerulf: {
    gebied: "woud", n: 3, vraag: "Wat doe je met Gerulf?",
    terug: "Je denkt terug aan Gerulf Wolfshoofd, op zijn knieën tussen de oude eiken. Hij wachtte op jouw laatste klap.",
    opties: {
      laten: { tekst: "Laat hem gaan", schuif: -10, na: ["\"Genade? In dit bos? Daar krijgt een van ons nog spijt van.\"", "Gerulf strompelt weg tussen de eiken. Hij kijkt nog één keer om."] },
      afmaken: { tekst: "Maak hem af", schuif: 10, blijft: true, na: ["Eén klap. De struikrovers hebben geen hoofdman meer."] },
    },
  },
  titus: {
    gebied: "noviomagus", n: 0, vraag: "Het publiek wil bloed. Wat doe je met Titus?",
    terug: "Je denkt terug aan Titus de Rekruut, trillend in het zand. Het publiek riep om bloed, en iedereen keek naar jou.",
    opties: {
      sparen: { tekst: "Help hem overeind", schuif: 10, na: ["\"Ik leef nog? Ik leef nog! Dit vergeet ik nooit, Batavier.\""] },
      doden: { tekst: "Geef het publiek zijn bloed", schuif: -10, blijft: true, na: ["\"Zeg tegen mijn moeder… dat het brood goed gelukt is.\"", "Het publiek juicht. Jij hoort het nauwelijks."] },
    },
  },
  gaius: {
    gebied: "noviomagus", n: 1, vraag: "Gaius biedt je veertig sestertii als jij zegt dat hij won.",
    terug: "Je denkt terug aan Gaius Ferox en zijn beurs. Veertig sestertii, als jij zei dat hij gewonnen had.",
    opties: {
      zilver: { tekst: "Neem het zilver", goud: 40, na: ["Je laat je langzaam in het zand zakken. Zo'n slechte val zag de arena nog nooit.", "Het publiek fluit. Niemand gelooft het. Maar het zilver is echt."] },
      weiger: { tekst: "Weiger", goud: 0, na: ["\"Een eerlijke vechter. Daar kan ik niet op rekenen, en ik reken op alles.\""] },
    },
  },
  varro: {
    gebied: "noviomagus", n: 2, vraag: "Wat doe je met Marcus Varro?",
    terug: "Je denkt terug aan Centurio Marcus Varro in het zand. Hij spuugde voor je voeten, en het publiek wachtte op jou.",
    opties: {
      verneder: { tekst: "Zet je voet op zijn helm", schuif: -10, blijft: true, na: ["Je zet je voet op zijn helm. De Bataven op de achterste rij juichen het hardst.", "\"Geniet ervan, Batavier. Ik onthoud gezichten.\""] },
      respect: { tekst: "Groet hem als een soldaat", schuif: 10, na: ["\"Je vecht als een Romein, Batavier. Dat bedoel ik als compliment.\""] },
    },
  },
  dief: {
    gebied: "castellum", n: 1, wie: dief,
    vraag: { gerulf: "De wacht komt eraan. Wat doe je met Gerulf?", tammo: "De wacht komt eraan. Wat doe je met Tammo?" },
    terug: { gerulf: "Je denkt terug aan die nacht achter de tenten. Gerulf, met vier zwaarden in een paardendeken, en de wacht om de hoek.", tammo: "Je denkt terug aan die nacht achter de tenten. Tammo, met vier zwaarden in een paardendeken, en de wacht om de hoek." },
    opties: {
      dekken: { tekst: "Dek hem: jij zag niets", schuif: -10, na: {
        gerulf: ["\"Je liet me lopen in het bos. En nu weer. Dan ben je gek, of een broeder.\"", "De wacht loopt door. De volgende ochtend liggen de zwaarden aan de overkant van de rivier."],
        tammo: ["\"Dank je. Mijn moeder gaat een geit voor je offeren. Onze enige geit.\"", "De wacht loopt door. De volgende ochtend liggen de zwaarden aan de overkant van de rivier."] } },
      verraden: { tekst: "Roep de wacht", schuif: 10, na: {
        gerulf: ["\"Genade in het bos, verraad in het kamp. Jij moet echt eens kiezen, Batavier.\"", "Ze voeren Gerulf af in ketens. Naar de mijnen in het Hoogland, zegt de wacht.", "Op zijn plek slaapt nu Ebbo. Hij zegt niet veel. Eigenlijk zegt hij niets."],
        tammo: ["\"Ik had het jou nog willen vertellen. Jou, van iedereen.\"", "De wacht neemt Tammo mee. Hij kijkt niet meer om.", "Op zijn plek slaapt nu Ebbo. Hij zegt niet veel. Eigenlijk zegt hij niets."] } },
    },
  },
  odo: {
    gebied: "castellum", n: 2, vraag: "Wat doe je met Odo?",
    terug: "Je denkt terug aan Odo bij de achterpoort, met zijn bundel onder zijn arm. Hij wilde weg, de nacht voor de eed.",
    opties: {
      helpen: { tekst: "Schuif de grendel open", schuif: -10, na: ["\"Kom mee! Nee? Dan onthoud ik je gezicht. Voor later.\"", "Hij rent de mist in, naar de Venen. Daar zitten ze, zeggen ze: de mannen die niet buigen."] },
      melden: { tekst: "Haal de drilmeester", schuif: 10, na: ["\"Jij? Een Bataaf? Ik dacht dat wij elkaar niet aangaven.\"", "\"Voor de eed is weglopen geen desertie, rekruut. Alleen dom. Een maand latrines.\""] },
    },
  },
  ...KEUZES_4_6, ...KEUZES_7_9,
};
