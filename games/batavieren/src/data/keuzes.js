// De keuzes in het verhaal (zie VERHAAL.md, hoofdstuk 4 en 6). Je maakt ze na je eerste overwinning
// op iemand; ze blijven bewaard in save.keuzes = { ansgar: "laten", … } en veranderen later wie je
// tegenkomt. De meter Germaan ↔ Romein telt ze op (spel/keuzes.js). Puur: ook voor de server.
//
//   gebied, n     na welk verhaalgevecht
//   vraag         boven de knoppen
//   terug         wie de keuze nog mist (een oude save), krijgt hem in het kamp met deze tekst (geen stem)
//   opties[id]    tekst (knop), schuif (min = Germaan, plus = Romein; weggelaten: niet over je volk, dan ook geen
//                 meter in beeld), goud (sestertii die je ervoor krijgt), na (regels van de verteller), blijft: true = hij staat niet meer op en loopt niet weg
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
};
