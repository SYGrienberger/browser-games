// Het decor rondom een gevecht (kern/ruimte/decor.js): vier platen in een kring, waar de camera omheen draait.
//   KIM     waar op de plaat de grond begint (deel van de hoogte, van boven): daar raakt de wand de vloer
//   RONDOM  wat er rechts, achter en links van een plaat te zien is; "~" is de plaat zelf in spiegelbeeld (die sluit
//           naadloos aan), "=" de plaat zelf. Kies platen met hetzelfde licht. Staat hij er niet bij: ~ = ~.
// Het licht van elke plaat op de figuren: data/licht.js.
export const KIM = {
  arena1: 0.635, arena2: 0.64, bos1: 0.665, bos2: 0.665, bosrand: 0.65, stroper: 0.625, deserteur: 0.675, rovershol: 0.655, stad1: 0.735, dorpje: 0.625,
  "castellum-hoofdkwartier": 0.625, "castellum-hulptroepen": 0.625, "castellum-kamp": 0.6, "castellum-nacht": 0.61, "castellum-oefenveld": 0.645, "castellum-wachttoren": 0.655, "castellum-wal": 0.6,
  "colonia-arena": 0.645, "colonia-haven": 0.685, "colonia-kamp": 0.64, "colonia-paleis": 0.64, "colonia-villa": 0.655,
  "dorp-hek": 0.61, "dorp-kamp": 0.575, "dorp-plein": 0.6, "dorp-schuur": 0.61, "dorp-smidse": 0.6, "einde-dorp": 0.69, "einde-rome": 0.835,
  "hoogland-duel": 0.68, "hoogland-groeve": 0.61, "hoogland-kamp": 0.62, "hoogland-mijn": 0.61, "hoogland-stenen": 0.61, kamp1: 0.69, kamp2: 0.69, kamp3: 0.69,
  "kust-duinen": 0.61, "kust-haven": 0.67, "kust-kamp": 0.66, "kust-schip": 0.61, "kust-wad": 0.575, "kust-wrak": 0.62,
  "rijn-hal": 0.635, "rijn-kamp": 0.67, "rijn-overloper": 0.655, "rijn-toren": 0.7, "rijn-voorde": 0.67, "rijn-woud": 0.665,
  "venen-berken": 0.62, "venen-boerderij": 0.59, "venen-dwaallicht": 0.635, "venen-heks": 0.7, "venen-kamp": 0.62, "venen-poel": 0.68,
  "vetera-heuvel": 0.66, "vetera-kamp": 0.65, "vetera-rivier": 0.65, "vetera-ruine": 0.68, "vetera-slagveld": 0.62, "vetera-tempel": 0.68, "vetera-tent": 0.6, "vetera-triomf": 0.67,
};
// Zo laag op de plaat ligt er nog grond (daaronder struiken of een afgrond): van daar komt de vloer. Anders 0.88.
export const VLOER = { "hoogland-duel": 0.82, "venen-berken": 0.84, bosrand: 0.86, "castellum-wachttoren": 0.86 };

const RONDOM = {
  arena1: ["arena2", "~", "arena2"], arena2: ["arena1", "~", "arena1"], stad1: ["~", "colonia-kamp", "~"],
  bosrand: ["~", "bos1", "~"], bos1: ["bos2", "~", "bos2"], bos2: ["bos1", "~", "bos1"], stroper: ["~", "rijn-overloper", "~"], deserteur: ["~", "kamp3", "~"], rovershol: ["~", "venen-dwaallicht", "~"], dorpje: ["~", "kamp3", "~"],
  "castellum-hulptroepen": ["~", "castellum-kamp", "~"], "castellum-wachttoren": ["castellum-wal", "~", "castellum-wal"], "castellum-wal": ["~", "castellum-wachttoren", "~"], "castellum-nacht": ["~", "dorp-hek", "~"], "castellum-oefenveld": ["~", "castellum-hoofdkwartier", "~"],
  "colonia-haven": ["~", "castellum-nacht", "~"], "colonia-paleis": ["~", "vetera-triomf", "~"],
  "dorp-hek": ["~", "castellum-nacht", "~"], "dorp-plein": ["dorp-kamp", "~", "dorp-kamp"], "dorp-schuur": ["~", "dorp-smidse", "~"], "dorp-smidse": ["~", "dorp-schuur", "~"],
  "hoogland-duel": ["~", "hoogland-kamp", "~"], "hoogland-stenen": ["~", "rijn-voorde", "~"], "kust-haven": ["~", "kust-kamp", "~"], "kust-duinen": ["~", "kust-kamp", "~"],
  "rijn-woud": ["~", "rijn-kamp", "~"], "rijn-overloper": ["~", "stroper", "~"], "rijn-voorde": ["~", "vetera-heuvel", "~"],
  "venen-dwaallicht": ["venen-heks", "~", "venen-heks"], "venen-heks": ["~", "venen-dwaallicht", "~"], "venen-poel": ["~", "venen-dwaallicht", "~"], "venen-berken": ["~", "bosrand", "~"], "venen-boerderij": ["~", "venen-berken", "~"],
  "vetera-slagveld": ["vetera-ruine", "~", "vetera-ruine"], "vetera-ruine": ["~", "vetera-slagveld", "~"], "vetera-tent": ["~", "vetera-kamp", "~"], "vetera-triomf": ["~", "colonia-paleis", "~"],
};

export const plaatNaam = (url) => /([\w-]+)\.webp/.exec(url)?.[1] ?? "";
// De vier wanden bij een plaat, vanaf voren met de klok mee: { naam, url, kim, spiegel }.
export function rondom(url) {
  const ik = plaatNaam(url), map = url.slice(0, url.lastIndexOf("/") + 1);
  return ["=", ...(RONDOM[ik] ?? ["~", "=", "~"])].map((w) => {
    const naam = w === "=" || w === "~" ? ik : w;
    return { naam, url: naam === ik ? url : `${map}${naam}.webp`, kim: KIM[naam] ?? 0.63, spiegel: w === "~" };
  });
}
