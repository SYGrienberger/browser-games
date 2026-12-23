// De kaarten van het Hoogland, over de Rijn, Colonia en Vetera (gebied 7 tot en met 10). Velden: data/plaatsen.js.
const missie = (id) => ({ modus: "missie", id }), raid = (id) => ({ modus: "raid", id }), OVERLEVEN = { modus: "overleven" };

export const OVERRIJN = {
  hoogland: {
    bg: "/bg/gebied-hoogland.webp", breed: 960, hoog: 540,
    plaatsen: {
      kamp: { x: 92, y: 362, naam: "Het winterkamp", tekst: "Tenten, een toren en heel veel dekens. Hier ben je veilig, en koud." },
      mijn: { x: 484, y: 400, naam: "De mijn", tekst: "Een gat in de berg. Er komt koude lucht uit, en het geluid van een houweel.", vecht: 0 },
      stenen: { x: 455, y: 214, naam: "De staande stenen", tekst: "Een kring van stenen. Er staan twee kommen klaar.", vecht: 1 },
      bergpad: { x: 716, y: 128, naam: "Het pad langs de rots", tekst: "Hier komt iedereen langs die naar boven wil. Of naar beneden moet.", vecht: 2 },
      rots: { x: 812, y: 86, naam: "De hoogste rots", tekst: "Vanaf hier zie je drie rivieren, en de hele stam die naar jou kijkt.", vecht: 3 },
      groeve: { x: 745, y: 262, naam: "De steengroeve", tekst: "Opzichters zoeken hier altijd sterke mensen. Ze vragen het niet.", vecht: "vrij" },
      hal: { x: 540, y: 74, naam: "De hal van de stam", tekst: "Rond het vuur meet de stam zijn krachten: golf na golf.", vecht: OVERLEVEN },
      gang: { x: 584, y: 440, naam: "De dichte gang", tekst: "Dichtgetimmerd. Toch schijnt er licht door de planken.", vecht: missie("mijnlicht") },
      waterval: { x: 206, y: 178, naam: "Achter de waterval", tekst: "Je hoort hamerslagen in het water. Dat kan niet. En toch.", vecht: missie("waterval") },
    },
    kruis: { k1: { x: 352, y: 456 }, k2: { x: 246, y: 214 }, k3: { x: 694, y: 176 }, k4: { x: 640, y: 440 }, weg: { x: 200, y: 478 } }, uit: { x: 268, y: 528 },
    paden: [
      ["kamp", "weg", [[106, 408], [150, 446]]], ["weg", "uit", []], ["weg", "k1", [[260, 474]]], ["k1", "mijn", [[410, 474], [460, 455]]], ["k1", "k2", [[318, 400], [324, 320], [288, 262]]],
      ["k2", "waterval", []], ["k2", "stenen", [[320, 188], [390, 168]]], ["stenen", "hal", [[472, 165], [480, 130]]], ["stenen", "k3", [[540, 172], [600, 188], [660, 180]]],
      ["k3", "bergpad", []], ["bergpad", "rots", [[756, 100]]], ["k3", "groeve", [[700, 215]]], ["groeve", "k4", [[710, 318], [664, 372]]], ["k4", "gang", []], ["gang", "mijn", [[540, 452]]],
    ],
  },
  rijn: {
    bg: "/bg/gebied-rijn.webp", breed: 960, hoog: 540,
    plaatsen: {
      kamp: { x: 200, y: 206, naam: "Het bruggenhoofd", tekst: "Palen, wachters en een brug achter je. Hier ben je veilig. Zo ver als het gaat." },
      woud: { x: 486, y: 250, naam: "De wolvenpalen", tekst: "Drie houten koppen in het donkere bos. Er hangen schilden bij. Romeinse.", vecht: 0 },
      voorde: { x: 746, y: 266, naam: "De voorde", tekst: "Witte schilden aan beide kanten van het water. En één vrouw ertussen.", vecht: 1 },
      hal: { x: 420, y: 408, naam: "De grote hal", tekst: "Wie hier een beker omstoot, krijgt een klap. Er wordt veel omgestoten.", vecht: "vrij" },
      toren: { x: 838, y: 96, naam: "De toren van Veleda", tekst: "Alles eromheen is dood of slaapt. Je hoopt op dood.", vecht: 3, label: "l" },
      heirkamp: { x: 868, y: 412, naam: "Het kamp van de overlopers", tekst: "Een Romeinse tent met een hert erop. Er klinkt een Romeins liedje. Dat hoort hier niet.", vecht: 2, label: "l" },
      meer: { x: 488, y: 112, naam: "Het heilige meer", tekst: "Blauwe bomen op een eiland. De geesten testen je: golf na golf.", vecht: OVERLEVEN },
      dorp: { x: 540, y: 432, naam: "Het gastenhuis", tekst: "Er staan acht bekers op tafel. Zeven mensen liggen eronder.", vecht: missie("drinkgelag") },
      ruine: { x: 104, y: 46, naam: "De stenen op de heuvel", tekst: "Hier begroeven ze ooit een held. Hij wilde niet alleen.", vecht: missie("wolf") },
      knekels: { x: 866, y: 184, naam: "Het knekelveld", tekst: "Botten van alles wat hier alleen kwam. Er is nog plek.", vecht: raid("nidhogg"), label: "l" },
    },
    kruis: { k1: { x: 250, y: 290 }, k2: { x: 380, y: 352 }, noord: { x: 212, y: 150 }, k3: { x: 662, y: 330 } }, uit: { x: 16, y: 312 },
    paden: [
      ["uit", "kamp", [[90, 316], [150, 312], [172, 262]]], ["kamp", "k1", [[180, 262], [215, 285]]], ["kamp", "noord", []], ["noord", "ruine", [[180, 112], [128, 84]]], ["k1", "k2", [[300, 312], [340, 344]]],
      ["k2", "woud", [[440, 334], [488, 312], [494, 278]]], ["woud", "meer", [[486, 180]]], ["k2", "hal", [[388, 380]]], ["hal", "dorp", [[470, 440]]], ["dorp", "k3", [[596, 415], [624, 365]]], ["k3", "voorde", [[690, 292]]],
      ["voorde", "toren", [[706, 222], [648, 186], [652, 142], [700, 122], [764, 100]]], ["toren", "knekels", [[832, 130], [846, 160]]], ["voorde", "heirkamp", [[830, 268], [872, 300], [882, 350]]],
    ],
  },
  colonia: {
    bg: "/bg/gebied-colonia.webp", breed: 960, hoog: 540,
    plaatsen: {
      kamp: { x: 212, y: 206, naam: "De ruiterstallen", tekst: "Duizend paarden en jouw kamer erboven. Hier ben je veilig. Het ruikt er wel." },
      villa: { x: 200, y: 92, naam: "De villa van Venenus", tekst: "Marmer, fonteinen en een bediende die nooit van het eten proeft.", vecht: 0 },
      haven: { x: 778, y: 232, naam: "De Rijnhaven", tekst: "Kisten, touwen en iemand die op jou staat te wachten.", vecht: 1 },
      paleis: { x: 455, y: 110, naam: "Het paleis", tekst: "Hier woont de stadhouder. Voor de deur staat iemand die niet knippert.", vecht: 2 },
      arena: { x: 660, y: 100, naam: "De arena", tekst: "Twintigduizend plaatsen, allemaal bezet. Ze scanderen een naam. Niet de jouwe.", vecht: 3 },
      markt: { x: 422, y: 372, naam: "De markt", tekst: "Vis, zijde en opscheppers. Voor een munt vechten ze ook.", vecht: "vrij" },
      forum: { x: 456, y: 238, naam: "Het forum", tekst: "Spelen ter ere van de keizer: golf na golf.", vecht: OVERLEVEN },
      school: { x: 620, y: 384, naam: "De gladiatorenschool", tekst: "Oud zand, nieuwe jongens. En ergens een bekende stem die ze laat lachen.", vecht: missie("veteranen") },
      schip: { x: 868, y: 384, naam: "Het verzegelde schip", tekst: "Het zegel van Calvus zit erop. De bemanning kijkt de andere kant op.", vecht: missie("zegel"), label: "l" },
    },
    kruis: { k1: { x: 318, y: 288 }, k2: { x: 322, y: 146 }, k3: { x: 556, y: 146 }, k4: { x: 556, y: 290 }, k5: { x: 782, y: 332 } }, uit: { x: 14, y: 240 },
    paden: [
      ["uit", "kamp", [[90, 250], [142, 284], [185, 262]]], ["kamp", "k1", [[240, 262], [300, 282]]], ["k1", "k2", [[316, 215]]], ["k2", "villa", [[260, 132]]], ["k2", "paleis", [[400, 146], [454, 142]]], ["paleis", "k3", [[458, 146]]],
      ["k3", "arena", [[610, 146]]], ["arena", "haven", [[690, 150], [770, 160]]], ["haven", "k5", []], ["k5", "schip", []], ["k1", "forum", [[400, 292], [454, 286]]], ["forum", "k4", [[458, 290]]], ["k4", "k3", []], ["forum", "markt", [[430, 310]]], ["k4", "school", [[560, 340]]],
    ],
  },
  vetera: {
    bg: "/bg/gebied-vetera.webp", breed: 960, hoog: 540,
    plaatsen: {
      kamp: { x: 206, y: 262, naam: "Jouw kant van het kamp", tekst: "De tenten van de Bataven. Hier ben je veilig, zolang de legaat slaapt." },
      ruine: { x: 492, y: 232, naam: "Het verwoeste kamp", tekst: "Er brandt nog steeds iets. Je weet wie het aanstak.", vecht: 0 },
      slagveld: { x: 760, y: 398, naam: "Het slagveld", tekst: "Palen, modder en zes stammen die allemaal vooraan willen staan.", vecht: 1 },
      rivier: { x: 702, y: 158, naam: "De doorgestoken dijk", tekst: "Het water staat waar het niet hoort. Er staat iemand in.", vecht: 2 },
      heuvel: { x: 500, y: 372, naam: "De heuvel met de eik", tekst: "Eén boom, één man. Hij wacht al jaren op dit gesprek.", vecht: 3 },
      tent: { x: 98, y: 296, naam: "De tent van de legaat", tekst: "Rood, met goud. Je hoort iemand tellen.", vecht: 4 },
      stammen: { x: 836, y: 226, naam: "Het kamp van de stammen", tekst: "Zes stammen, zes meningen. Ze oefenen graag op bezoek.", vecht: "vrij", label: "l" },
      stormveld: { x: 902, y: 442, naam: "De belegeringstorens", tekst: "Ze blijven komen, ladder na ladder: golf na golf.", vecht: OVERLEVEN, label: "l" },
      tempel: { x: 118, y: 92, naam: "De tempel van Magusanus", tekst: "Voor de god met de knots. Er brandt vuur, en er ligt een leeuw. Bijna zeker van steen.", vecht: missie("tempel") },
      stappen: { x: 284, y: 128, naam: "De grote voetstappen", tekst: "Twee afdrukken in het gras, zo groot als een kar. De lucht erboven gromt.", vecht: raid("magusanus") },
    },
    kruis: { k1: { x: 206, y: 366 }, k2: { x: 566, y: 296 }, k3: { x: 668, y: 238 }, west: { x: 318, y: 326 }, k4: { x: 752, y: 292 }, noord: { x: 250, y: 172 } }, uit: { x: 14, y: 446 },
    paden: [
      ["uit", "k1", [[110, 402]]], ["kamp", "k1", [[180, 322], [186, 350]]], ["tent", "k1", [[150, 322], [184, 354]]], ["k1", "west", [[262, 346]]], ["west", "k2", [[400, 326], [490, 316]]], ["k2", "ruine", [[552, 266], [520, 252]]],
      ["k2", "k3", [[620, 268]]], ["k3", "rivier", [[690, 200]]], ["k3", "k4", [[700, 270]]], ["k2", "k4", [[660, 292]]], ["k4", "stammen", [[790, 270]]], ["k4", "slagveld", [[790, 330]]], ["slagveld", "stormveld", [[840, 420]]],
      ["k1", "heuvel", [[290, 386], [370, 428], [440, 420]]], ["west", "noord", [[326, 250], [316, 196]]], ["noord", "tempel", [[180, 152], [134, 120]]], ["noord", "stappen", []],
    ],
  },
};
