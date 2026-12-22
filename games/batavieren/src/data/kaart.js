// De wereldkaart van Germania Inferior: de tien gebieden van het verhaal (VERHAAL.md), de paden ertussen
// en hoe lang die zijn. De plekken binnen een gebied staan in data/plaatsen.js.
// Coördinaten zijn pixels van de grote kaart (KAART: 1280×720, /bg/wereld.webp); het podium toont er een
// stuk van en schuift mee (schermen/kaart/).
import { route as zoekRoute, lengte } from "./paden.js";

export const KAART = { bg: "/bg/wereld.webp", breed: 1280, hoog: 720 };

export const PLEKKEN = {
  woud: { naam: "Het Woud", gebied: 1, x: 200, y: 568, tekst: "Oeroude eiken, stropers en de struikrovers van Gerulf Wolfshoofd. Aan de rivier ligt een dorpje." },
  noviomagus: { naam: "Noviomagus", gebied: 2, x: 440, y: 365, tekst: "De Romeinse stad aan de Waal. Je kampeert op de markt, vlak bij de arena waar het publiek om bloed roept." },
  castellum: { naam: "Castellum", gebied: 3, x: 722, y: 268, tekst: "Een legerkamp van het Tiende Legioen. Hier trainen de beste Romeinse soldaten.", later: true },
  venen: { naam: "De Venen", gebied: 4, x: 582, y: 155, tekst: "Mistig veen vol dwaallichten, smokkelaars en verdwenen reizigers.", later: true },
  dorp: { naam: "Het brandende dorp", gebied: 5, x: 640, y: 622, tekst: "Boven de boerderijen hangt rook. Je bent hier eerder geweest, maar wanneer?", later: true },
  kust: { naam: "De Kust", gebied: 6, x: 105, y: 272, tekst: "Duinen, wadden en Friese zeerovers die alles roven wat drijft.", later: true },
  hoogland: { naam: "Het Hoogland", gebied: 7, x: 820, y: 122, tekst: "Kale rotsen, koude mijnen en een stam die nooit voor Rome boog.", later: true },
  rijn: { naam: "Over de Rijn", gebied: 8, x: 1222, y: 100, tekst: "Aan de overkant van de rivier begint het vrije Germania. Daar houdt Rome op.", later: true },
  colonia: { naam: "Colonia", gebied: 9, x: 1060, y: 575, tekst: "De grootste stad van Germania Inferior, met marmer, handel en verraad.", later: true },
  vetera: { naam: "Vetera", gebied: 10, x: 972, y: 352, tekst: "De verwoeste legioensvesting. Hier eindigt het, voor Brinno of voor Rome.", later: true },
};

// Paden met tussenpunten (van → naar), over de wegen die op de kaart getekend zijn.
const OOST = [[485, 345], [530, 355], [560, 337], [585, 325]];      // de stad uit, over de brug
export const PADEN = [
  ["woud", "noviomagus", [[230, 587], [247, 600], [260, 625], [285, 642], [325, 642], [365, 635], [400, 628], [440, 632], [478, 638], [492, 615], [510, 600], [545, 582], [563, 565], [550, 540], [530, 530], [480, 520], [445, 512], [410, 505], [375, 490], [360, 470], [330, 452], [285, 435], [275, 415], [285, 385], [300, 363], [320, 361], [360, 361]]],
  ["noviomagus", "castellum", [...OOST, [600, 315], [640, 314], [680, 310], [725, 297]]],
  ["noviomagus", "venen", [...OOST, [572, 285], [562, 258], [548, 238], [550, 215], [547, 195], [545, 172]]],
  ["noviomagus", "dorp", [[485, 375], [530, 382], [575, 395], [610, 412], [640, 424], [685, 425], [735, 435], [745, 460], [760, 480], [805, 490], [880, 505], [895, 545], [860, 575], [825, 600], [805, 637], [770, 625], [710, 592], [675, 582]]],
  ["noviomagus", "kust", [[360, 361], [320, 361], [300, 363], [265, 355], [235, 335], [195, 306], [150, 298]]],
  ["castellum", "hoogland", [[735, 310], [755, 325], [820, 330], [837, 310], [830, 285], [830, 260], [800, 235], [800, 205], [796, 180], [835, 162]]],
  ["castellum", "vetera", [[735, 310], [755, 325], [820, 330], [870, 350], [895, 380], [925, 395], [960, 385]]],
  ["hoogland", "rijn", [[835, 162], [880, 180], [920, 195], [950, 212], [1010, 200], [1045, 170], [1100, 172], [1125, 140], [1140, 118], [1185, 112]]],
  ["vetera", "colonia", [[960, 385], [985, 405], [965, 440], [945, 457], [905, 490], [900, 540], [925, 558], [965, 565]]],
];

export const paden = () => PADEN.map(([a, b, tussen]) => ({ a, b, punten: [[PLEKKEN[a].x, PLEKKEN[a].y], ...tussen, [PLEKKEN[b].x, PLEKKEN[b].y]] }));
export const route = (van, naar) => zoekRoute(paden(), van, naar);
export const afstand = (van, naar) => lengte(route(van, naar));
