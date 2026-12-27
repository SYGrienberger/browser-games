// Wat er op elke plaat in de lucht hangt en waar je op staat. Elke plaat in KIM (data/rondom.js) heeft een regel in LUCHT:
//   [bodem, [soort, hoeveel], …]   soort uit WEER (data/draaiboek/weer.js) of ZWEEFT; hoeveel: 1 = zoveel als daar staat
// kern/ruimte/lucht.js tekent het in een gevecht. Het hangt er rustig: het mag nooit in de weg zitten.
//
// Een bodem (schermen/gevecht/sporen.js):
//   stof    wat er opstuift als iemand rent of valt (lijst kleuren), of null
//   spoor   [kleur, dekking] van een voetstap, of null (hout en steen houden geen sporen vast)
//   nat     het spat in plaats van dat het stuift
export const BODEM = {
  zand: { stof: ["#f3dca0", "#e0bf78", "#c9a05a"], spoor: ["#6a3c14", 0.6] },
  aarde: { stof: ["#c9a77a", "#a8875a", "#8a6b45"], spoor: ["#1e100a", 0.5] },
  gras: { stof: ["#8a9a4a", "#a8875a", "#6a7a3a"], spoor: ["#1a1a0a", 0.42] },
  blad: { stof: ["#a85a2a", "#c8782a", "#7a4426"], spoor: ["#1a0a06", 0.45] },
  as: { stof: ["#8a8492", "#6a6472", "#4a444e"], spoor: ["#0c0808", 0.45] },
  sneeuw: { stof: ["#ffffff", "#d8ecff", "#b8d0ea"], spoor: ["#1c2a4a", 0.5] },
  modder: { stof: ["#7d5836", "#5a3d26", "#3e2a1a"], spoor: ["#120a06", 0.5], nat: true },
  water: { stof: ["#bfe8ff", "#7fd0e8", "#ffffff"], spoor: null, nat: true },
  steen: { stof: ["#b8b0a4", "#8f877c"], spoor: null },
  hout: { stof: ["#b8946a", "#8a6b45"], spoor: null },
};
// Wat niet valt maar zweeft: [aantal, maat, kleuren]
export const ZWEEFT = {
  stralen: [5, 0, ["#fff0b0"]],                            // banen zonlicht (god rays); alleen met filmeffecten
  vuurvlieg: [22, 4, ["#d8ff6a", "#fff3a0"]], dwaallicht: [12, 5, ["#8affe0", "#d8fff4"]], mist: [9, 0, ["#c8d4d8"]], stofjes: [46, 2, ["#fff0c0", "#ffe08a"]],
};

const zon = ["stralen", 1], blad = ["blad", 0.3], herfst = ["herfst", 0.45], stof = ["stofjes", 1], mist = ["mist", 1], vlieg = ["vuurvlieg", 1], dwaal = ["dwaallicht", 1], vonk = ["vonken", 0.35], as = ["as", 0.3], sneeuw = ["sneeuw", 0.6], regen = ["regen", 0.3];
export const LUCHT = {
  // het woud, de stad en je eerste kampen
  arena1: ["zand", stof], arena2: ["zand", stof], bos1: ["gras", zon, blad, stof], bos2: ["gras", zon, blad, stof], bosrand: ["gras", blad, mist], stroper: ["gras", zon, blad, stof], deserteur: ["aarde", herfst, vlieg], rovershol: ["gras", mist, vlieg],
  stad1: ["steen", stof], dorpje: ["aarde", vlieg], kamp1: ["aarde", vlieg], kamp2: ["aarde", vlieg], kamp3: ["aarde", vlieg],
  "castellum-hoofdkwartier": ["steen", stof], "castellum-hulptroepen": ["modder", vonk], "castellum-kamp": ["aarde", vonk], "castellum-nacht": ["aarde", mist], "castellum-oefenveld": ["zand", stof], "castellum-wachttoren": ["as", as, mist], "castellum-wal": ["gras", mist],
  "dorp-hek": ["aarde", vonk], "dorp-kamp": ["aarde", as], "dorp-plein": ["as", ["vonken", 0.8], as], "dorp-schuur": ["aarde", as], "dorp-smidse": ["aarde", stof],
  // de Venen en de kust
  "venen-berken": ["gras", herfst, mist], "venen-boerderij": ["modder", mist], "venen-poel": ["modder", mist, vlieg], "venen-dwaallicht": ["modder", mist, dwaal], "venen-heks": ["gras", mist, vlieg], "venen-kamp": ["aarde", mist, vlieg],
  "kust-duinen": ["zand", ["stuifzand", 0.6]], "kust-haven": ["hout", stof], "kust-kamp": ["zand", ["stuifzand", 0.6]], "kust-schip": ["hout", vonk], "kust-wad": ["zand", mist], "kust-wrak": ["zand", regen],
  // de Rijn en het hoogland
  "hoogland-duel": ["steen", sneeuw], "hoogland-groeve": ["aarde", stof], "hoogland-kamp": ["sneeuw", sneeuw], "hoogland-mijn": ["aarde", stof, vonk], "hoogland-stenen": ["sneeuw", ["sneeuw", 0.3], dwaal],
  "rijn-hal": ["hout", vonk], "rijn-kamp": ["blad", herfst, vonk], "rijn-overloper": ["aarde", zon, blad, stof], "rijn-toren": ["as", as, ["vonken", 0.6]], "rijn-voorde": ["aarde", blad, mist], "rijn-woud": ["blad", ["vonken", 0.6], herfst],
  // Colonia, Vetera en de afloop
  "colonia-arena": ["zand", stof, ["blaadjes", 0.3]], "colonia-haven": ["steen", mist], "colonia-kamp": ["steen", stof], "colonia-paleis": ["steen", stof], "colonia-villa": ["steen", stof],
  "vetera-heuvel": ["gras", herfst], "vetera-kamp": ["aarde", vonk], "vetera-rivier": ["gras", regen, mist], "vetera-ruine": ["steen", as], "vetera-slagveld": ["modder", as, vonk], "vetera-tempel": ["steen", stof, vonk], "vetera-tent": ["aarde", vonk], "vetera-triomf": ["steen", ["blaadjes", 0.3]],
  "einde-dorp": ["gras", vlieg], "einde-rome": ["steen", ["blaadjes", 0.3]],
};
// Hoe nat de grond is (deel met plassen, 0..1). In een plas spiegelen de plaat en de vechters (kern/ruimte/plas.js).
const NAT = {
  "castellum-hulptroepen": 0.44, "castellum-nacht": 0.38, "colonia-haven": 0.44, "rijn-voorde": 0.46, "vetera-rivier": 0.48, "vetera-slagveld": 0.44,
  "kust-wad": 0.52, "kust-wrak": 0.46, "venen-boerderij": 0.5, "venen-dwaallicht": 0.6, "venen-heks": 0.46, "venen-poel": 0.8,
};
export const natBij = (naam) => NAT[naam] ?? 0;
export const bodemBij = (naam) => BODEM[LUCHT[naam]?.[0]] ?? BODEM.aarde;
