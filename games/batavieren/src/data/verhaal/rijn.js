// Gebied 8, Over de Rijn (VERHAAL.md, gebied 8). Met je cohort het land van de vrije Germanen in, op zoek naar de
// zieneres Veleda. Haar toren wordt bewaakt door Nidhögg, de draak uit de oude verhalen.
import { MENSEN } from "../mensen.js";
import { MONSTERS } from "../monsters.js";
import { vechter } from "../gebied/niveau.js";

const { ulfhednar, sigrun, rebilus } = MENSEN;

export const RIJN = {
  lijst: [
    {
      ...ulfhednar, titel: "Berserker, voelt geen pijn", ...vechter(8, 1.12, { kracht: 2, beh: -1 }),
      fases: [{ onder: 0.35, naam: "GEEN PIJN", tekst: "Ulfhednar kijkt naar zijn wonden, en begint te lachen.", stats: { kracht: 2 }, brein: "woest", herstel: true }],
      intro: ["Vannacht verdwenen er zes wachtposten. Hun schilden hangen nu in de bomen, met tandafdrukken erin.", "Iets komt op je af, half man en half wolf. Hij bijt in zijn eigen bijl.", "\"Bloed! Eindelijk! Ik dacht dat jullie alleen maar bruggen kwamen bouwen!\""],
      na: ["\"Ha! Dat voelde ik bijna! Kom terug! Kom TERUG, we waren net begonnen!\""],
    },
    {
      ...sigrun, titel: "Schildmaagd van Veleda", ...vechter(8, 0.9, { beh: 2, schild: "rond", charisma: 5 }), uitrusting: { ...sigrun.uitrusting, afstand: { id: "werpspies", munitie: 3 } },
      intro: ["Midden in de voorde staat een vrouw met een wit schild. Het water breekt op haar benen.", "\"Tot hier. Achter mij begint het land waar niemand een belastingformulier heeft.\"", "\"Je zoekt de zieneres. Zij heeft jou allang gevonden. Draai om.\""],
      na: ["\"Je slaat niet als een Romein. Je slaat als iemand die iets kwijt is.\""],
    },
    {
      ...rebilus, titel: "Overgelopen Romein", ...vechter(8, 1.45, { schild: "scutum" }),
      intro: ["Voor een tent zit een man aan tafel. Romeinse helm, Germaanse baard. Hij schuift je een beker toe.", "\"Quintus Rebilus. Ooit van het Vijfde. Ze gaven me hier een stuk grond, en niemand riep om zes uur 's ochtends.\"", "\"Je wilt langs mij naar haar toe. Drink eerst maar. Dan vechten we netjes.\""],
      na: ["\"Verslagen, en ik heb niet eens gemorst.\""],
    },
    {
      ...MONSTERS.nidhogg, stem: null, ...vechter(8, 3.1, { kracht: 4, beh: -4, loon: 2.6 }),
      intro: ["De toren van Veleda staat aan de Lippe. Er ligt een muur omheen. Dan opent de muur een oog.", "Nidhögg. De draak die knaagt aan de wortels van de wereld. Hij heeft nog nooit iemand binnengelaten.", "Je vierhonderdtachtig man doen allemaal één stap achteruit. Drie niet."],
    },
  ],

  aankomst: [
    "De Rijn is breder dan op de kaart. Aan de overkant staan bomen. Alleen maar bomen. En ze kijken terug.",
    { op: ["decimus", "romein", "germaan"], x: 20, gewapend: true },
    "decimus: Aanvoerder. Je cohort staat klaar. Ze zijn bang. Dat is goed, dan luisteren ze.",
    { als: { waar: "titus" }, dan: ["titus: Ze zeggen dat ze hier een zieneres hebben. Zou ze weten wat er vanavond in de pan zit?"], anders: ["felix: Ik heb een brief aan mijzelf geschreven. Voor als ik terugkom. Dan is dat leuk."] },
    "decimus: Haar naam is Veleda. Zij voorspelde de opstand. Rome wil haar hebben voordat ze er nog een voorspelt.",
    { als: { waar: "metGerulf" }, dan: ["gerulf: Veleda pak je niet op. Dat is zoiets als het weer arresteren."] },
    { als: { waar: "metTammo" }, dan: ["tammo: Mijn moeder heeft haar één keer gezien. Van heel ver. Ze praat er nog over."] },
    { als: { waar: "metEbbo" }, dan: ["ebbo: Slecht idee."] },
    { af: ["decimus", "romein", "germaan"] },
  ],

  na: {
    0: ["Hij rent lachend het bos in, met jouw speerpunt nog in zijn schouder.", "Achter hem buigen de bomen terug. Er loopt een pad naar de rivier."],
    1: [{ staat: "b" }, "b: Ga dan. Maar als je haar iets doet, kom ik je halen. Al sta je in Rome.", "Ze stapt opzij. Niet omdat ze moet."],
    2: [
      { staat: "b" }, "b: Tip van een oude collega: kijk hem niet in de ogen. En sta niet voor hem. Of achter hem.", "\"Wie?\" vraag je.", "b: O. Weet je dat nog niet?",
    ],
  },

  eind: [
    "De draak legt zijn kop neer. De grond schokt nog één keer. Dan knaagt er niets meer aan de wereld.",
    { op: ["decimus", "romein", "germaan"], x: 10, van: "links" },
    "decimus: Een draak. Prima. Ik verbaas me nergens meer over. Ik wil soep.",
    { af: ["decimus", "romein", "germaan"], naar: "links" },
    "Boven in de toren brandt licht. Je hoort twee stemmen. Een ervan ken je.",
    { op: "brinno", x: 170, van: "er" }, { op: "veleda", x: 70, van: "er" },
    "veleda: Zoon van de wal, je vraagt of je wint. Vraag liever tegen wie. Aan de overkant staat iemand die jouw naam nog weet.",
    "brinno: Zoon van Hartwig. Dan is hij het toch.", "Hij loopt langs je heen de trap af. Jullie zeggen allebei niets. Het is de luidste stilte die je ooit hoorde.", { af: "brinno" },
    "veleda: En jij bent hier om mij mee te nemen. Of niet. Dat deel zie ik niet. Dat ben jij.",
    { kies: "veleda", bij: { gaan: [{ af: "veleda" }], uitleveren: [{ op: "wacht", x: 160, gewapend: true }, { wacht: 700 }, { af: ["veleda", "wacht"] }] } },
    { als: { veleda: "gaan" }, dan: ["Op de tafel ligt nog een plankje met runen. Eén woord kun je lezen. Vetera."], anders: ["Aan de oever staan vrouwen met witte schilden. Ze zeggen niets. Een van hen is Sigrun."] },
    { op: "decimus", x: 60, van: "links" }, "decimus: Een ruiter uit Colonia. Je bent prefect geworden. Van de ruiters. Je mag weer schoenen zonder modder.",
  ],
  kreten: ["Een uil vliegt op. Het is middag.", "In het bos trommelt iemand. Of iets.", "Je mannen slaan op hun schilden.", "Runen op een boom lichten even op.", "Een wolf huilt. Een man huilt terug."],
};
