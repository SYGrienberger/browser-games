// Gebied 9, Colonia (VERHAAL.md, gebied 9). Je bent prefect en held, en tribuun Aemilius Calvus wil je plek. Hij geeft zijn
// vechters buffs voor wat jij ooit deed: data/calvus.js. Je ziet precies welke, en waarom.
import { MENSEN } from "../mensen.js";
import { WOUD } from "../verhaal.js";
import { vechter } from "../gebied/niveau.js";
import { metBuffs } from "../calvus.js";

const { venenus, spiculus, ferro, draco } = MENSEN;
const zilver = (id) => ({ id, stof: "zilver" });

export const COLONIA = {
  lijst: [
    {
      ...venenus, titel: "Senator met een flesje", ...vechter(9, 1.03, { beh: 3, charisma: 6 }), mods: [{ id: "gifmes", kracht: 3 }], pas: metBuffs(1),
      intro: ["In een villa vol marmer ligt senator Venenus op een bank. Hij wijst naar een stoel. Hij wijst naar een beker.", "\"Drink iets, held. Nee? Wantrouwig. Dan maar de ouderwetse manier.\"", "\"Een klein prikje. Meer is het niet. Calvus betaalt per prikje.\""],
      na: ["\"Je hebt mijn tapijt verpest. Dat komt uit Syrië.\""],
    },
    {
      wie: (save) => (save.keuzes?.lucius === "aangeven" ? "lucius" : "spiculus"),
      of: {
        lucius: {
          ...WOUD[2], titel: "Veroordeeld tot de arena", ...vechter(9, 1.3, { kracht: 1, schild: "scutum" }), pas: metBuffs(2),
          uitrusting: { ...WOUD[2].uitrusting, helm: zilver("galea"), pantser: zilver("malien"), armen: zilver("manica"), wapen: zilver("gladius"), schild: { ...zilver("scutum"), kleur: "#6a3a34" } },
          intro: ["Op de kade wacht een gladiator. Hij zet zijn helm af. Je kent hem nog. Toen zat hij bij een vuurtje.", "\"Jij had me niet gezien. Dat was alles wat ik vroeg.\"", "\"Drieënveertig gevechten in het zand. Allemaal dankzij jou. Calvus kocht me vrij, voor dit ene.\""],
          na: ["\"Vierenveertig. Zeg tegen Calvus dat ik klaar ben. Zeg het tegen iedereen.\""],
        },
        spiculus: {
          ...spiculus, titel: "Omgekochte gladiator", ...vechter(9, 1.3, { schild: "scutum" }),
          intro: ["Op de kade wacht een gladiator met een lege beurs. Een man met een visserspet trekt je aan je mouw.", "\"Hij heet Spiculus, en hij doet dit voor een schuld. Die heb ik vanochtend betaald. Je bent me een vuurtje schuldig.\"", "Lucius de Deserteur. Hij heet nu anders. Hij loopt fluitend verder, met een vis onder zijn arm."],
          na: ["\"Eerlijk? Ik had er toch al geen zin in.\""],
        },
      },
    },
    {
      ...ferro, titel: "Praetoriaan, lijfwacht van de keizer", ...vechter(9, 1.04, { kracht: 1, schild: "scutum", pantser: 1 }), pas: metBuffs(3),
      intro: ["In het paleis van de stadhouder staat iemand voor de deur. Severus Ferro. Hij knippert niet.", "\"De tribuun zegt dat u een gevaar bent voor de keizer. Ik stel geen vragen. Ik sta voor deuren.\""],
      na: ["\"U mag erlangs. Ik zal zeggen dat de deur open stond.\""],
    },
    {
      ...draco, titel: "Kampioen van Calvus", baas: true, ...vechter(9, 1.55, { kracht: 1, schild: "rond", charisma: 7, loon: 2.4 }), pas: metBuffs(4),
      fases: [{ onder: 0.5, naam: "DE SLANG WORDT WAKKER", tekst: "Draco laat zijn schild vallen en lacht. \"Nu mag het pijn doen.\"", stats: { kracht: 2, beh: 1 }, vaardigheden: ["brul"], brein: "woest" }],
      intro: ["Het toernooi van de stadhouder. Twintigduizend mensen. In de loge zit Petillius Cerialis, en naast hem zit Calvus. Hij zwaait.", "\"Honderdtwaalf gevechten, honderdtwaalf keer gewonnen. Ze zoeken nog iemand voor honderddertien.\"", "\"Ik doe het snel. Ik heb vanavond een feest. Dat van mijn overwinning.\""],
      na: ["\"Honderdtwaalf… en één. Niemand vertelde me hoe dit voelt. Het doet pijn, hoor.\""],
    },
  ],

  aankomst: [
    "Colonia. Stenen muren, stenen straten, en mensen langs de kant die jouw naam roepen. Ze gooien bloemen. Eentje gooit een ui.",
    { op: "decimus", x: 60, gewapend: true }, "decimus: Prefect. Van duizend ruiters. De Bataven zwemmen met paard en al de Rijn over, en nu doen ze dat voor jou.",
    { op: "calvus", x: 170 }, "calvus: De held van de overkant! Aemilius Calvus, tribuun. Wij gaan het heel goed met elkaar vinden.",
    "calvus: Ik lees graag. Vanochtend nog een verslag, van een zekere Saturninus. Er brandde een dorp in. En iemand riep een naam.",
    "Hij glimlacht. Hij weet wie je bent.",
    { als: { dief: "dekken" }, dan: ["calvus: En er was iets met zwaarden, in Castellum. Vier stuks. Onder een paardendeken. Ik ben dol op details."] },
    { af: "calvus" }, "decimus: Die man poetst zijn tanden met andermans geheimen. Kijk uit wat je drinkt.", { af: "decimus" },
  ],

  na: {
    0: [{ staat: "b" }, "b: Calvus heeft een lijstje. Alles wat jij ooit deed. Hij leest het voor aan zijn vechters. Daar krijgen ze energie van."],
    1: [{ als: { lucius: "laten" }, dan: ["Verderop laadt de man met de visserspet een boot uit. \"Volgende keer mijn vuurtje,\" roept hij. \"En ik zie jou ook niet!\""], anders: ["Hij legt zijn helm op de kade en loopt weg. Niemand houdt hem tegen. Jij ook niet, dit keer."] }],
    2: [
      { toneel: "/bg/colonia-kamp.webp", ik: -80 }, "Op je kamer ligt een plankje op je kussen. Er staan zes woorden in gekrast.", "We zien elkaar bij Vetera. Brinno.",
      "Je leest het twee keer. Dan stop je het in het vuur. Het hout is nat. Het duurt lang.",
    ],
  },

  eind: [
    "Het is stil in de arena. Dan staat de stadhouder op, als eerste. Daarna alle twintigduizend.",
    { op: "calvus", x: 150 }, "calvus: Mooi gevochten. Echt. Geniet ervan. Ik heb nog een heleboel bladzijden.",
    "Onder in zijn eigen koffer zit ook een geheim. Venenus heeft het je verkocht. Calvus betaalde zijn soldaten met vals zilver.",
    { kies: "calvus", bij: { geheim: [{ pose: { calvus: "raak" } }], eerlijk: [{ pose: { calvus: "borst" } }] } },
    { af: "calvus" }, { op: "cerialis", x: 130 },
    "cerialis: Petillius Cerialis, stadhouder. Ik versloeg vorig jaar jouw volk. Nu juich ik voor je. De wereld is een rare arena.",
    "cerialis: Brinno verzamelt een leger bij Vetera. Zes stammen. Ik stuur mijn beste legaat, en jou.",
    { als: { calvus: "geheim" }, dan: ["cerialis: Die legaat is Calvus. Ja, ik weet het van dat zilver. Zijn vader weet weer iets van mij. Zo werkt Rome."], anders: ["cerialis: Die legaat is Calvus. Promotie. Zijn vader kent mensen. Zo werkt Rome."] },
  ],
  kreten: ["Het publiek gooit bloemen.", "Iemand in de loge snuift.", "Een senator vraagt wie er wint.", "Er wordt gewed. Veel.", "Een paard hinnikt alsof het meedoet."],
};
