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
  applaus: "Dan klinkt er applaus vanachter een eik.",
  ronselaar: "Een Romeinse ronselaar. Hij heeft alles gezien.",
  bod1: "\"Met je blote vuisten! Zulke vechters zoekt de arena van Noviomagus.\"",
  bod2: "\"Kom mee. Daar valt geld te verdienen. En er kijkt een heel publiek mee.\"",
  // verloren
  zwart: "Alles wordt zwart…",
  opnieuw: "Je wordt opnieuw wakker in het bos. Je hoofd bonkt nog harder.",
};

// De kale man draagt de kleren van de speler (zonder wapen en schild).
export function bosman(save, uitrustingLook) {
  const { boven, onder, schoenen } = save.aan;
  return {
    naam: "Kale Hrodulf", titel: "Draagt jouw kleren",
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
