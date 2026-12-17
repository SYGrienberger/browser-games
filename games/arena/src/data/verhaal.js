// Het verhaal van een nieuwe strijder: wakker worden in het bos zonder kleren, je spiegelbeeld
// zien (de karaktermaker) en dan met blote vuisten je kleren terugvechten van een kale man.
// Alle teksten van de verteller staan hier bij elkaar, zodat ze later in één keer ingesproken
// kunnen worden. Regels tussen aanhalingstekens zijn van de ronselaar (een tweede stem).

export const PROLOOG = {
  donker: [
    "Germania Inferior. Het jaar 70.",
    "De opstand van de Bataven is voorbij. Rome heeft gewonnen.",
  ],
  wakker: [
    "Je wordt wakker in het bos.",
    "Je hoofd bonkt. Je mond smaakt naar Romeinse wijn.",
    "En je kleding…",
    "…ontbreekt.",
  ],
  spiegel: "Je buigt je over een plas water. Wie kijkt er terug?",
};

export const BOS = {
  opstaan: "Je krabbelt overeind. Rillend, en zo naakt als een pasgeboren kalf.",
  kaleman: "Tussen de bomen stapt een kale man tevoorschijn.",
  tuniek: "Hij draagt een tuniek. Jouw tuniek.",
  sandalen: "En jouw sandalen.",
  roep: "\"Wat moet je, naakte man?\"",
  vechten: "Teruggeven is er niet bij. Dan maar met je blote vuisten.",
  struiken: ["Ergens in de struiken ritselt iets…", "Hoorde je daar iemand fluiten?", "Er kijkt iemand mee…", "Een tak kraakt. Je bent niet alleen."],
  // gewonnen
  vlucht: "De kale man krabbelt overeind en trekt in paniek jouw kleren uit.",
  weg: "Dan rent hij het bos in. Kaler dan ooit.",
  kleren: "Je kleren zijn terug. Ze ruiken een beetje naar kale man.",
  kamp: "Een eind verderop, aan de rivier, ligt het kamp van je stam. Daar kun je op adem komen.",
  dreiging: "Maar wie heeft je eigenlijk beroofd? In het woud fluisteren ze één naam: Wolfshoofd.",
  // verloren
  zwart: "Alles wordt zwart…",
  opnieuw: "Je wordt opnieuw wakker in het bos. Je hoofd bonkt nog harder.",
};

// Gebied 1, het woud. De eerste (de kale man) is het gevecht uit de proloog; de laatste is de baas.
export const WOUD = [
  null,
  {
    naam: "Ansgar de Stroper", titel: "Jaagt op alles wat beweegt",
    intro: ["Op een open plek staat een stroper bij een strik. Er zit een haas in. Jouw haas, vindt hij.", "\"Wegwezen, Batavier. Dit is mijn stuk bos.\""],
    ch: { huid: 1, lengte: 0, buik: 0, schouders: 1 }, haar: { id: "lang", kleur: "#6a4a2a" }, baard: { id: "kort" },
    uitrusting: { boven: { id: "mouwloos", kleur: "#6a5a3a", trim: "#3a2a1a" }, onder: { id: "broek", kleur: "#4a3a2a" }, schoenen: { id: "windsels" }, mantel: { id: "vel" }, wapen: { id: "knots" } },
    stats: { hp: 52, sta: 55, kracht: 4, beh: 4, pantser: 0, charisma: 2, blok: 0.75 }, beloning: 20,
  },
  {
    naam: "Lucius de Deserteur", titel: "Weggelopen uit het Romeinse leger",
    intro: ["Langs het pad zit een Romein te eten bij een vuurtje. Zijn tuniek is gescheurd, zijn schild gedeukt.", "\"Jij hebt me niet gezien, begrepen? Niemand heeft mij gezien.\""],
    ch: { huid: 3, lengte: 1, buik: 1, schouders: 1 }, haar: { id: "kort", kleur: "#2e2624" }, baard: { id: "stoppel" },
    uitrusting: { boven: { id: "tuniek", kleur: "#8a3a3a", trim: "#9a8a6a" }, onder: { id: "lendendoek", kleur: "#c9b48e" }, schoenen: { id: "sandalen" }, helm: { id: "kap" }, wapen: { id: "gladius" }, schild: { id: "scutum", kleur: "#7a3a3a", kleur2: "#9a8a6a" } },
    stats: { hp: 56, sta: 55, kracht: 4, beh: 6, pantser: 0, charisma: 2, blok: 0.3 }, beloning: 25,
  },
  {
    naam: "Gerulf Wolfshoofd", titel: "Hoofdman van de struikrovers", baas: true,
    intro: ["Diep in het woud, tussen de oudste eiken, ligt het hol van de struikrovers.", "Daar zit hij. Gerulf Wolfshoofd. Hij liet je beroven en voor dood achter.", "\"Jij weer? Hrodulf zei dat je dood was. Dan maak ik het zelf wel af.\""],
    ch: { huid: 2, lengte: 2, buik: 1, schouders: 2 }, haar: { id: "vlechten", kleur: "#c9a040" }, baard: { id: "vlecht" },
    uitrusting: { boven: { id: "bloot" }, onder: { id: "broek", kleur: "#3a3a3a" }, schoenen: { id: "laarzen" }, pantser: { id: "leer" }, helm: { id: "wolf" }, mantel: { id: "vel" }, sieraad: { id: "torques" }, wapen: { id: "bijl" }, schild: { id: "rond", patroon: "ring", kleur: "#3a3a3a", kleur2: "#8a1e24" } },
    stats: { hp: 66, sta: 60, kracht: 4, beh: 4, pantser: 1, charisma: 4, blok: 0.45 }, beloning: 60,
  },
];

// De baas is verslagen: de toeschouwer in de struiken blijkt een Romeinse ronselaar.
export const BAAS = {
  dood: "Gerulf Wolfshoofd zakt in elkaar. Hij staat niet meer op.",
  stil: "Het woud is stil. De struikrovers zijn gevlucht.",
  applaus: "Dan klinkt er applaus vanachter een eik.",
  ronselaar: "Een Romeinse ronselaar. Hij volgt je al dagen. Hij was het die ritselde in de struiken.",
  bod1: "\"Wolfshoofd! Verslagen door één Batavier! Zulke vechters zoekt de arena van Noviomagus.\"",
  bod2: "\"Kom mee naar de stad. Daar valt geld te verdienen. En er kijkt een heel publiek mee.\"",
};

// De kale man draagt de kleren van de speler (zonder wapen en schild).
export function bosman(save, uitrustingLook) {
  const { boven, onder, schoenen } = save.aan;
  return {
    naam: "Kale Hrodulf", titel: "Draagt jouw kleren", beloning: 15,
    ch: { huid: 5, lengte: 2, buik: 2, schouders: 2 }, haar: { id: "kaal", kleur: "#4a3226" }, baard: { id: "lang" },
    uitrusting: { ...uitrustingLook({ boven, onder, schoenen }, save.verf), wapen: { id: "geen" } },
    stats: { hp: 44, sta: 55, kracht: 4, beh: 4, pantser: 0, charisma: 2, blok: 0.75 },
  };
}

export const RONSELAAR = {
  ch: { huid: 3, lengte: 1, buik: 1, schouders: 1 }, haar: { id: "kort", kleur: "#9a948c" }, baard: { id: "stoppel" },
  boven: { id: "tuniek", kleur: "#b8323a", trim: "#e8b830" }, onder: { id: "lendendoek", kleur: "#e4dcc6" },
  schoenen: { id: "sandalen" }, mantel: { id: "mantel", kleur: "#8a1e24" }, sieraad: { id: "armbanden" },
};

// Tegenstander n in het woud (0 = de kale man uit de proloog).
export const woudTegen = (n, save, uitrustingLook) => (n === 0 ? bosman(save, uitrustingLook) : WOUD[n]);
