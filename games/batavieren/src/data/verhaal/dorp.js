// Gebied 5, Het brandende dorp (VERHAAL.md, gebied 5). Rome straft een dorp, en het blijkt het jouwe. Na Wido komt
// je geheugen terug: Brinno roept je naam. Hoe een scène werkt: data/gebied/scene.js. Keuzes: data/keuzes/noord.js.
import { MENSEN } from "../mensen.js";
import { vechter } from "../gebied/niveau.js";

const { pomponius, wido, flavius, adalbert, saturninus } = MENSEN;

export const DORP = {
  lijst: [
    {
      ...pomponius, titel: "Plundert het liefst wat al brandt", ...vechter(5, 1.08, { charisma: 1, loon: 1.25 }), uitrusting: { ...pomponius.uitrusting, afstand: { id: "brandpot", munitie: 3 } },
      intro: ["Uit een brandende schuur komt gelach. Pomponius de Hyena laadt een kar vol: potten, dekens, een wieg.", "\"Straf is straf, Bataaf. En wat overblijft, is van mij.\"", "\"Wil je die wieg terug? Kom hem dan halen.\""],
      na: ["\"Neem de kar maar. De wieg kraakte toch.\""],
    },
    {
      ...wido, titel: "De dorpssmid", ...vechter(5, 0.92, { kracht: 1, beh: -1 }),
      intro: ["In de deur van de smidse staat een man met een hamer. Hij is bang. Hij blijft staan.", "\"Dit is de smidse van mijn meester. Die brandt niet. Niet zolang ik hier sta.\""],
      na: ["\"Stop. Stop! Die armband. Laat zien.\""],
    },
    {
      // wie je tegenkomt, hangt af van wat je met het bevel deed (voor een oude of lege save: je eigen eenheid)
      wie: (save) => (save.keuzes?.bevel === "uitvoeren" ? "adalbert" : "flavius"),
      of: {
        flavius: {
          ...flavius, titel: "Soldaat uit je eigen eenheid", ...vechter(5, 1.1, { schild: "scutum" }),
          intro: ["Achter het dorp sluipen mensen door een gat in het hek. Kinderen, geiten, een grootvader op een deur.", "\"Halt! Ik zie dat wel. Ik moet dit melden. Dat snap je toch?\"", "\"We eten uit dezelfde pan. Dwing me niet.\""],
          na: ["\"Ik zeg wat ik zag. Dat is mijn werk.\""],
        },
        adalbert: {
          ...adalbert, titel: "Een jongen met een hooivork", ...vechter(5, 1.1, { beh: 2 }),
          intro: ["Er blijft één jongen staan. Hij is hooguit zestien. Zijn hooivork trilt.", "\"Dit is ons dorp! Ga weg! Ga weg, of ik prik!\""],
          na: ["\"Ik kan niet meer. Doe het dan maar.\""],
        },
      },
    },
    {
      ...saturninus, titel: "Tribuun van Rome", baas: true, ...vechter(5, 1.36, { schild: "scutum", pantser: 1, charisma: 5, loon: 2.4 }),
      // gered: Pullo vertelde het. Dan vecht de tribuun eerlijk, zonder zijn trucs
      pas: (save, T) => ({
        ...(save.keuzes?.pullo === "dragen" ? { stats: { ...T.stats, hp: Math.round(T.stats.hp * 0.94), beh: T.stats.beh - 1 } } : {}),
        ...(save.keuzes?.adalbert === "weigeren" ? { intro: T.anderIntro } : {}),        // dan is er geen smidseproef
      }),
      fases: [{ onder: 0.4, naam: "DISCIPLINE", tekst: "Saturninus trekt zijn helm recht. \"Dit was de les. Nu komt de straf.\"", stats: { kracht: 2 }, vaardigheden: ["brul"], brein: "woest" }],
      intro: ["De smidse van je vader. De tribuun drukt je een fakkel in de hand. De hele eenheid kijkt.", "\"Je bent een soldaat van Rome, of je bent de zoon van een smid. Steek hem aan.\"", "Je steekt hem niet aan.", "\"Dan leer ik je discipline. Persoonlijk.\""],
      anderIntro: ["De tribuun gooit zijn mantel af. De hele eenheid maakt een kring, zonder dat iemand het zegt.", "\"Ik vroeg om één dode. Nu worden het er twee. Jij eerst.\""],
    },
  ],

  aankomst: [
    "Je ziet het dorp niet. Je ziet de rook. Een dikke, zwarte streep boven de bomen.",
    { op: "varro", x: 120 }, "varro: Dit dorp gaf opstandelingen te eten. Dus Rome geeft dit dorp te weten.",
    { als: { varro: "respect" }, dan: ["varro: Jij krijgt de achterkant. Ik vertrouw je. Maak er geen dwaas van mij."], anders: ["varro: Jij blijft waar ik je kan zien. Ik ken jou."] },
    { op: "saturninus", x: 215 }, "saturninus: Septimius Saturninus, tribuun. Ik wil as zien. En daarna een verslag over as.",
    { af: ["saturninus", "varro"] },
    "Je kent hier de weg. Je weet waar de put is, zonder te kijken. Je weet dat de derde tree kraakt.",
    "Hoe weet je dat?",
  ],

  na: {
    0: [
      "Je zet de wieg terug. In het hout heeft iemand een paardje gesneden. Je weet hoe dat paardje heet.",
      "Paardje. Het heet gewoon Paardje. Waarom weet je dat?",
    ],
    1: [
      { staat: "b" },
      "b/borst: Dit is smeedwerk van Hartwig. Hij maakte er maar twee. Een voor zijn vrouw. En een voor…",
      "Achter het hek, tussen de rook, staat een man met een litteken op zijn wang.",
      { op: "brinno", x: 190, gewapend: true, ms: 1300 }, "brinno: Zoon van Hartwig!",
      "En dan is alles er. In één keer. De smidse. Je vader. De opstand. Brinno naast je, op de wal.",
      "Dit is jouw dorp. Je bent een opstandeling. En je draagt het ijzer van Rome.",
      { af: "brinno" }, "b: Je vader is dood. Vorig jaar al. Hij smeedde speren tot de laatste dag.",
      "Drie passen achter je staat tribuun Saturninus. Hij heeft het ook gehoord. Hij schrijft het op.",
      { op: "saturninus", x: 200 }, "saturninus: Interessant. Heel interessant. Alle huizen leeg, en dan in brand. Dat is het bevel, soldaat.",
      { af: "saturninus" },
      { kies: "bevel", bij: { uitvoeren: [], ontsnappen: [] } },
    ],
    2: [
      { als: { bevel: "ontsnappen" }, dan: [
        { op: "hemmo", x: 170, van: "links" }, "Tussen de vluchtelingen loopt een oude man met een koe. Hemmo.",
        "hemmo: Ik kocht mijn bijlen bij je vader. Jij zat op het aambeeld en je at mijn appels. Ik wist het meteen.",
        { af: "hemmo", naar: "links" },
        { op: "varro", x: 170 }, { als: { varro: "respect" }, dan: [
          "varro: Er zijn mensen ontsnapt. Afer zegt dat jij het was.", "varro: Ik zeg dat Afer slecht ziet in de rook. Ingerukt, allebei.",
        ], anders: [
          "varro: Er zijn mensen ontsnapt. Wie stond hier op wacht?", { op: "decimus", x: 30, van: "links" }, "decimus: Ik stond op wacht.",
          "Dat is niet waar. Hij kijkt je niet aan. Twintig zweepslagen, en hij zegt geen woord.",
        ] }, { af: "varro" },
      ], anders: [
        { op: "saturninus", x: 190 }, "saturninus: Een dorpeling met een wapen. Je weet wat daarop staat. Doe het.",
        { kies: "adalbert", bij: { gehoorzamen: [], weigeren: [{ staat: "b" }, { af: "b", naar: "links" }] } },
        { als: { adalbert: "weigeren" }, dan: ["saturninus: Een bevel weigeren. Voor iedereen erbij. Pak je wapen, zoon van een smid."] },
      ] },
      { als: { odo: "helpen" }, dan: ["Bij de put staan gevangen opstandelingen. Odo is erbij. Hij kijkt je aan, en zwijgt. Tot het laatst."], anders: ["Odo staat naast je, in zijn nieuwe tuniek. Zijn helm is te groot. \"Ik tel gewoon tot het over is,\" zegt hij."] },
      { als: { niet: { adalbert: "weigeren" } }, dan: ["Dan wijst de tribuun naar het laatste huis dat nog heel is. De smidse van Hartwig."] },
    ],
  },

  eind: [
    "De tribuun ligt in de as van iemand anders. Niemand helpt hem overeind.",
    "b: Dit komt in mijn verslag. Alles. Ook hoe ze jou noemen.",
    { toneel: "/bg/dorp-kamp.webp", ik: -120 },
    { op: ["decimus", "germaan"], x: 30, van: "er" }, "Die avond brandt er een klein vuur, ver van het grote. Niemand heeft honger.",
    { als: { bevel: "ontsnappen", varro: "verneder" }, dan: ["decimus: Eén keer. Niet nog een keer."], anders: ["decimus: Ik ken soldaten die vergeten wat ze deden. Dat zijn de slechtste. Eet iets."] },
    { als: { odo: "helpen" }, dan: ["decimus: Die Odo was achttien. Meer zeg ik er niet over."] },
    { als: { waar: "metGerulf" }, dan: ["gerulf: Ik wist het al vanaf het woud. Zoon van Hartwig, met een prijs op zijn hoofd.", "gerulf: Waarom ik niks zei? Als ik jou aangeef, geef jij mij aan. Dat heet vriendschap."] },
    { als: { waar: "metTammo" }, dan: ["tammo: Jij bent hiervandaan? En je bent bij ons gebleven? Schuif eens op. Ik kom naast je zitten."] },
    { als: { waar: "metEbbo" }, dan: ["ebbo: Mijn dorp ook."] },
    { op: "varro", x: 200 }, { als: { waar: "goedWoord" }, dan: [
      "varro: De tribuun wil je laten ophangen. Ik heb een goed woord gedaan. Je gaat naar de kust. Als onderofficier.",
    ], anders: [
      "varro: De tribuun wil je zo ver mogelijk weg hebben. Verder dan de kust gaat niet, daar houdt de kaart op.", "varro: Het is een strafpost. Er hoort toevallig een promotie bij. Vraag mij niet hoe.",
    ] },
  ],
  kreten: ["Een dak zakt krakend in.", "Een hond blaft tegen de rook.", "Een soldaat kijkt de andere kant op.", "As valt als sneeuw op je schouders.", "Ergens roept iemand een naam. Niet de jouwe."],
};
