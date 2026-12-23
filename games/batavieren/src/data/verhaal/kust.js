// Gebied 6, De Kust (VERHAAL.md, gebied 6). Je bent onderofficier, met je eigen groep. Iemand steelt het graan van
// Rome, en iedereen wijst naar de Friese zeerovers. Hoe een scène werkt: data/gebied/scene.js.
import { MENSEN } from "../mensen.js";
import { MONSTERS } from "../monsters.js";
import { vechter } from "../gebied/niveau.js";

const { sextus, ewout, tjalling, okke } = MENSEN;

export const KUST = {
  lijst: [
    {
      ...sextus, titel: "Kapitein van een te licht schip", ...vechter(6, 0.9, { schild: "rond", charisma: 4 }),
      intro: ["Kapitein Sextus Navius meldt voor de vierde keer deze maand een overval. Er zit geen krasje op zijn schip.", "\"Zeerovers! Honderden! Ze namen precies het graan mee, en verder niets.\"", "\"Wat er onder dat zeil ligt? Dat gaat een onderofficier niets aan.\""],
      na: ["\"Goed, het is graan. MIJN graan. Rome heeft er zoveel van.\""],
    },
    {
      ...ewout, titel: "Strandjutter", ...vechter(6, 0.88, { beh: 1, schild: "rond" }), uitrusting: { ...ewout.uitrusting, afstand: { id: "harpoen", munitie: 2 } },
      intro: ["Op het strand ligt een wrak op zijn kant. Er klimt een man uit, met drie helmen op en een vierde in zijn hand.", "\"Wat de zee brengt, is van Ewout. Ze bracht nu ook jou.\""],
      na: ["\"Mag ik één helm houden? Deze zit zo lekker.\""],
    },
    {
      ...tjalling, titel: "Zeerover, met zeehond", ...vechter(6, 1.32, { beh: 2, schild: "rond" }),
      intro: ["In de duinen ligt een zeehond in de zon. Ernaast ligt een zeerover, precies zo.", "\"Ssst. Snoet slaapt. Als je haar wakker maakt, maak ik jou slapend.\"", "De zeehond opent één oog. Ze klapt langzaam met haar vinnen."],
      na: ["\"Snoet! Je zou bijten! Ze zou bijten.\""],
    },
    {
      ...okke, titel: "Koning van de zeerovers", baas: true, ...vechter(6, 1.33, { kracht: 1, schild: "rond", charisma: 5, loon: 2.2 }),
      fases: [{ onder: 0.4, naam: "ZOUT IN DE WONDEN", tekst: "Okke trekt een pijl uit zijn schouder en gooit hem overboord. \"Eindelijk wakker!\"", stats: { kracht: 2 }, vaardigheden: ["brul"], brein: "woest" }],
      intro: ["Het dek van de Zoutbaard kraakt onder zijn laarzen. Okke plundert alles wat drijft, ook de bootjes van Bataafse vissers.", "\"Een Bataaf met een Romeinse helm. Dat is een vis met schoenen.\"", "\"Ik geef je één kans om zelf te springen. Nee? Mooi. Ik duw liever.\""],
      na: ["\"Ha! Verslagen op mijn eigen dek. Daar maken ze een lied van. Een kort lied.\""],
    },
    {
      ...MONSTERS.wadworm, stem: null, ...vechter(6, 3.3, { kracht: 11, beh: 1, loon: 2 }),
      intro: ["Het is eb. Het wad ligt open tot aan de horizon. En dan begint het zand te ademen.", "De Wadworm. De zeerovers gooien al honderd jaar buit in zijn bek, zodat hij niet hoger komt kijken.", "Vandaag was er geen buit. Nu komt hij hoger kijken."],
    },
  ],

  aankomst: [
    "Na zes dagen lopen houdt het land op. Er is alleen nog wind, water en een vlag die bijna van zijn stok waait.",
    { op: ["decimus", "romein", "germaan"], x: 30, gewapend: true },
    "decimus: Onderofficier. Zo moet ik je nu noemen. Dat doe ik één keer. Dit was hem.",
    "Dit is je groep. Drie man, en ze kijken allemaal naar jou. Vroeger keek jij ook zo naar iemand.",
    { als: { waar: "titus" }, dan: ["titus: Ik heb zout in mijn oren. En in het brood. Het brood is trouwens beter zo."], anders: ["felix: Als het water weggaat, komt het dan ook terug? Hoe hard?"] },
    { als: { waar: "metGerulf" }, dan: ["gerulf: Zeerovers zijn struikrovers zonder struiken. Laat mij maar praten."] },
    { als: { waar: "metTammo" }, dan: ["tammo: Mijn oom was visser. Tot de zee hem hield."] },
    { als: { waar: "metEbbo" }, dan: ["ebbo: Nat."] },
    "decimus: Er verdwijnt graan. Hele schepen vol. Begin bij de kapiteins. Dieven schreeuwen het hardst om hulp.",
    { af: ["decimus", "romein", "germaan"] },
  ],

  na: {
    0: ["b: Die Okke bestaat echt, hoor. Ik gaf hem alleen overal de schuld van. Hij vond dat eerder een eer.", "In zijn kasboek staan twee rijen. Een voor Rome, en een met de waarheid."],
    1: [
      { staat: "b" }, "b: Gisteren was er hier nog een. Bataaf, litteken op zijn wang. Die wilde geen helmen. Die wilde alles met een punt.",
      "Achter de duinen ligt een sloep. Twee zeerovers laden er bundels speren in. Een man telt ze.",
      { op: "brinno", x: 180, ms: 1400 }, "Brinno. Hij ziet jou ook. Hij legt één vinger op zijn lippen, en duwt de boot het water in.",
      { af: "brinno" },
    ],
    2: [{ staat: "b" }, "b: Okke ligt achter de derde zandbank. Zeg niet dat je het van mij hebt. Zeg dat je het van Snoet hebt.", "Snoet knikt."],
    3: [
      { kies: "buit", bij: { delen: [{ op: ["romein", "germaan"], x: 20, van: "links" }], afdragen: [{ op: "decimus", x: 20, van: "links" }] } },
      "b: Eén ding nog. Die buit was niet voor mij. Die was voor hem, daar beneden.", "b: Wij brachten hem elke maand een kist. Vandaag is hij aan de beurt, en het ruim is leeg.",
    ],
  },

  eind: [
    "De worm zakt terug in het zand. Het wad trilt nog een tijdje na, zoals een buik na het eten.",
    { op: ["decimus", "romein", "germaan"], x: 40 },
    { als: { waar: "titus" }, dan: ["titus: Eerst een moeras, nu een strand. Mag het volgende gevecht tegen een kussen?"], anders: ["felix: Ik heb hem geprikt. Heb je het gezien? Ik heb hem ECHT geprikt."] },
    { als: { waar: "metGerulf" }, dan: ["gerulf: Honderd jaar betaalden ze dat beest. Zo doen wij dat dus ook, met Rome."] },
    { als: { waar: "metTammo" }, dan: ["tammo: Ik zag een laars in zijn keel. Ik zeg niet dat het die van mijn oom was."] },
    { als: { waar: "metEbbo" }, dan: ["ebbo: Lang."] },
    "decimus: Er is een brief. In het Hoogland woont een stam die nog nooit boog. Rome wil dat ze buigen vóór de winter.",
    "decimus: Neem een mantel mee. Neem er twee.",
  ],
  kreten: ["Een meeuw steelt iemands brood.", "Een golf spoelt een laars aan.", "Een visser legt zijn net neer om te kijken.", "Ergens klapt een zeehond.", "De wind neemt een vloek mee naar zee."],
};
