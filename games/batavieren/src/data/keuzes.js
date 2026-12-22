// De keuzes in het verhaal (zie VERHAAL.md, hoofdstuk 4 en 6). Je maakt ze na je eerste overwinning
// op iemand; ze blijven bewaard in save.keuzes = { ansgar: "laten", … } en veranderen later wie je
// tegenkomt. De meter Germaan ↔ Romein telt ze op (spel/keuzes.js). Puur: ook voor de server.
//
//   gebied, n     na welk verhaalgevecht
//   vraag         boven de knoppen
//   terug         wie de keuze nog mist (een oude save), krijgt hem in het kamp met deze tekst (geen stem)
//   opties[id]    tekst (knop), schuif (min = Germaan, plus = Romein), na (regels van de verteller),
//                 blijft: true = hij staat niet meer op en loopt niet weg
// Regels in na horen bij stem (van het personage); zonder opname: scripts/nog-inspreken.json.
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
};
