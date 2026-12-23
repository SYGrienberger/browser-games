// Gebied 4, De Venen: alle teksten (VERHAAL.md, gebied 4). Je jaagt op opstandelingen in de mist, en op wie de
// reizigers laat verdwijnen. Hoe een scène werkt: data/gebied/scene.js. De keuzes: data/keuzes/noord.js.
import { MENSEN } from "../mensen.js";
import { MONSTERS } from "../monsters.js";
import { vechter } from "../gebied/niveau.js";

const { hemmo, pullo, brinno, wiske } = MENSEN;

export const VENEN = {
  lijst: [
    {
      ...hemmo, titel: "Veenboer met een geheim", ...vechter(4, 1.0, { charisma: 2 }),
      intro: ["Een huis op palen, een koe, en een oude man met een speer. Volgens Rome verstopt Hemmo hier opstandelingen.", "\"Er is hier niemand. En als er wel iemand was, dan had ik hem niet gezien.\"", "\"Je wilt binnen kijken? Sorry, jongen. Dan moet ik wel.\""],
      na: ["\"Goed. Kijk maar binnen. Je vindt twee bedden, een geit en een heleboel niks.\""],
    },
    {
      ...pullo, titel: "Verkenner, al elf dagen verdwaald", ...vechter(4, 1.06, { schild: "scutum" }), uitrusting: { ...pullo.uitrusting, afstand: { id: "kruisboog", stof: "veen", munitie: 3 } },
      intro: ["Naast het vlonderpad staat een Romein tot zijn knieën in het water. Hij praat tegen een lampje. Er is geen lampje.", "\"Terug! Jij bent ook een licht! Jullie zijn allemaal lichten!\""],
      na: ["\"Jij bloedt. Lichten bloeden niet. Dan ben jij echt. Dat is het beste nieuws van de week.\""],
    },
    {
      ...brinno, titel: "Een vreemde in de mist", ...vechter(4, 1.13, { kracht: 1, beh: 1, schild: "rond" }),
      intro: ["De mist wordt zo dik dat je je eigen speerpunt niet ziet. Dan staat er iemand. Een Bataaf, met een litteken op zijn wang.", "\"Romeins ijzer, en een Bataafs gezicht. Dat zie ik niet graag samen.\""],
      na: ["\"Wacht. Dat slaan van jou. Ik ken jou ergens van.\"", "Achter je klinken stemmen. Je makkers. Ze roepen je naam in de mist."],
    },
    {
      ...wiske, titel: "De Veenheks", ...vechter(4, 1.22, { beh: 2, charisma: 5 }),
      intro: ["Het pad eindigt bij een hut die scheef in het veen hangt. Overal bungelen lampjes. En beurzen. Heel veel beurzen.", "\"Kom maar, schatje. Iedereen die verdwaalt, komt bij Moeder Wiske. Daar zorg ik zelf voor.\"", "\"Je geld in die pot. Je laarzen daar. En jij daar, bij die mooie diepe plek.\""],
      na: ["\"Au! Mijn rug! Een oude vrouw slaan. Schaam je.\"", "\"Goed, ik beroof mensen. Maar ik laat ze leven. Meestal.\""],
    },
    {
      ...MONSTERS.moerwortel, stem: null, ...vechter(4, 3.3, { kracht: 9, beh: 2, loon: 2 }),
      intro: ["De poel achter de hut borrelt. Dan komt de grond omhoog. En hij blijft komen.", "Moerwortel. Een reus van modder en wortels. Niemand heeft hem ooit verteld dat hij niet bestaat."],
    },
  ],

  aankomst: [
    "Drie dagen lopen naar het noorden. De weg wordt een pad, het pad wordt modder, en de modder wordt de Venen.",
    { op: "decimus", x: 60, gewapend: true }, "decimus: Welkom in de Venen. Alles is hier nat. Ook wat droog lijkt.",
    "decimus: De centurio wil opstandelingen. En er verdwijnen reizigers. Dwaallichten, zeggen de boeren.",
    { op: "romein", x: 150 },
    { als: { waar: "titus" }, dan: ["titus: Mijn moeder zegt dat je nooit achter een lichtje aan moet lopen. Maar ze heeft ook nooit een lichtje gezien."], anders: ["felix: Lichtjes die mensen opeten. Prima. Heel normaal. Ik slaap vannacht met mijn schoenen aan."] },
    { wijs: ["smid"] }, "decimus: Het moerasijzer van hier is zwart en lelijk. En beter dan het jouwe.", { wijs: [] },
    { als: { ansgar: "wacht" }, dan: ["Een veenboerin duwt je een pot honing in de handen. Sinds die stroper vastzit, verdwijnen er minder mensen."], anders: ["Op een paal hangen elf schoenen. Allemaal gevonden. Allemaal links."] },
    { af: ["decimus", "romein"] },
  ],

  na: {
    0: [
      "Hij kijkt je lang aan. Te lang. Alsof hij je gezicht natelt.",
      "b: Jouw armband. Draag je die al lang?",
      "Je weet het niet. Je weet alleen dat hij er altijd was.",
      "b: Laat maar. Ik ben oud. Ik zie overal mensen die ik kende.",
    ],
    1: [
      { staat: "b" },
      "b: De vrouw met de lichtjes. Zij doet het. Ze zwaait, je loopt, en plons.",
      { als: { dief: "dekken" }, dan: ["b: Mijn mannen zijn dood. Neergestoken met zwaarden met het stempel van jouw kamp. Leg dat maar eens uit.", "Je zegt niets. Je denkt aan een paardendeken met vier zwaarden erin."], anders: ["b: Mijn mannen zijn weg. Veertien man, en ik hield de kaart vast."] },
      { ligt: "b" }, "Dan zakt hij door zijn benen. Verderop kwaakt een kikker, alsof er niets gebeurd is.",
      { kies: "pullo", bij: { dragen: [{ staat: "b" }], laten: [] } },
    ],
    2: [
      { kies: "brinno", bij: {
        laten: [{ staat: "b" }, { wacht: 1200 }, { af: "b" }],
        roepen: [{ staat: "b" }, { samen: [{ af: "b", ms: 900 }, { op: ["decimus", "romein"], x: -40, van: "links", gewapend: true }] }],
      } },
      "Hij is weg. De mist ook, een beetje. In de modder ligt iets wat van zijn hals viel: een kraal, blauw geverfd.",
      "Je hebt er zo ook een. In je zak. Je weet niet waarvandaan.",
    ],
    3: [
      { als: { ansgar: "laten" }, dan: [{ op: "ansgar", x: 160 }, "ansgar: Batavier! Jij? Zeg dat dan! Ik krijg twee munten per verdwaalde. Voor jou had ik het gratis gedaan.", "b: Hij is mijn lokvogel. Stropers kunnen goed zwaaien met een lampje.", { af: "ansgar" }] },
      "b: Eén ding, schatje. Ik gooi er alleen beurzen in. De mensen, die neemt hij.",
      "Buiten borrelt de poel. Alle lampjes gaan tegelijk uit.",
    ],
  },

  eind: [
    "De reus zakt in elkaar tot wat hij was: modder, wortels en een heleboel schoenen.",
    { op: ["decimus", "romein", "germaan"], x: 40 },
    "decimus: Vijfentwintig jaar leger. Dit zet ik niet in mijn brief naar huis.",
    { als: { waar: "titus" }, dan: ["titus: We hebben gewonnen van een moeras. Een MOERAS."], anders: ["felix: Zeg dat het dood is. Kan iemand er nog even in prikken?"] },
    { als: { waar: "metGerulf" }, dan: ["gerulf: Als kind geloofde ik in hem. Toen niet meer. Nu weer wel."] },
    { als: { waar: "metTammo" }, dan: ["tammo: Mijn moeder zei altijd: eet je bord leeg, of Moerwortel komt. Ik eet voortaan ook jullie borden leeg."] },
    { als: { waar: "metEbbo" }, dan: ["ebbo: Groot."] },
    "Uit de modder steek je je hand in iets kleverigs. Het rookt, en het is groen. Gif.",
    { toneel: "/bg/venen-kamp.webp", ik: -60 },
    { op: "wiske", x: 100, van: "er" }, "Als je terugkomt in het kamp, zit er iemand bij het vuur. Met een pleister op haar neus. Jouw pleister.",
    "wiske: Zonder reizigers geen beurzen. Dus nu doe ik het eerlijk. Bijna.",
    "wiske: Dat groene goedje van jou smeer ik op je wapen. Het eerste is gratis. Zo krijg ik je wel.",
    { op: "varro", x: 210 }, "varro: Genoeg gerust. In het zuiden helpt een dorp de opstandelingen. Morgen gaan we het straffen.",
  ],
  kreten: ["Een kikker springt opzij.", "Ergens in de mist gaat een lichtje uit.", "Een veenboer kijkt van achter zijn koe.", "Iets groots zegt: blub.", "Je hoort een beurs in het water vallen."],

};
