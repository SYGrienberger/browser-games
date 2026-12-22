// De kaarten van de Venen, het brandende dorp en de Kust (gebied 4, 5 en 6). Velden: data/plaatsen.js.
const missie = (id) => ({ modus: "missie", id }), raid = (id) => ({ modus: "raid", id }), OVERLEVEN = { modus: "overleven" };

export const NOORD = {
  venen: {
    bg: "/bg/gebied-venen.webp", breed: 960, hoog: 540,
    plaatsen: {
      kamp: { x: 160, y: 345, naam: "Het kamp op het droge", tekst: "Het enige stuk grond dat niet beweegt. Hier ben je veilig." },
      boerderij: { x: 440, y: 425, naam: "De boerderij van Hemmo", tekst: "Een huis op palen, een veld vol turf en één heel tevreden koe.", vecht: 0 },
      vlonder: { x: 478, y: 298, naam: "Het vlonderpad", tekst: "De planken bewegen. Iemand praat, maar er antwoordt niemand.", vecht: 1 },
      mist: { x: 656, y: 215, naam: "De dwaallichten", tekst: "Lichtjes in de mist. Ze blijven net te ver weg. Altijd.", vecht: 2 },
      hut: { x: 790, y: 82, naam: "De hut met de lampjes", tekst: "Hij staat scheef, hij ruikt naar soep, en er hangen beurzen aan het dak.", vecht: 3, label: "l" },
      poel: { x: 778, y: 225, naam: "De diepe poel", tekst: "Er steken wortels uit het water. Ze waren gisteren nog ergens anders.", vecht: 4 },
      weg: { x: 890, y: 402, naam: "De oude weg", tekst: "Een Romeinse weg, half verzonken. Wie hier loopt, zoekt ruzie of een vergeten kar.", vecht: "vrij", label: "l" },
      berken: { x: 186, y: 98, naam: "De berkenkring", tekst: "Witte bomen om oude stenen. De geesten vechten er mee: golf na golf.", vecht: OVERLEVEN },
      kar: { x: 800, y: 440, naam: "De omgevallen kar", tekst: "Verse wielsporen, verse hoefsporen, en een hap uit de heide.", vecht: missie("koe"), label: "l" },
      zijpad: { x: 350, y: 138, naam: "Het vergeten zijpad", tekst: "Deze planken staan op geen enkele kaart. Aan het eind brandt één groen licht.", vecht: missie("lichtje") },
      wortels: { x: 884, y: 262, naam: "Tussen de wortels", tekst: "Hij is teruggegroeid, en hij heeft nieuwe armen. Kom hier niet alleen.", vecht: raid("moerwortel"), label: "l" },
    },
    kruis: { k1: { x: 285, y: 306 }, k2: { x: 605, y: 306 }, zuid: { x: 70, y: 455 }, einde: { x: 768, y: 385 } }, uit: { x: 14, y: 505 },
    paden: [
      ["kamp", "k1", [[205, 332], [240, 325]]], ["k1", "vlonder", [[340, 318], [385, 315], [440, 304]]], ["vlonder", "k2", [[520, 308], [560, 316]]],
      ["k2", "mist", [[610, 262], [632, 230]]], ["mist", "hut", [[690, 200], [736, 180], [744, 130], [764, 100]]], ["mist", "poel", [[700, 226], [740, 236]]], ["poel", "wortels", [[800, 262], [842, 276]]],
      ["k2", "einde", [[634, 340], [690, 372], [735, 384]]], ["einde", "kar", [[772, 415]]], ["kar", "weg", [[850, 418]]],
      ["k1", "berken", [[298, 260], [270, 220], [228, 170], [212, 130]]], ["berken", "zijpad", [[232, 135], [312, 126]]],
      ["kamp", "zuid", [[100, 420]]], ["zuid", "uit", [[40, 480]]], ["zuid", "boerderij", [[120, 505], [230, 528], [350, 532], [392, 525], [430, 485]]],
    ],
  },
  dorp: {
    bg: "/bg/gebied-dorp.webp", breed: 960, hoog: 540,
    plaatsen: {
      kamp: { x: 110, y: 400, naam: "Het legerkamp", tekst: "Rode tenten in een geoogst veld. Hier ben je veilig. De rest van het dorp niet." },
      schuur: { x: 214, y: 118, naam: "De graanschuur", tekst: "Er wordt gelachen, daarbinnen. Niemand hier heeft iets te lachen.", vecht: 0 },
      smidse: { x: 480, y: 108, naam: "De smidse", tekst: "Een stenen huis met een hoge schoorsteen. Je weet hoe het er vanbinnen uitziet.", vecht: 1 },
      hek: { x: 832, y: 62, naam: "Het gat in het hek", tekst: "Achter het laatste veld begint het bos. Er fluistert daar iemand.", vecht: 2, label: "l" },
      werkplaats: { x: 390, y: 108, naam: "De werkplaats van je vader", tekst: "Zijn houtstapel ligt nog netjes. De tribuun wacht ernaast, met een fakkel.", vecht: 3, label: "l" },
      voorde: { x: 762, y: 400, naam: "De voorde", tekst: "Plunderaars steken hier over met volle zakken. Sommige zakken mogen wel terug.", vecht: "vrij" },
      grafheuvel: { x: 430, y: 462, naam: "De grafheuvel", tekst: "Hier liggen je voorouders. Ze kijken mee, golf na golf.", vecht: OVERLEVEN },
      put: { x: 512, y: 258, naam: "De put onder de eik", tekst: "Je weet waar de put is, zonder te kijken. Iemand anders weet het ook.", vecht: missie("put") },
    },
    kruis: { k1: { x: 122, y: 238 }, plein: { x: 392, y: 262 }, oost: { x: 588, y: 212 }, zuid: { x: 556, y: 292 } }, uit: { x: 14, y: 180 },
    paden: [
      ["uit", "k1", [[70, 206]]], ["kamp", "k1", [[78, 340], [62, 296], [92, 262]]], ["k1", "schuur", [[178, 215], [214, 170]]], ["k1", "plein", [[190, 258], [290, 262]]],
      ["plein", "zuid", [[412, 285], [470, 294]]], ["zuid", "put", []], ["zuid", "oost", [[566, 250]]], ["oost", "smidse", [[530, 185], [470, 172], [462, 135]]], ["smidse", "werkplaats", [[440, 128]]],
      ["oost", "hek", [[640, 205], [700, 160], [760, 128], [810, 92]]], ["zuid", "voorde", [[600, 338], [690, 362], [735, 385]]],
      ["plein", "grafheuvel", [[408, 310], [392, 345], [402, 400]]],
    ],
  },
  kust: {
    bg: "/bg/gebied-kust.webp", breed: 960, hoog: 540,
    plaatsen: {
      kamp: { x: 860, y: 385, naam: "Het duinkamp", tekst: "Tenten vol zand, en brood vol zand. Hier ben je veilig." },
      haven: { x: 545, y: 392, naam: "De haven", tekst: "Schepen vol graan. Eén ligt wel erg hoog op het water.", vecht: 0 },
      wrak: { x: 178, y: 232, naam: "Het wrak", tekst: "Het ligt op zijn kant. Er klimt iets in rond, met een helm op. Of drie.", vecht: 1 },
      duinen: { x: 566, y: 180, naam: "De duinpan", tekst: "Uit de wind, in de zon. Een mooie plek voor een dutje, vindt ook een zeehond.", vecht: 2 },
      schip: { x: 505, y: 86, naam: "Het zwarte schip", tekst: "Een rood zeil, een zwarte vlag en heel luid gezang.", vecht: 3, label: "l" },
      wad: { x: 214, y: 112, naam: "Het wad", tekst: "In het zand loopt een spoor, breder dan een weg. Het draait rond.", vecht: 4 },
      vuurtoren: { x: 690, y: 392, naam: "De vuurtoren", tekst: "Matrozen wachten hier op de vloed. Wachten maakt ze vechtlustig.", vecht: "vrij" },
      hoog: { x: 836, y: 98, naam: "Het hoge duin", tekst: "Vanaf hier zie je ze aankomen, boot na boot: golf na golf.", vecht: OVERLEVEN },
      baai: { x: 712, y: 80, naam: "De stille baai", tekst: "Er liggen netten in het zand. En een heel klein mutsje.", vecht: missie("snoet"), label: "l" },
      hutje: { x: 300, y: 222, naam: "De hut van de jutter", tekst: "Er staat een fles op tafel. Er zit geen drank in, maar een kaart.", vecht: missie("fles") },
      spiraal: { x: 160, y: 84, naam: "Het hart van de spiraal", tekst: "Het zand draait hier langzaam rond. Wie blijft staan, zakt. Wie alleen is, ook.", vecht: raid("wadworm") },
    },
    kruis: { k1: { x: 738, y: 292 }, k2: { x: 646, y: 262 }, k3: { x: 604, y: 146 }, west: { x: 408, y: 268 }, k4: { x: 740, y: 372 } }, uit: { x: 950, y: 218 },
    paden: [
      ["uit", "kamp", [[928, 252], [942, 305], [908, 345]]], ["kamp", "k1", [[800, 340], [770, 312]]], ["k1", "k4", [[752, 330]]], ["k4", "vuurtoren", []], ["vuurtoren", "haven", [[640, 398], [590, 395]]],
      ["k1", "k2", [[696, 280]]], ["k2", "k3", [[652, 210], [636, 170]]], ["k3", "duinen", []], ["k3", "schip", [[600, 122], [560, 96]]], ["k3", "hoog", [[690, 176], [770, 172], [800, 135]]], ["hoog", "baai", [[790, 100], [750, 76]]],
      ["k2", "west", [[600, 296], [520, 310], [450, 300]]], ["west", "hutje", [[370, 235]]], ["hutje", "wrak", [[240, 236]]], ["hutje", "wad", [[262, 180], [240, 148]]], ["wad", "spiraal", [[212, 74], [178, 66]]],
    ],
  },
};
