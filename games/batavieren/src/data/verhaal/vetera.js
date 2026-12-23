// Gebied 10, Vetera (VERHAAL.md, gebied 10). Het laatste grote gevecht. Drie oude bekenden, dan Brinno, en dan je eigen
// legaat. Wie er tegen Calvus met je meevecht: data/mening.js.
import { MENSEN } from "../mensen.js";
import { LEGER } from "./castellum.js";
import { vechter } from "../gebied/niveau.js";

const { adelmar, ulfhednar, sigrun, brinno, calvus } = MENSEN;
const goud = (id, rest = {}) => ({ id, stof: "goud", ...rest }), runen = (id, rest = {}) => ({ id, stof: "runen", ...rest });

export const VETERA = {
  lijst: [
    {
      ...LEGER[1], titel: "Aanvoerder van Brinno", ...vechter(10, 0.98, { schild: "rond" }), uitrusting: { ...LEGER[1].uitrusting, pantser: runen("malien"), wapen: runen("spatha"), schild: runen("rond", { patroon: "zon", kleur: "#3f8f46", kleur2: "#d9b44a" }) },
      intro: ["In de ruïne van het oude kamp wacht een Bataaf. Hij telt geen munten meer.", "\"Ik zei dat ik het zou zeggen, als ik het weer wist. Ik weet het weer.\"", "\"Deze muur. Vorig jaar. Jij stond hier, met een fakkel. Je riep het hardst van ons allemaal.\""],
      na: ["\"Ik vocht altijd voor geld. Vandaag voor het eerst niet. Betaalt slecht.\""],
    },
    {
      wie: (save) => (save.keuzes?.stam === "vrede" ? "adelmar" : "ulfhednar"),
      of: {
        adelmar: {
          ...adelmar, titel: "Zijn stam vecht mee", ...vechter(10, 1.12, { kracht: 1, schild: "rond" }),
          intro: ["Tussen de schilden staat een stam uit de bergen. Adelmar Rotsvast heeft zijn hamer bij zich.", "\"Je sloot vrede met mij. Eerlijk. Dat vergeet ik niet. Maar Brinno vroeg of ik wilde buigen voor Rome, of staan.\"", "\"Mijn knieën, Bataaf. Je kent ze.\""],
          na: ["\"Neem mijn volk niet mee in je boosheid. Ze liepen achter mij aan. Zoals dat hoort.\""],
        },
        ulfhednar: {
          ...ulfhednar, titel: "De berserker van over de Rijn", ...vechter(10, 1.12, { kracht: 2 }),
          intro: ["Iemand rent dwars door de slag. Hij slaat links en rechts. Ook zijn eigen mensen, een beetje.", "\"JIJ! We waren nog niet klaar! Ik heb de hele winter op je gewacht!\""],
          na: ["\"Dát voelde ik! Ha! Eindelijk! Dank je… vriend.\""],
        },
      },
    },
    {
      ...sigrun, titel: "Schildmaagd van de opstand", ...vechter(10, 1.16, { beh: 2, schild: "rond" }),
      pas: (save, T) => (save.keuzes?.veleda === "uitleveren" ? { titel: "Wil wraak voor Veleda", intro: T.anderIntro, stats: { ...T.stats, kracht: T.stats.kracht + 2 } } : {}),
      intro: ["Aan de rivier staat een wit schild. Je kent het water al, je kent haar ook.", "\"Je liet Veleda gaan. Daarvoor dank ik je. Zij voorspelde deze dag. Zij voorspelde ook jou.\"", "\"Ze zei niet wie er won. Ze keek alleen verdrietig.\""],
      anderIntro: ["Aan de rivier staat een wit schild. Er zit nu een zwarte streep op.", "\"Ze zit in een toren in Rome. Zonder raam. Een zieneres, zonder raam.\"", "\"Ik zei dat ik je kwam halen.\""],
      na: ["\"Genoeg. Het water is al rood genoeg. Ga naar hem toe. Hij wacht al jaren op je.\""],
    },
    {
      ...brinno, titel: "Leider van de opstand", baas: true, ...vechter(10, 1.42, { kracht: 1, beh: 1, schild: "rond", charisma: 6, loon: 2.2 }), uitrusting: { ...brinno.uitrusting, pantser: runen("malien"), wapen: runen("framea"), schild: runen("rond", { patroon: "zon", kleur: "#2f5d8a", kleur2: "#d9b44a" }) },
      // liet je hem gaan, dan is het een eerlijk duel; anders vecht hij vuil
      pas: (save, T) => (save.keuzes?.brinno === "roepen" ? { intro: T.anderIntro, vaardigheden: ["schildstoot", "brul"], stats: { ...T.stats, kracht: T.stats.kracht + 1 } } : {}),
      fases: [{ onder: 0.4, naam: "VOOR HET DORP", tekst: "Brinno gooit zijn mantel af. Eronder zit het litteken dat jij kent.", stats: { kracht: 2 }, vaardigheden: ["brul"] }],
      intro: ["Op de heuvel staat Brinno. Alleen. Zijn leger wacht beneden.", "\"Zoon van Hartwig. Weet je nog, de wal? Jij links, ik rechts.\"", "\"Jij liet mij gaan. Nu laat ik jou kiezen. Loop weg, of vecht eerlijk. Wij twee, en niemand anders hoeft dood.\""],
      anderIntro: ["Op de heuvel staat Brinno. Alleen. Hij heeft zand in zijn vuist, en geen glimlach.", "\"Zoon van Hartwig. Jij riep je makkers. Ik heb de mijne thuisgelaten.\"", "\"Alleen jij. Dat is alles wat ik nog wil.\""],
    },
    {
      ...calvus, titel: "Legaat van Rome", baas: true, ...vechter(10, 1.7, { beh: 3, kracht: 4, schild: "scutum", pantser: 1, charisma: 6, loon: 3 }), uitrusting: { ...calvus.uitrusting, schild: goud("scutum", { kleur: "#8a1e24", kleur2: "#e8b830" }) },
      fases: [
        { onder: 0.6, naam: "DE LAATSTE BLADZIJDE", tekst: "\"Ik maak je kapot,\" zegt Calvus. \"Met inkt, of met ijzer. Mij maakt het niet uit.\"", stats: { kracht: 2 }, vaardigheden: ["brul"] },
        { onder: 0.25, naam: "GEEN GEHEIMEN MEER", tekst: "Het verslag van Saturninus waait de modder in. Calvus kijkt het na, en schreeuwt.", stats: { kracht: 2, beh: 1 }, brein: "woest", herstel: true },
      ],
      intro: ["De slag is gewonnen. In de tent van de legaat ligt een verslag op tafel. Jouw naam staat bovenaan. Je echte.", "\"Zoon van Hartwig. Opstandeling. Hang hem op. En van zijn Bataven gaat elke tiende man dood. Voor het evenwicht.\"", "\"De stadhouder verbiedt dat? De stadhouder is er niet.\"", "Buiten hoor je je mannen. Ze zijn aan het tellen. Een. Twee. Drie."],
    },
  ],

  aankomst: [
    "Vetera. Vorig jaar brandde hier een legerkamp af. Jij was erbij. Nu weet je dat weer.",
    { op: ["decimus", "romein", "germaan"], x: 20, gewapend: true },
    "decimus: Aan de overkant staan zes stammen. Aan deze kant staan wij. En daartussen sta jij, zoals altijd.",
    { als: { waar: "titus" }, dan: ["titus: Ik heb brood gebakken. Voor iedereen. Ook voor daarna. Dan moeten we wel terugkomen."], anders: ["felix: Weet je nog dat ik bang was? Dat ben ik nog steeds. Maar nu sta ik vooraan."] },
    { op: "calvus", x: 230 }, "calvus: Prefect! Ik ben nu legaat. Dat betekent dat jij doet wat ik zeg. Zo, dat klinkt net zo lekker als ik dacht.",
    "calvus: Jouw Bataven gaan voorop. Als er iemand sneuvelt, dan graag een van jullie.", { af: "calvus" },
    { als: { waar: "metGerulf" }, dan: ["gerulf: Ik heb hoofdmannen gekend zoals hij. Die vielen altijd achterover. Van een klif."] },
    { als: { waar: "metTammo" }, dan: ["tammo: Mijn broers staan daar. Aan de overkant. Als je ze ziet: ze zwaaien met links."] },
    { als: { waar: "metEbbo" }, dan: ["ebbo: Ik blijf bij jou."] },
    { af: ["decimus", "romein", "germaan"] },
  ],

  na: {
    0: ["b: Je vader bracht ons speren, tot de poort dichtging. Hij vroeg naar jou. Tot het laatst.", "Je staat waar je toen stond. De muur is lager dan je je herinnert."],
    1: ["De slag schuift naar de rivier. Vlaggen gaan omlaag, en weer omhoog. Niemand weet meer van wie ze zijn.", { als: { veleda: "gaan" }, dan: ["Veleda had dit voorspeld. Daarom kwamen er zoveel. Daarom liggen er ook zoveel."], anders: ["Zonder zieneres kwamen er minder dan Brinno hoopte. Dat scheelt levens. Niemand zal je ervoor bedanken."] }],
    2: [{ staat: "b" }, "Ze legt haar schild plat op het water. Het drijft weg, naar zee."],
    3: [
      { als: { brinno: "laten" }, dan: [
        { staat: "b" }, "b: Genoeg. Ik geef me over. Aan jou. Niet aan hen.", "b: Je vader zei altijd: slecht ijzer breekt, goed ijzer buigt. Ik was nooit goed ijzer.",
        "Hij legt zijn speer voor je voeten. Beneden gaan de schilden naar de grond, een voor een.",
      ], anders: ["Hij valt op zijn rug en kijkt naar de lucht. Het gaat regenen, zie je hem denken.", "b: Zoon van Hartwig…", "Meer niet. Je blijft bij hem zitten tot het echt regent."] },
      { op: "wacht", x: 190, gewapend: true }, "wacht: Prefect! De legaat wil u in zijn tent. Nu. En… hij laat de Bataven in rijen van tien staan.",
    ],
  },

  eind: [
    "Calvus ligt in de modder, tussen zijn eigen bladzijden. Buiten is het tellen gestopt.",
    { op: "cerialis", x: 140 }, "cerialis: Ik zei: geen doden na de slag. Dat was mijn bevel. Hij hield nooit van lezen wat er echt stond.",
    "cerialis: Dit verslag is nat. Ik kan het niet lezen. Jammer. Iemand een vuurtje?",
    { toneel: "/bg/vetera-triomf.webp", ik: -60 }, { op: "cerialis", x: 60, van: "er" },
    { als: { waar: "germaans" }, dan: [
      "cerialis: Rome heeft een generaal nodig die de Bataven rustig houdt. Dat kan er maar één. Jij. Ik vind het ook vreemd.",
      "Het is geen eer. Het is een afspraak. Julius Civilis zou erom lachen. Je volk ook, een beetje. En dan juichen ze.",
    ], anders: [
      "cerialis: Jij kwam zonder kleren. Je gaat als generaal. Rome vergeet veel, maar dit verhaal wil ik zelf vertellen.",
      "Er is een optocht, met trommels en een wagen. Iemand houdt een krans boven je hoofd. Hij kriebelt.",
    ] },
    { op: ["decimus", "romein"], x: 120 }, { als: { brinno: "laten" }, dan: [{ op: "brinno", x: -170, van: "links" }, "brinno: Generaal. Je vader had je uitgelachen. En daarna had hij je omhelsd."] },
    "decimus: Vijfentwintig jaar leger. En ik mag salueren voor een Bataaf. Doe niet zo trots. Je helm staat scheef.",
    { als: { waar: "titus" }, dan: ["titus: Mijn moeder gelooft er niks van! Ik heb haar geschreven, en ze gelooft er NIKS van!"], anders: ["felix: Ik heb die brief gelezen. Die aan mijzelf. Er stond: het komt goed, sukkel."] },
    "Je heet nog steeds geen Romein. Je heet ook geen opstandeling meer.", "Je bent de zoon van Hartwig, uit het dorp aan de rivier. En iedereen weet het.",
  ],
  kreten: ["Een hoorn schalt over de heuvel.", "Je ruiters slaan op hun schilden.", "Een vaandel valt, en wordt opgeraapt.", "Kraaien wachten geduldig.", "Iemand roept: voor de Bataven!"],
};
