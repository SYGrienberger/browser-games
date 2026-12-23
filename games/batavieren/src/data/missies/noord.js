// De zijmissies van de Venen, het dorp en de Kust (velden: data/missies.js). In elk gebied ligt een legendarisch
// stuk; in de Venen en aan de Kust zie je die missie pas als je de eerste deed.
import { heeftVlag } from "../../spel/vlaggen.js";
import { MENSEN } from "../mensen.js";
import { makkerIn, vechter } from "../gebied/niveau.js";
import { mens } from "../verkopers/mens.js";

const stand = (gebied, n) => (save) => (save.voortgang[gebied] ?? 0) >= n, na = (id) => (save) => heeftVlag(save, `missie:${id}`);
// een vijand: iemand met een gezicht en kleren (verkopers/mens.js), en zijn waarden
const kwaad = (titel, V, waarden) => { const { look: { ch, haar, baard, ...uitrusting }, ...m } = V; return { ...m, titel, ch, haar, baard, uitrusting, ...waarden }; };

const smokkelaar = (naam, haar, wapen, maal, rest) => kwaad("Smokkelaar", mens(naam, null, [3, 1, 1, 1], haar, "stoppel", { boven: ["mouwloos", "#4a4a3a", "#2e2a24"], onder: ["broek", "#3a3226"], schoenen: "laarzen", helm: "kap", wapen: `${wapen}:veen` }), vechter(4, maal, rest));
const plunderaar = (naam, haar, wapen, maal, rest) => kwaad("Werkt voor de Hyena", mens(naam, null, [5, 1, 1, 1], haar, "sik", { boven: ["tuniek", "#8a6a2a", "#e8b830"], onder: ["lendendoek", "#c9b48e"], schoenen: "laarzen", pantser: "leer:brand", wapen: `${wapen}:brand` }), vechter(5, maal, rest));
const jager = (naam, haar, wapen, maal, rest) => kwaad("Robbenjager", mens(naam, null, [2, 1, 2, 1], haar, "ruig", { boven: ["lang", "#4a5a6a", "#2e3a44"], onder: ["broek", "#3a3a3a"], schoenen: "laarzen", helm: "kap", wapen: `${wapen}:zee` }), vechter(6, maal, rest));

export const NOORDMISSIES = {
  koe: {
    naam: "De koe van Hemmo", gebied: "venen", icoon: "koe", bg: "/bg/venen-boerderij.webp",
    tekst: "Hemmo is zijn koe kwijt. Ze heet Koe. Hij is er kapot van, en hij gaat mee.",
    open: stand("venen", 1),
    ploeg: () => ({ bondgenoten: [makkerIn({ ...MENSEN.hemmo, titel: "Wil zijn koe terug", stats: { charisma: 2, blok: 0.75 } }, 4, 0.6)], vijanden: [smokkelaar("Dodde", ["kaal", "#3a2a1a"], "bijl", 0.95, { beh: 1 }), smokkelaar("Rikkert", ["staart", "#8a5a30"], "pugio", 0.85, { beh: 2 })] }),
    intro: ["Op het erf van de buren staan twee mannen, en een koe met een Romeinse helm op. \"Dat is geen koe,\" zegt de langste. \"Dat is een soldaat.\"", "\"Koe!\" roept Hemmo. \"Boe,\" zegt de soldaat."],
    beloning: { goud: 650, kist: "veenkist" },
    klaarTekst: "Koe loopt vanzelf naar huis. Onderweg blijft ze staan, en ze kijkt naar het noorden. Daar ligt een zijpad dat op geen kaart staat. Aan het eind brandt een groen licht.",
  },
  lichtje: {
    naam: "Het laatste lichtje", gebied: "venen", icoon: "lantaarn", bg: "/bg/venen-berken.webp",
    tekst: "Wiske heeft al haar lampjes geteld. Er brandt er één te veel.",
    open: na("koe"),
    ploeg: () => ({ vijanden: [{
      ...kwaad("Verdwaalde ooit, en bleef", mens("De Lantaarnman", null, [0, 2, 0, 0], ["lang", "#8d9a7e"], "ruig", { boven: ["lang", "#4a5a4a", "#7ac943"], onder: ["broek", "#2e3a2e"], schoenen: "blootsvoets", mantel: ["mantel", "#2a3a2a"], wapen: "pugio:runen" }), vechter(4, 1.75, { beh: 2, charisma: 4 })),
      mods: [{ id: "gif", kracht: 1 }], fases: [{ onder: 0.4, naam: "HET LICHT GAAT UIT", tekst: "Het wordt pikdonker. Alleen zijn mes gloeit nog.", stats: { beh: 2 }, brein: "woest" }],
    }] }),
    intro: ["Tussen witte bomen staat een man met een groen licht. Zijn laarzen zijn allebei rechts.", "\"Hierheen,\" zegt hij. \"Hierheen. Dat zeiden ze ook tegen mij.\"", "Je ziet geen lamp. Het is zijn mes dat gloeit."],
    beloning: { goud: 420, item: { basis: "dwaallicht", zeldzaam: "legendarisch", mods: [{ id: "gif", kracht: 2 }, { id: "vlug", kracht: 1 }] } },
    klaarTekst: "\"O,\" zegt de Lantaarnman. \"Dáár was het pad.\" Hij loopt weg, over water dat veel te diep is. Zijn mes ligt nog te gloeien in het mos.",
  },
  put: {
    naam: "Wat er in de put ligt", gebied: "dorp", icoon: "put", bg: "/bg/dorp-plein.webp",
    tekst: "Op de bodem van de put ligt iets in een geoliede doek. Je vader verstopte daar altijd alles. Je bent niet de enige die dat weet.",
    open: stand("dorp", 2),
    ploeg: () => ({ vijanden: [plunderaar("Nerva", ["krullen", "#1e1a18"], "gladius", 0.62, { beh: -3 }), plunderaar("Scaurus", ["kort", "#5a4a3a"], "hamer", 0.5, { beh: -4 })] }),
    intro: ["Twee mannen van Pomponius trekken aan het touw van de put. Er hangt iets langs en zwaars aan.", "\"Dit is van mijn vader,\" zeg je. \"Nu niet meer,\" zegt de grootste."],
    beloning: { goud: 450, item: { basis: "laatstespeer", zeldzaam: "legendarisch", mods: [{ id: "scherp", kracht: 2 }, { id: "opjepost" }] } },
    klaarTekst: "In de doek zit een speer. Hij is precies zo lang als jij nu bent, niet zoals je toen was. In de schacht staat iets gekrast: voor als hij thuiskomt.",
  },
  snoet: {
    naam: "Snoet is weg", gebied: "kust", icoon: "zeehond", bg: "/bg/kust-duinen.webp",
    tekst: "Tjalling huilt. Een zeerover die huilt, dat wil je niet horen. Robbenjagers hebben zijn zeehond.",
    open: stand("kust", 3),
    ploeg: () => ({ bondgenoten: [makkerIn({ ...MENSEN.tjalling, titel: "Snoets beste vriend", stats: { charisma: 3, blok: 0.45 } }, 6, 0.65)], vijanden: [jager("Bouke", ["kalend", "#8a5a30"], "pilum", 0.92), jager("Lolke", ["warrig", "#e8c060"], "bijl", 0.82)] }),
    intro: ["In de baai staat een kooi. Snoet zit erin, en speelt dood. Ze doet het heel slecht: ze gluurt.", "\"Een zeehond die kan klappen,\" zegt een jager. \"Daar geven ze in Colonia een fortuin voor.\"", "Tjalling zegt niets meer. Hij rent al."],
    beloning: { goud: 1300, kist: "zeekist" },
    klaarTekst: "Snoet klapt, en geeft jou iets nats: de kurk van een fles. De fles zelf staat bij de jutter op tafel, zegt Tjalling. Al jaren. Hij kreeg hem alleen nooit open.",
  },
  fles: {
    naam: "De kaart in de fles", gebied: "kust", icoon: "flespost", bg: "/bg/kust-wrak.webp",
    tekst: "De kurk past. In de fles zit een kaart, met een kruis precies onder het wrak.",
    open: na("snoet"),
    ploeg: () => ({ vijanden: [{
      ...kwaad("Kapitein van het wrak", mens("Schipper Sake", null, [0, 2, 1, 2], ["dreads", "#5a6a5a"], "tweevlecht", { boven: ["lang", "#2f4a4a", "#8d9a7e"], onder: ["broek", "#2e3a3a"], schoenen: "blootsvoets", pantser: "schubben:zee", helm: "brons:veen", mantel: ["mantel", "#1e3a3a"], wapen: "ever:zee" }, { teken: "ooglap" }), vechter(6, 1.45, { kracht: 1, charisma: 4 })),
      fases: [{ onder: 0.4, naam: "HET SCHIP KRAAKT", tekst: "Het hele wrak helt over. Sake staat nog steeds recht.", stats: { kracht: 2 }, brein: "woest" }],
    }] }),
    intro: ["Onder het wrak zit een luik. Onder het luik zit een kapitein. Er groeien mosselen op zijn helm.", "\"Een kapitein verlaat zijn schip niet,\" zegt hij. \"Ook niet als het schip hem verlaat.\"", "\"Je komt voor het roer. Ze komen altijd voor het roer.\""],
    beloning: { goud: 850, item: { basis: "golfbreker", zeldzaam: "legendarisch", mods: [{ id: "taai", kracht: 4 }, { id: "doornen" }] } },
    klaarTekst: "\"Goed dan. Neem jij het roer maar over.\" Hij geeft je zijn schild, gemaakt van het echte roer. Dan stapt hij van zijn schip af. Eindelijk. En hij vraagt waar je hier vis kunt eten.",
  },
};
