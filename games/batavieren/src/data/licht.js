// Het licht van elke plaat op de figuren (kern/ruimte/zon.js). Elke plaat in KIM (data/rondom.js) heeft een regel in PLAAT:
//   sfeer    een van de sferen hieronder
//   zon      [graden naar rechts, graden hoog]. 0 is recht vooruit de plaat in, 90 rechts, 130 rechts achter de camera. Zet
//            hem hoger dan op de plaat, anders wordt de schaduw eindeloos lang
//   lampen   hoogstens vier: [x, y (deel van de plaat), kleur, sterkte]. Vuur, fakkels, lantaarns en in de nacht de maan.
//            Hoger dan 0.12 op de plaat hangt hij in de lucht: dan geen gloed op de grond
// Een sfeer:
//   warm, koel   de tint van licht en schaduw; kleur: hoe fel de kleuren zijn (1 = gewoon)
//   rand     het randlicht van de zon: rood, groen, blauw, sterkte;  slag: de slagschaduw: rood, groen, blauw, dichtheid
//   donker   de zon doet niet mee: schaduw en randlicht komen van de lampen
const GEEN = [0, 0, 0, 0];
export const SFEER = {
  dag: { warm: [1.08, 1.03, 0.92], koel: [0.72, 0.78, 1.12], kleur: 0.92, rand: [1, 0.96, 0.82, 0.7], slag: [0.22, 0.12, 0.1, 0.5] },
  bos: { warm: [1.02, 0.97, 0.78], koel: [0.58, 0.7, 0.88], kleur: 0.86, rand: [1, 0.94, 0.62, 0.9], slag: [0.05, 0.07, 0.05, 0.5] },
  winter: { warm: [1, 0.96, 0.94], koel: [0.6, 0.7, 1.14], kleur: 0.84, rand: [1, 0.86, 0.66, 0.8], slag: [0.08, 0.08, 0.2, 0.45] },
  ochtend: { warm: [0.96, 0.82, 0.66], koel: [0.62, 0.68, 1.1], kleur: 0.74, rand: [1, 0.88, 0.56, 1], slag: [0.06, 0.04, 0.11, 0.55] },
  goud: { warm: [1.08, 0.94, 0.74], koel: [0.7, 0.62, 0.94], kleur: 0.9, rand: [1, 0.84, 0.46, 1], slag: [0.18, 0.08, 0.08, 0.5] },
  avond: { warm: [1, 0.8, 0.66], koel: [0.62, 0.56, 1.05], kleur: 0.8, rand: [1, 0.62, 0.34, 1], slag: [0.09, 0.03, 0.1, 0.55] },
  grijs: { warm: [0.88, 0.88, 0.9], koel: [0.62, 0.68, 0.94], kleur: 0.72, rand: [0.86, 0.9, 1, 0.5], slag: [0.05, 0.05, 0.09, 0.42] },
  moeras: { warm: [0.76, 0.8, 0.58], koel: [0.46, 0.56, 0.6], kleur: 0.66, rand: [0.8, 0.92, 0.5, 0.6], slag: [0.03, 0.05, 0.02, 0.5] },
  schemer: { warm: [0.7, 0.56, 0.58], koel: [0.44, 0.4, 0.74], kleur: 0.76, rand: GEEN, slag: [0.06, 0.02, 0.06, 0.7], donker: true },
  nacht: { warm: [0.56, 0.6, 0.78], koel: [0.34, 0.4, 0.76], kleur: 0.68, rand: GEEN, slag: [0.02, 0.02, 0.08, 0.8], donker: true },
  kampvuur: { warm: [0.62, 0.5, 0.52], koel: [0.4, 0.38, 0.66], kleur: 0.74, rand: GEEN, slag: [0.07, 0.01, 0.03, 0.8], donker: true },
  diep: { warm: [0.42, 0.46, 0.66], koel: [0.28, 0.33, 0.62], kleur: 0.58, rand: GEEN, slag: [0.01, 0.01, 0.05, 0.8], donker: true },
  veen: { warm: [0.5, 0.64, 0.66], koel: [0.36, 0.5, 0.66], kleur: 0.62, rand: GEEN, slag: [0.01, 0.04, 0.05, 0.8], donker: true },
  binnen: { warm: [0.7, 0.58, 0.48], koel: [0.46, 0.4, 0.56], kleur: 0.78, rand: GEEN, slag: [0.06, 0.02, 0.02, 0.75], donker: true },
  brand: { warm: [0.7, 0.44, 0.38], koel: [0.46, 0.24, 0.3], kleur: 0.74, rand: GEEN, slag: [0.07, 0.01, 0.01, 0.8], donker: true },
};

const VUUR = "#ff7a30", FAKKEL = "#ffa040", LAMP = "#ffb450", MAAN = "#a8c8ff", GROEN = "#5aff6a", VEEN = "#4affd0";
const plaat = (sfeer, zon, lampen = []) => ({ sfeer, zon, lampen });
export const PLAAT = {
  // het woud, de stad en je eerste kampen
  arena1: plaat("dag", [130, 58]), arena2: plaat("dag", [130, 58]),
  bos1: plaat("bos", [-50, 52], [[0.87, 0.6, VUUR, 0.7]]), bos2: plaat("bos", [40, 54], [[0.815, 0.55, VUUR, 0.7]]),
  bosrand: plaat("ochtend", [58, 50]), stroper: plaat("bos", [55, 56]),
  deserteur: plaat("schemer", [40, 50], [[0.37, 0.53, VUUR, 2.4], [0.88, 0.29, "#ff8a70", 0.7]]),
  rovershol: plaat("veen", [0, 55], [[0.95, 0.31, FAKKEL, 2.2], [0.54, 0.51, FAKKEL, 1.4], [0.34, 0.1, "#6ab0a8", 0.6]]),
  stad1: plaat("goud", [20, 50], [[0.12, 0.51, VUUR, 1.1]]), dorpje: plaat("avond", [-16, 46], [[0.05, 0.5, FAKKEL, 0.9], [0.41, 0.56, VUUR, 1.2], [0.97, 0.44, LAMP, 0.8]]),
  kamp1: plaat("schemer", [20, 50], [[0.25, 0.49, VUUR, 1.3], [0.54, 0.55, VUUR, 1.9], [0.95, 0.44, LAMP, 1.2]]),
  kamp2: plaat("schemer", [20, 50], [[0.32, 0.46, VUUR, 1.3], [0.54, 0.55, VUUR, 1.8], [0.86, 0.44, LAMP, 1.2]]),
  kamp3: plaat("schemer", [16, 50], [[0.25, 0.47, VUUR, 1.3], [0.54, 0.56, VUUR, 1.9], [0.87, 0.44, LAMP, 1.2]]),
  "castellum-hoofdkwartier": plaat("dag", [-60, 56], [[0.38, 0.46, FAKKEL, 0.7], [0.62, 0.46, FAKKEL, 0.7]]),
  "castellum-hulptroepen": plaat("avond", [-14, 46], [[0.05, 0.56, VUUR, 1.6]]),
  "castellum-kamp": plaat("avond", [30, 46], [[0.07, 0.4, VUUR, 1.2], [0.61, 0.44, FAKKEL, 0.6]]),
  "castellum-nacht": plaat("diep", [22, 50], [[0.065, 0.57, VUUR, 1.7], [0.135, 0.48, LAMP, 1.1], [0.715, 0.4, FAKKEL, 0.6], [0.745, 0.06, "#8aa8ff", 0.6]]),
  "castellum-oefenveld": plaat("dag", [125, 58]), "castellum-wachttoren": plaat("ochtend", [56, 52]), "castellum-wal": plaat("ochtend", [48, 52]),
  "dorp-hek": plaat("nacht", [22, 50], [[0.13, 0.2, "#ff6a20", 2.1], [0.35, 0.22, LAMP, 1], [0.705, 0.08, MAAN, 1.3]]),
  "dorp-kamp": plaat("schemer", [20, 50], [[0.12, 0.39, VUUR, 1.3], [0.69, 0.51, VUUR, 1.9]]),
  "dorp-plein": plaat("brand", [0, 50], [[0.14, 0.3, "#ff5a1c", 2.3], [0.5, 0.42, "#ff5a1c", 1.2], [0.93, 0.32, "#ff5a1c", 2.3]]),
  "dorp-schuur": plaat("avond", [36, 48]), "dorp-smidse": plaat("ochtend", [-58, 48]),
  // de Venen en de kust
  "venen-berken": plaat("ochtend", [48, 50]), "venen-boerderij": plaat("grijs", [24, 58]), "venen-poel": plaat("moeras", [4, 60]),
  "venen-dwaallicht": plaat("veen", [10, 55], [[0.15, 0.27, VEEN, 0.6], [0.235, 0.37, VEEN, 0.5], [0.605, 0.33, VEEN, 0.3], [0.865, 0.28, VEEN, 0.6]]),
  "venen-heks": plaat("veen", [-22, 55], [[0.075, 0.34, "#4ab8ff", 1.2], [0.125, 0.23, "#7aff4a", 0.6], [0.58, 0.25, "#ffc04a", 1.1], [0.75, 0.36, "#a8ff4a", 0.8]]),
  "venen-kamp": plaat("schemer", [10, 50], [[0.07, 0.5, VUUR, 1.1], [0.68, 0.57, VUUR, 1.7]]),
  "kust-duinen": plaat("dag", [128, 60]), "kust-haven": plaat("goud", [-44, 50]), "kust-kamp": plaat("goud", [54, 48], [[0.07, 0.46, VUUR, 1], [0.645, 0.57, VUUR, 0.7]]),
  "kust-schip": plaat("avond", [18, 46], [[0.98, 0.46, LAMP, 1.3]]), "kust-wrak": plaat("grijs", [12, 60]),
  "kust-wad": plaat("nacht", [6, 50], [[0.54, 0.11, "#dce6ff", 1.6], [0.89, 0.28, "#40b8ff", 1.2], [0.96, 0.24, "#40b8ff", 1]]),
  // de Rijn en het hoogland
  "hoogland-duel": plaat("winter", [-22, 48], [[0.54, 0.47, VUUR, 1.3], [0.84, 0.5, VUUR, 1.3]]),
  "hoogland-groeve": plaat("grijs", [20, 60], [[0.98, 0.47, FAKKEL, 1.2], [0.48, 0.4, FAKKEL, 0.8], [0.73, 0.42, FAKKEL, 0.6]]),
  "hoogland-kamp": plaat("winter", [62, 52], [[0.15, 0.47, VUUR, 1.2], [0.64, 0.51, VUUR, 1.3]]),
  "hoogland-mijn": plaat("binnen", [0, 60], [[0.075, 0.15, "#ffa03a", 1.8], [0.485, 0.2, "#ffa03a", 1.4], [0.935, 0.24, "#ffa03a", 1.8]]),
  "hoogland-stenen": plaat("nacht", [0, 55], [[0.39, 0.42, VEEN, 1.1], [0.55, 0.42, VEEN, 1.1], [0.91, 0.54, LAMP, 1.3]]),
  "rijn-hal": plaat("binnen", [0, 60], [[0.16, 0.21, FAKKEL, 1.5], [0.37, 0.19, FAKKEL, 0.9], [0.52, 0.4, VUUR, 1.8], [0.75, 0.21, FAKKEL, 1.5]]),
  "rijn-kamp": plaat("kampvuur", [10, 55], [[0.1, 0.44, VUUR, 1.9], [0.69, 0.57, VUUR, 2.1], [0.4, 0.38, FAKKEL, 0.5]]),
  "rijn-overloper": plaat("bos", [50, 56]), "rijn-voorde": plaat("avond", [-20, 48]),
  "rijn-toren": plaat("nacht", [0, 55], [[0.12, 0.17, GROEN, 0.7], [0.94, 0.28, GROEN, 0.7], [0.26, 0.66, "#ff5a1c", 1.8], [0.45, 0.54, FAKKEL, 1]]),
  "rijn-woud": plaat("kampvuur", [14, 55], [[0.5, 0.5, VUUR, 3.8], [0.62, 0.08, MAAN, 0.5]]),
  // Colonia, Vetera en de afloop
  "colonia-arena": plaat("dag", [130, 58]), "colonia-kamp": plaat("goud", [20, 50], [[0.03, 0.42, VUUR, 1.3], [0.62, 0.46, FAKKEL, 0.9]]), "colonia-paleis": plaat("dag", [128, 60]),
  "colonia-haven": plaat("nacht", [22, 55], [[0.05, 0.36, FAKKEL, 2.4], [0.25, 0.33, FAKKEL, 1], [0.5, 0.42, FAKKEL, 0.7], [0.76, 0.08, MAAN, 1.4]]),
  "colonia-villa": plaat("binnen", [0, 60], [[0.01, 0.39, LAMP, 1], [0.23, 0.38, LAMP, 1.5], [0.62, 0.38, LAMP, 1.5], [0.84, 0.07, MAAN, 1]]),
  "vetera-heuvel": plaat("avond", [44, 46]), "vetera-rivier": plaat("grijs", [18, 58]), "vetera-ruine": plaat("grijs", [20, 56]), "vetera-triomf": plaat("dag", [128, 58]),
  "vetera-kamp": plaat("schemer", [20, 50], [[0.06, 0.49, VUUR, 1], [0.15, 0.47, VUUR, 1], [0.69, 0.53, VUUR, 2.1], [0.91, 0.32, FAKKEL, 0.8]]),
  "vetera-slagveld": plaat("grijs", [40, 54], [[0.72, 0.27, VUUR, 1.5]]),
  "vetera-tempel": plaat("binnen", [0, 60], [[0.16, 0.49, "#ffd04a", 2], [0.83, 0.49, "#ffd04a", 2]]),
  "vetera-tent": plaat("nacht", [0, 55], [[0.15, 0.42, FAKKEL, 1.2], [0.41, 0.33, LAMP, 1.1], [0.58, 0.33, LAMP, 1.1], [0.88, 0.47, VUUR, 1.6]]),
  "einde-dorp": plaat("schemer", [28, 50], [[0.06, 0.53, VUUR, 1.3], [0.29, 0.54, FAKKEL, 0.7], [0.73, 0.53, FAKKEL, 0.6], [0.89, 0.51, VUUR, 2]]), "einde-rome": plaat("dag", [130, 58]),
};

// → { zon, lampen, donker, warm, koel, kleur, rand, slag } of null
export const lichtBij = (naam) => (PLAAT[naam] ? { ...SFEER[PLAAT[naam].sfeer], ...PLAAT[naam] } : null);
