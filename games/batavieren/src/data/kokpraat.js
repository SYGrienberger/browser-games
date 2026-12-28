// Wat de koks zeggen in hun herberg (schermen/herberg.js), met de stem uit data/koks.js. Zes regels per kok, allemaal opgenomen:
//   welkom (2)   als je binnenkomt
//   gekocht      als je eten koopt
//   duur         als je binnenkomt en zelfs het goedkoopste hapje niet kunt betalen
//   slaap        als je in je bed kruipt
//   dag          als je weggaat
import { KOKS } from "./koks.js";

export const KOKPRAAT = {
  woud: { welkom: ["Ga zitten, kind. De pot staat al drie dagen op.", "Je bent te mager om te vechten. Eet!"],
    gekocht: "Goed kauwen. En je bord leeg, hoor.", duur: "Geen munten? Eikels liggen buiten.", slaap: "Slaap maar. Ik hou het vuur aan.", dag: "Kom heel terug. En met honger." },
  noviomagus: { welkom: ["Welkom! Vraag niet wat er in de worst zit.", "Mijn beste klant! Dat zeg ik tegen iedereen."],
    gekocht: "Uitstekende keuze. Geld terug doen we niet.", duur: "Op de pof? Dat zei de vorige ook.", slaap: "Het stro is vers. Van deze maand.", dag: "Vertel je vrienden over ons! De rijke." },
  castellum: { welkom: ["In de rij! O, je bent alleen.", "Vandaag linzen. Morgen ook linzen."],
    gekocht: "Opeten. Dat is een bevel.", duur: "Geen geld, geen linzen. Volgende!", slaap: "Licht uit! Ik wek je met de pollepel.", dag: "Ingerukt! En neem je kom mee." },
  venen: { welkom: ["Kom erin. Pas op, de vloer zakt wat.", "Ruik je dat? Dat is de soep. Denk ik."],
    gekocht: "Als het nog beweegt, even doorroeren.", duur: "Voor niks krijg je hier alleen natte voeten.", slaap: "Droog stro! Het enige in heel het veen.", dag: "Blijf op het pad, hoor. Echt." },
  dorp: { welkom: ["Ruik je brand? Dat hoort zo!", "Niets is aangebrand! Nou ja. Licht."],
    gekocht: "Het zwarte kun je eraf krabben!", duur: "Te duur? Het is al half verkoold!", slaap: "Slaap lekker! Ik let op het vuur. Deze keer.", dag: "Tot ziens! Wacht, mijn brood!" },
  kust: { welkom: ["Haring, haring of haring. Zeg het maar.", "Doe de deur dicht. De meeuwen kijken mee."],
    gekocht: "Vers uit de rook. Graatjes zijn gratis.", duur: "Dan ga je zelf maar vissen.", slaap: "Luister naar de zee. Die snurkt harder dan jij.", dag: "Goede wind. En pas op voor meeuwen." },
  hoogland: { welkom: ["Zo, de berg op gekomen? Dan heb je trek.", "Niet de geit aaien. Die is voor morgen."],
    gekocht: "Daar kun je drie bergen op klimmen.", duur: "Mijn geit geeft ook niks weg.", slaap: "Kruip onder het vel. Het vriest vannacht.", dag: "Naar beneden gaat vanzelf. Rustig aan!" },
  rijn: { welkom: ["Wild. Vuur. Meer heb je niet nodig.", "Jij weer. Het spit draait al."],
    gekocht: "Met je handen. Niet met een mes.", duur: "Vang zelf iets. Dan braad ik het.", slaap: "Slaap. De wolven eten bij mij.", dag: "Ga. Jaag. Kom terug." },
  colonia: { welkom: ["Ah, een gast! Voeten vegen, alsjeblieft.", "Proef eerst. Zucht dan. Betaal daarna."],
    gekocht: "Een verfijnde keuze. Dat had ik niet verwacht.", duur: "Oei. Misschien heeft de buurman nog soep.", slaap: "Zijden kussens. Niet kwijlen.", dag: "Vaarwel. Mijn druiven zullen je missen." },
  vetera: { welkom: ["Welkom bij Het Laatste Maal. Leuke naam, hè?", "De meesten eten hier maar één keer."],
    gekocht: "Smakelijk. Je weet nooit of het de laatste is.", duur: "Betalen graag vooraf. Je snapt wel waarom.", slaap: "Rust zacht. Tot morgen, bedoel ik.", dag: "Tot ziens. Hoop ik." },
};
export const KOKREGELS = ["welkom", "gekocht", "duur", "slaap", "dag"];
// een regel van een kok; bij welkom een van de twee (alleen praat, dus het toeval maakt niets uit)
export const kokZegt = (gebied, soort) => { const l = [KOKPRAAT[gebied][soort]].flat(); return l[Math.floor(Math.random() * l.length)]; };
// elke regel met zijn stem (scripts/stemmen.js)
export const kokRegels = () => Object.entries(KOKPRAAT).flatMap(([g, K]) => KOKREGELS.flatMap((r) => K[r]).map((tekst) => ({ stem: KOKS[g].stem, tekst })));
