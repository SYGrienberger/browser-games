// Gebied 7, Het Hoogland (VERHAAL.md, gebied 7). Een stam moet buigen voor Rome. Wie de baas is, hangt af van je meter:
// Romeins → het duel met Adelmar is het eind; Germaans → Cornelius is de echte schurk, en Adelmar vecht met je mee.
import { MENSEN } from "../mensen.js";
import { vechter } from "../gebied/niveau.js";
import { meterTot } from "./voorwaarden.js";
import { WOUD } from "../verhaal.js";

const { ruthard, gerbrand, gunna, cornelius, adelmar } = MENSEN;
const berg = (id, rest = {}) => ({ id, stof: "berg", ...rest });
// de keuzes tot hier; de keuze in dit gebied zelf telt niet mee, anders wisselt de baas nog
export const GERMAANS = (save) => meterTot(save, 6) < 0;
const eersteMan = (save) => (save.keuzes?.gerulf === "afmaken" ? "gerbrand" : save.keuzes?.gerulf === "laten" && save.keuzes?.dief === "verraden" ? "gerulf" : "ruthard");

const cor = {
  ...cornelius, titel: "Opzichter van de mijn",
  intro: ["Langs de rots staan mensen aan een ketting. Cornelius Vulpes telt ze, zoals een ander zijn schapen telt.", "\"Een stam die niet buigt, kun je ook laten bukken. In een mijn. Heel handig.\"", "\"Je kijkt alsof je er iets van vindt. Ik betaal niet voor vinden.\""],
};
const adel = {
  ...adelmar, titel: "Stamhoofd van het Hoogland",
  intro: ["Boven je, op de rots, staat Adelmar Rotsvast. De hele stam kijkt toe. Niemand juicht. Dit is geen spel.", "\"Mijn grootvader boog niet. Mijn vader boog niet. Mijn knieën weten niet eens hoe het moet.\"", "\"Eén tegen één, Bataaf. Win je, dan luister ik. Verlies je, dan rol je.\""],
};
const LAATSTE = [{ onder: 0.4, naam: "DE BERG WORDT WAKKER", tekst: "Adelmar slaat zijn hamer op de rots. De echo antwoordt.", stats: { kracht: 2, pantser: 1 }, vaardigheden: ["brul"] }];

export const HOOGLAND = {
  lijst: [
    {
      wie: eersteMan,
      of: {
        ruthard: {
          ...ruthard, titel: "Mijnwerker", ...vechter(7, 1.08, { kracht: 1, beh: -1 }), uitrusting: { ...ruthard.uitrusting, afstand: { id: "werpsteen", munitie: 3 } },
          intro: ["In de mijn is het donkerder dan de nacht. Je hoort een houweel. Tik. Tik. Dan niet meer.", "\"Soldaten. Ik ruik het aan het vet op je riem. Hier beneden ben ik de baas.\""],
          na: ["\"Je vecht goed voor iemand die niks ziet. Ga maar naar boven. De zieneres verwacht je. Al een week.\""],
        },
        gerulf: {
          ...WOUD[3], naam: "Gerulf", titel: "Ontsnapt uit de mijn", baas: false, fases: [], uitrusting: { ...WOUD[3].uitrusting, wapen: berg("bijl"), pantser: berg("leer"), schild: undefined }, ...vechter(7, 1.5, { kracht: 1, beh: 1 }),
          intro: ["In het donker van de mijn hangen twee ketens aan de muur. Ze zijn leeg.", "\"Vier zwaarden, Batavier. Daarvoor stuurde jij me hierheen. Ik heb elke steen geteld.\""],
          na: ["\"Geen genade. Niet van jou. Niet nog een keer.\"", "\"In het woud had je het moeten doen. Dan had ik nu geen reden om jou te vervloeken. Ik vervloek je.\"", "Hij pakt zijn bijl nog één keer op. Dan is het voorbij, en het wordt heel stil in de mijn."],
        },
        gerbrand: {
          ...gerbrand, titel: "Wil wraak", ...vechter(7, 1.1, { beh: 1, schild: "rond" }),
          intro: ["In de ingang van de mijn staat een jongen met een wolfskop. Je kent die wolfskop. Er zit een deuk in. Van jou.", "\"Gerulf Wolfshoofd was mijn vader. Hij zat op zijn knieën. En jij sloeg toch.\""],
          na: ["\"Genade? Je had er toen ook geen. Ik wil de jouwe niet.\"", "Hij pakt zijn bijl nog één keer op. Dan is het voorbij, en het wordt heel stil in de mijn."],
        },
      },
    },
    {
      ...gunna, titel: "Zieneres van de stam", ...vechter(7, 0.93, { beh: 3, charisma: 6 }),
      intro: ["Tussen de staande stenen zit een oude vrouw. Ze schenkt twee kommen in. De tweede is al koud.", "\"Je bent laat. Ik zag je gisteren al komen, en vorig jaar ook.\"", "\"Jij bent onze ondergang, zeggen de stenen. Ik wil weten of ze liegen. Sta stil.\""],
      na: ["\"Hm. De stenen liegen niet. Maar ze zeiden niet wannéér.\""],
    },
    {
      wie: (save) => (GERMAANS(save) ? "adelmar" : "cornelius"),
      of: { cornelius: { ...cor, ...vechter(7, 1.1, { schild: "scutum" }), na: ["\"Dit hoort Rome! Ik heb vrienden! Ik heb héél dure vrienden!\""] }, adelmar: { ...adel, ...vechter(7, 1.1, { kracht: 1, schild: "rond" }), na: ["\"Zo. Je kunt slaan. Kun je ook luisteren?\""] } },
    },
    {
      wie: (save) => (GERMAANS(save) ? "cornelius" : "adelmar"),
      of: {
        adelmar: { ...adel, baas: true, fases: LAATSTE, ...vechter(7, 1.34, { kracht: 1, schild: "rond", charisma: 5, loon: 2.4 }), na: ["\"Mijn knieën leren het toch nog. Zeg wat je wilt, Bataaf.\""] },
        cornelius: {
          ...cor, baas: true, fases: [{ onder: 0.45, naam: "HET GOUD VAN CORNELIUS", tekst: "Cornelius drinkt een flesje leeg dat meer kostte dan jouw huis.", stats: { kracht: 3 }, herstel: true, brein: "woest" }], ...vechter(7, 1.55, { schild: "scutum", loon: 2.0 }),
          intro: ["Terwijl jullie praten, klinken er ketens. Cornelius Vulpes heeft de halve stam al vast.", "\"Ga door, ga door. Ik neem alleen even mee wat van mij is. Kinderen passen in de kleinste gangen.\"", "Adelmar pakt zijn hamer op. Hij gaat naast je staan. Hij zegt niets. Dat hoeft ook niet."],
          na: ["\"Je bent een soldaat van Rome! Je staat aan de VERKEERDE KANT!\""],
        },
      },
    },
  ],

  aankomst: [
    "Het land gaat omhoog. Eerst een beetje. Dan heel veel. Titels, helmen en brood worden allemaal zwaarder.",
    { op: ["decimus", "romein"], x: 40, gewapend: true },
    "decimus: Vijfentwintig jaar vlak land. Nu dit. Mijn knieën willen met pensioen.",
    { als: { waar: "titus" }, dan: ["titus: Ik zag een geit rechtop tegen een muur staan. Geiten hebben hier geen regels."], anders: ["felix: Als je hier valt, val je drie dagen. Dat heb ik uitgerekend."] },
    { op: "cornelius", x: 200 }, "cornelius: Eindelijk, soldaten! Die stam daarboven wil niet werken in mijn mijn. Onbegrijpelijk. Er is zelfs een dak.",
    { af: "cornelius" },
    "decimus: Voor de winter moeten ze buigen. Dat is het bevel. Hoe, staat er niet bij.", { af: ["decimus", "romein"] },
  ],

  na: {
    0: ["Aan het eind van de gang schijnt daglicht. Er staan stenen, in een kring. Er brandt een vuurtje."],
    1: [
      "Achter de stenen staat iemand te praten met drie mannen van de stam. Hij wijst naar het westen, naar Vetera.",
      { op: "brinno", x: 190 }, "brinno: Eén leger. Alle stammen. Rome kan er één breken, niet allemaal.",
      "Dan ziet hij jou. Hij knikt, zoals je vroeger knikte over het aambeeld. En hij is weg.", { af: "brinno" },
      "b: Die daar wil dat we vechten. Jij wilt dat we buigen. Ik wil gewoon warme voeten.",
      "b: Weet je wat? Ik zet mijn stenen in jouw kamp. Iemand moet je vertellen hoe het afloopt. Niet gratis.",
    ],
    2: [
      { als: { waar: "germaans" }, dan: ["adelmar: De opzichter wil mijn volk in de mijn. Aan een ketting. Wist jij dat?", "Dat wist je niet. Nu wel."], anders: ["Je maakt de kettingen los. Een oude man wrijft over zijn polsen en wijst omhoog, naar de rots."] },
    ],
  },

  eind: [
    { toneel: "/bg/hoogland-duel.webp", ik: -100 },
    { op: "adelmar", x: 70, van: "er" }, "De stam staat om jullie heen. Kinderen ook. Iedereen wacht op één zin van jou.",
    { kies: "stam", bij: { vrede: [{ pose: { adelmar: "borst" } }], ontwapenen: [{ pose: { adelmar: "uitpuffen" } }] } },
    { als: { waar: "metGerulf" }, dan: [{ op: "gerulf", x: 160 }, "gerulf: Ik zou hier kunnen blijven. Bomen, bergen, geen belasting. Maar dan mis ik hoe het met jou afloopt."] },
    { op: "decimus", x: 200 }, "decimus: Er is weer een brief. Ze maken je aanvoerder. Van een heel cohort. Vierhonderdtachtig man.",
    "decimus: En ze sturen je de Rijn over. Naar de vrije Germanen. Daar kwam nog niemand van terug met al zijn vingers.",
  ],
  kreten: ["Een steen rolt naar beneden. Heel lang.", "Een geit kijkt toe, van opzij.", "De stam bromt goedkeurend. Of het is de wind.", "Sneeuw valt van een tak, precies in iemands nek.", "De echo herhaalt de klap."],
};
