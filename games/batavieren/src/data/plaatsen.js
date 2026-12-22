// De plekken binnen een gebied: het kamp, de uitdagers van het verhaal, en waar je vrij spel, overleven
// en missies vindt. Je reist ertussen op de kaart van het gebied (schermen/gebied.js); wie waar wacht, zie
// je pas als je er bent (schermen/ontmoeting.js). Ook voor de server: hier dus niets met beeld.
//
//   KAARTEN[gebied] = { bg, breed, hoog, paden, uit: { x, y }, plaatsen: { id: plaats } }
//   plaats = { x, y, naam (wat je ziet zolang je er niet was), tekst, vecht (de sleutel van het gevecht:
//              data/gevechten.js), label: "l" (het naambordje links in plaats van rechts) }
//   "kamp" bestaat altijd; "uit" is de weg naar de wereldkaart (geen plek waar je blijft staan).
//   paden: [van, naar, [tussenpunten]]; punten waar het pad splitst heten "k1", "k2" … (KRUISPUNTEN: kruis)
// Een nieuwe plek = een regel in plaatsen en een pad ernaartoe; npm run inhoud controleert het.
import { MISSIES } from "./missies.js";
import { REGELS } from "./gevechten.js";
import { route as zoekRoute, lengte } from "./paden.js";

export const KAARTEN = {
  woud: {
    bg: "/bg/gebied-woud.webp", breed: 960, hoog: 540,
    plaatsen: {
      kamp: { x: 158, y: 432, naam: "Het dorpje", tekst: "Je kamp aan de rivier. Hier ben je veilig." },
      stroper: { x: 150, y: 100, naam: "Een jagerskamp", tekst: "Rook tussen de bomen, en huiden aan een lijn.", vecht: 1 },
      toren: { x: 488, y: 118, naam: "De ingestorte wachttoren", tekst: "Een Romeinse toren, half onder het mos. Er brandt licht.", vecht: 2 },
      hol: { x: 852, y: 118, naam: "Het rovershol", tekst: "Palen met schedels. Hier komt niemand per ongeluk.", vecht: 3 },
      kruispunt: { x: 470, y: 248, naam: "De staande stenen", tekst: "Het kruispunt van het woud. Er loopt altijd wel iemand rond die wil vechten.", vecht: "vrij" },
      heiligdom: { x: 815, y: 440, naam: "Het heilige bos", tekst: "Wie hier vecht, vecht voor de goden: golf na golf.", vecht: { modus: "overleven" } },
      ravijn: { x: 588, y: 388, naam: "Het ravijn", tekst: "Reizigers komen hier niet meer langs. Er zitten rovers.", vecht: { modus: "missie", id: "rovers" } },
    },
    kruis: { k1: { x: 148, y: 246 }, k2: { x: 892, y: 248 } }, uit: { x: 938, y: 208 },
    paden: [
      ["kamp", "k1", [[172, 385], [198, 355], [165, 330], [152, 290]]], ["k1", "stroper", [[143, 220], [108, 195], [118, 165], [148, 145]]],
      ["k1", "kruispunt", [[230, 244], [300, 240], [350, 238], [400, 250]]], ["kruispunt", "toren", [[492, 222], [512, 195], [520, 165], [500, 135]]],
      ["kruispunt", "k2", [[500, 240], [560, 240], [630, 246], [685, 250], [712, 272], [760, 270], [830, 260]]], ["k2", "hol", [[918, 212], [882, 190], [872, 160], [858, 142]]],
      ["kruispunt", "ravijn", [[490, 292], [515, 325], [545, 355]]], ["ravijn", "heiligdom", [[650, 395], [690, 415], [722, 455], [775, 465]]], ["k2", "uit", []],
    ],
  },
  noviomagus: {
    bg: "/bg/gebied-noviomagus.webp", breed: 960, hoog: 540,
    plaatsen: {
      kamp: { x: 278, y: 226, naam: "De markt", tekst: "Je kamp tussen de kramen. Hier ben je veilig." },
      kazerne: { x: 290, y: 118, naam: "De kazerne", tekst: "Rekruten oefenen op het plein. Eentje kijkt uitdagend jouw kant op.", vecht: 0 },
      taveerne: { x: 252, y: 330, naam: "De taveernes", tekst: "Dobbelstenen, wijn en ruzie. De gladiatoren drinken hier.", vecht: 1 },
      school: { x: 705, y: 258, naam: "De gladiatorenschool", tekst: "Zand, houten zwaarden en een man die nooit lacht.", vecht: 2 },
      arena: { x: 520, y: 275, naam: "De grote arena", tekst: "Je hoort het publiek al van ver.", vecht: 3 },
      haven: { x: 468, y: 408, naam: "De haven", tekst: "Sjouwers en schippers wedden op wie er wint.", vecht: "vrij" },
      tempel: { x: 482, y: 150, naam: "Het tempelplein", tekst: "Spelen ter ere van de goden: golf na golf.", vecht: { modus: "overleven" } },
      villa: { x: 650, y: 145, naam: "De villa van de lanista", tekst: "Hij wil iets nieuws zien: twee tegen twee.", vecht: { modus: "missie", id: "legioen" } },
      heide: { x: 900, y: 58, naam: "De heide", tekst: "Verbrande struiken en een grot die rookt.", vecht: { modus: "missie", id: "draak" }, label: "l" },
    },
    kruis: { k1: { x: 356, y: 283 }, k2: { x: 460, y: 283 }, k3: { x: 362, y: 158 } }, uit: { x: 36, y: 254 },
    paden: [
      ["uit", "kamp", [[124, 254], [170, 256], [215, 258], [250, 245]]], ["kamp", "kazerne", [[290, 190], [292, 150]]], ["kamp", "taveerne", [[268, 262], [262, 290]]],
      ["kamp", "k1", [[268, 262], [285, 282]]], ["k1", "k2", []], ["k2", "arena", [[495, 285]]], ["k2", "haven", [[468, 330], [468, 375]]],
      ["k1", "k3", [[356, 220]]], ["k3", "tempel", [[425, 160]]], ["tempel", "villa", [[560, 158], [635, 156]]],
      ["villa", "heide", [[720, 156], [790, 157], [808, 148], [846, 143], [868, 108], [880, 76]]], ["arena", "school", [[575, 285], [636, 284], [646, 264]]],
    ],
  },
};

const puntVan = (K, id) => (id === "uit" ? K.uit : K.plaatsen[id] ?? K.kruis[id]);
export const padenIn = (gebied) => {
  const K = KAARTEN[gebied];
  return K.paden.map(([a, b, tussen]) => { const p = puntVan(K, a), q = puntVan(K, b); return { a, b, punten: [[p.x, p.y], ...tussen, [q.x, q.y]] }; });
};
export const routeIn = (gebied, van, naar) => zoekRoute(padenIn(gebied), van, naar);
export const afstandIn = (gebied, van, naar) => lengte(routeIn(gebied, van, naar));

export const plaatsVan = (gebied, id) => (Object.hasOwn(KAARTEN, gebied) && Object.hasOwn(KAARTEN[gebied].plaatsen, id) ? KAARTEN[gebied].plaatsen[id] : null);
const zelfde = (a, b) => a === b || (!!a && !!b && typeof a === "object" && typeof b === "object" && a.modus === b.modus && a.id === b.id);
// Waar je gevecht n van een gebied vindt (null: nergens, zoals de proloog of een raid).
export const plaatsBij = (gebied, n) => Object.entries(KAARTEN[gebied]?.plaatsen ?? {}).find(([, P]) => P.vecht !== undefined && zelfde(P.vecht, n))?.[0] ?? null;

// Hoe een plek ervoor staat: null (weet je nog niet van), "kamp", "nu" (het verhaal gaat hier verder),
// "gehad" (die versloeg je al) of "open" (vrij spel, overleven, een missie).
export function plaatsStand(save, gebied, id) {
  const P = plaatsVan(gebied, id), G = REGELS[gebied]; if (!P || !G) return null;
  if (id === "kamp") return "kamp";
  if (Number.isInteger(P.vecht)) { const s = G.stand(save); return P.vecht === s ? "nu" : P.vecht < s ? "gehad" : null; }
  if (P.vecht?.modus === "missie") return MISSIES[P.vecht.id].open(save) ? "open" : null;
  return G.vrijOpen(save) ? "open" : null;
}
export const plaatsenOpen = (save, gebied) => Object.keys(KAARTEN[gebied]?.plaatsen ?? {}).filter((id) => plaatsStand(save, gebied, id));
