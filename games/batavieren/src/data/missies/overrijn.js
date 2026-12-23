// De zijmissies van het Hoogland, over de Rijn, Colonia en Vetera (velden: data/missies.js). De tweede missie van een
// gebied zie je pas als je de eerste deed, en geeft een legendarisch stuk.
import { heeftVlag } from "../../spel/vlaggen.js";
import { MENSEN } from "../mensen.js";
import { STAD } from "../verhaal.js";
import { makkerIn, vechter } from "../gebied/niveau.js";
import { mens } from "../verkopers/mens.js";

const stand = (gebied, n) => (save) => (save.voortgang[gebied] ?? 0) >= n, na = (id) => (save) => heeftVlag(save, `missie:${id}`);
const kwaad = (titel, V, waarden) => { const { look: { ch, haar, baard, ...uitrusting }, ...m } = V; return { ...m, titel, ch, haar, baard, uitrusting, ...waarden }; };
const maat = (M, titel, nr, maal) => makkerIn({ ...M, titel, fases: [], baas: false, stats: { charisma: 3, blok: 0.45 } }, nr, maal);

const opzichter = (naam, haar, wapen, maal, rest) => kwaad("Opzichter van Cornelius", mens(naam, null, [4, 1, 2, 2], haar, "kort", { boven: ["tuniek", "#c0581e", "#e8b830"], onder: ["broek", "#4a3a2a"], schoenen: "laarzen", pantser: "leer:berg", helm: "brons:berg", wapen: `${wapen}:berg` }), vechter(7, maal, rest));
const drinker = (naam, haar, wapen, maal, rest) => kwaad("Heeft er zeven op", mens(naam, null, [3, 2, 2, 2], haar, "lang", { boven: ["bloot"], onder: ["ruit", "#5a3a2a"], schoenen: "laarzen", mantel: "vel", sieraad: "armbanden", wapen: `${wapen}:runen` }), vechter(8, maal, rest));
const held = (naam, huid, haar, wapen, maal, rest) => kwaad("Nieuwe gladiator", mens(naam, null, [huid, 1, 0, 2], haar, "geen", { boven: ["bloot"], onder: ["lendendoek", "#b8323a"], schoenen: "sandalen", helm: "galea:zilver", armen: "manica:zilver", benen: "ocreae:zilver", wapen: `${wapen}:zilver` }), vechter(9, maal, rest));

export const OVERRIJNMISSIES = {
  mijnlicht: {
    naam: "Licht in de mijn", gebied: "hoogland", icoon: "houweel", bg: "/bg/hoogland-mijn.webp",
    tekst: "Achter de planken zitten nog mijnwerkers opgesloten. Ruthard Steenhand kent de weg, ook zonder lamp.",
    open: stand("hoogland", 1),
    ploeg: () => ({ bondgenoten: [maat(MENSEN.ruthard, "Kent elke steen", 7, 0.65)], vijanden: [opzichter("Bibulus", ["romeins", "#3a2a1a"], "knots", 1), opzichter("Crassus", ["kalend", "#5a4a3a"], "spatha", 0.9, { beh: 1 })] }),
    intro: ["Achter de planken zingen mensen, heel zacht. Voor de planken staan twee opzichters met een sleutel.", "\"Niemand komt eruit voordat de karren vol zijn,\" zegt Bibulus. \"Zo staat het in het contract.\"", "\"Ik kan niet lezen,\" zegt Ruthard. Hij pakt zijn bijl."],
    beloning: { goud: 1900, kist: "bergkist" },
    klaarTekst: "Elf mijnwerkers knipperen tegen het daglicht. De oudste pakt je mouw. Diep onder in de gang hoorden ze elke nacht iemand hameren. Van de andere kant. Uit de richting van de waterval.",
  },
  waterval: {
    naam: "De smid achter het water", gebied: "hoogland", icoon: "aambeeld", bg: "/bg/hoogland-stenen.webp",
    tekst: "Achter de waterval klinkt een hamer. De stam zegt dat daar al honderd jaar niemand woont.",
    open: na("mijnlicht"),
    ploeg: () => ({ vijanden: [{
      ...kwaad("Smeedt al honderd jaar", mens("Oom Steen", null, [0, 0, 2, 2], ["manen", "#c8d0dc"], "tweevlecht", { boven: ["bloot"], onder: ["broek", "#4a525e"], schoenen: "laarzen", pantser: "leer:berg", armen: "armstukken:berg", sieraad: "armbanden", wapen: "hamer:berg" }, { teken: "strepen" }), vechter(7, 1.6, { kracht: 2, beh: -2, charisma: 4 })),
      fases: [{ onder: 0.45, naam: "HEET IJZER", tekst: "Oom Steen houdt zijn hamer in het vuur. Tot hij wit is.", stats: { kracht: 2 }, herstel: true }],
    }] }),
    intro: ["Achter het water loopt een trap omhoog, naar een kring van stenen. Er brandt een vuur zonder hout. Een kleine, heel brede man kijkt niet op.", "\"Klanten. Na honderd jaar. En ik ben net bezig.\"", "\"Ik geef mijn beste hamer alleen aan wie er een klap van overleeft. Eerlijk is eerlijk.\""],
    beloning: { goud: 1250, item: { basis: "hartvandeberg", zeldzaam: "legendarisch", mods: [{ id: "donder" }, { id: "scherp", kracht: 2 }] } },
    klaarTekst: "\"Hm. Je staat nog.\" Hij drukt de hamer in je handen. Als je omkijkt, staan er alleen nog stenen. Maar de hamer is warm. En hij klopt.",
  },
  drinkgelag: {
    naam: "Het drinkgelag", gebied: "rijn", icoon: "kroes", bg: "/bg/rijn-hal.webp",
    tekst: "Quintus Rebilus geeft een feest. De regels zijn simpel: wie als laatste staat, krijgt het laatste vat.",
    open: stand("rijn", 3),
    ploeg: () => ({ bondgenoten: [maat(MENSEN.rebilus, "Je gastheer", 8, 0.65)], vijanden: [drinker("Hrothgar", ["krijgersvlecht", "#c0581e"], "bijl", 1.15, { beh: -2 }), drinker("Kleine Odda", ["wildebos", "#e8c060"], "hamer", 1.05, { kracht: 1, beh: -2 })] }),
    intro: ["Acht bekers later is de zaal een stuk leger. Er staan nog vier mensen. Jij bent er een van, zegt Quintus.", "\"Kleine Odda!\" roept iemand. Er staat een man op. En hij blijft opstaan.", "\"Dat laatste vat is van MIJ,\" zegt Hrothgar tegen een paal."],
    beloning: { goud: 2800, kist: "runenkist" },
    klaarTekst: "Het laatste vat is leeg. Dat was het al de hele avond. Quintus vertelt nog één verhaal: over een held op de heuvel, begraven met zijn bijl. Die bijl bijt, zegt hij. En dan valt hij van zijn bank.",
  },
  wolf: {
    naam: "De held op de heuvel", gebied: "rijn", icoon: "wolf", bg: "/bg/rijn-woud.webp",
    tekst: "Op de heuvel ligt een held begraven, met een bijl die bijt. Hij slaapt licht.",
    open: na("drinkgelag"),
    ploeg: () => ({ vijanden: [{
      ...kwaad("Dood, maar niet helemaal", mens("Hariwulf", null, [0, 2, 0, 2], ["halflos", "#d8d4c8"], "vlecht", { boven: ["mouwloos", "#4a4a5a", "#7fd0ff"], onder: ["broek", "#2e2a34"], schoenen: "windsels", pantser: "malien:runen", helm: "wolf", mantel: "vel", sieraad: "torques", wapen: "bijl:been" }, { teken: "strepen", lijf: "littekens" }), vechter(8, 1.45, { kracht: 2, charisma: 5 })),
      mods: [{ id: "dorst" }], fases: [{ onder: 0.4, naam: "DE WOLF KOMT BOVEN", tekst: "Hariwulf laat zijn hoofd zakken. Als hij opkijkt, is het geen gezicht meer.", stats: { kracht: 2, beh: 2 }, brein: "woest" }],
    }] }),
    intro: ["De stenen op de heuvel liggen scheef. Er zit een hand tussen. De hand wenkt.", "\"Wakker,\" zegt een stem vol aarde. \"Is het al de laatste slag?\"", "\"Nee? Dan maak jij hem maar de laatste. Voor een van ons.\""],
    beloning: { goud: 1850, item: { basis: "wolvenbijt", zeldzaam: "legendarisch", mods: [{ id: "dorst" }, { id: "woest", kracht: 1 }] } },
    klaarTekst: "\"Goede slag,\" zegt Hariwulf. \"Die telt.\" Hij gaat weer liggen, en trekt een steen over zich heen als een deken. De bijl laat hij buiten staan.",
  },
  veteranen: {
    naam: "Terug in de arena", gebied: "colonia", icoon: "beer", bg: "/bg/colonia-arena.webp",
    tekst: "Ursus de Beer geeft les aan de gladiatorenschool. Zijn nieuwe leerlingen geloven niet dat jij hem ooit versloeg.",
    open: stand("colonia", 1),
    ploeg: () => ({ bondgenoten: [maat(STAD[3], "Oude vriend, oude rug", 9, 0.8)], vijanden: [held("Ferocio", 6, ["kort", "#1a1614"], "gladius", 1.15, { beh: 1 }), held("Astyr", 8, ["kaal", "#1a1614"], "hasta", 1.05, { beh: 1 })] }),
    intro: ["Ursus de Beer is grijs geworden om zijn neus. Hij tilt je op, en zet je weer neer.", "\"Dit is hem! De kleine Batavier! Die mij in het zand legde!\"", "De leerlingen kijken naar jou. Dan naar Ursus. Dan beginnen ze te lachen. Dat hadden ze niet moeten doen."],
    beloning: { goud: 4000, kist: "zilverkist" },
    klaarTekst: "\"Ze luisteren nu beter,\" zegt Ursus tevreden. Een van de jongens wil iets goedmaken. Hij sjouwde vorige week kisten naar een schip met het zegel van Calvus. Ze rammelden. En er keek iemand uit.",
  },
  zegel: {
    naam: "Het schip van Calvus", gebied: "colonia", icoon: "schip", bg: "/bg/colonia-haven.webp",
    tekst: "In de haven ligt een schip met het zegel van Calvus. Er zit iets in het ruim wat van Rome is, en niet van hem.",
    open: na("veteranen"),
    ploeg: () => ({ vijanden: [{
      ...kwaad("Heeft geen naam, alleen een masker", mens("De Man met het Gouden Gezicht", null, [4, 2, 0, 1], ["kort", "#2e2624"], "geen", { boven: ["lang", "#1e1a24", "#e8b830"], onder: ["broek", "#1e1a24"], schoenen: "laarzen", pantser: "schubben:zilver", helm: "galea:goud", armen: "manica:zilver", mantel: ["mantel", "#1e1a24"], wapen: "spatha:zilver" }), vechter(9, 1.32, { beh: 2, charisma: 6 })),
      fases: [{ onder: 0.4, naam: "HET MASKER BARST NIET", tekst: "Je raakt hem vol in zijn gezicht. Het gezicht blijft even vriendelijk kijken.", stats: { beh: 2, kracht: 1 }, brein: "woest" }],
    }] }),
    intro: ["De kade is donker. Bij het schip kijkt een gezicht van goud naar je. Het knippert niet.", "\"Calvus spaart gezichten,\" zegt het masker. \"Dit was van een keizer. De mijne heeft hij ook.\"", "\"Het spijt me. Ik word per bezoeker betaald.\""],
    beloning: { goud: 2700, item: { basis: "gezichtvanrome", zeldzaam: "legendarisch", mods: [{ id: "gehard", kracht: 3 }, { id: "ontzag", kracht: 2 }, { id: "taai", kracht: 4 }] } },
    klaarTekst: "Het masker valt. Eronder zit een heel gewone man, met sproeten. \"Mag ik nu naar huis?\" vraagt hij. Het masker mag jij houden. Hij wil het nooit meer zien.",
  },
  tempel: {
    naam: "De leeuw van Magusanus", gebied: "vetera", icoon: "leeuw", bg: "/bg/vetera-tempel.webp",
    tekst: "In de tempel van de Bataven brandt nog licht. Iemand bewaakt daar de huid van een leeuw. Al heel lang.",
    open: stand("vetera", 2),
    ploeg: () => ({ vijanden: [{
      ...kwaad("Priester van de god met de knots", mens("Haldavo", null, [2, 2, 1, 2], ["wildebos", "#c9a040"], "ruig", { boven: ["bloot"], onder: ["rok", "#8a5f1e"], schoenen: "blootsvoets", mantel: "vel", sieraad: "beide", armen: "armstukken:goud", wapen: "knots:goud" }, { lijf: "littekens" }), vechter(10, 1.55, { kracht: 3, beh: -1, charisma: 7 })),
      fases: [{ onder: 0.45, naam: "DE GOD KIJKT", tekst: "Achter Haldavo gaan alle vuren tegelijk aan.", stats: { kracht: 2 }, herstel: true }],
    }] }),
    intro: ["Op de trap van de tempel zit een reus van een man. Hij houdt een leeuwenhuid op schoot, als een kat.", "\"Vannacht bidden er twee legers tot dezelfde god. Dat vindt hij ingewikkeld.\"", "\"Dus hij wil gewoon weten wie de sterkste is. Kom boven. Schoenen uit.\""],
    beloning: { goud: 5000, item: { basis: "leeuwenhuid", zeldzaam: "legendarisch", mods: [{ id: "taai", kracht: 4 }, { id: "adem", kracht: 6 }, { id: "ontzag", kracht: 2 }] } },
    klaarTekst: "\"Dat is dan duidelijk.\" Haldavo legt de huid over je schouders. Hij is warm. Er klinkt een heel diep gespin, en je weet niet waarvandaan.",
  },
};
