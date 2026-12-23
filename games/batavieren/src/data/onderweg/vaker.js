// Ontmoetingen die je steeds weer kunt hebben (vorm: data/onderweg.js). Een gok of een ruil: geen meter.
export const VAKER = {
  dobbelaar: {
    vaker: true, wie: "gokker", titel: "DE DOBBELAAR",
    tekst: ["Een man schudt een beker. Hij schudt hem al een tijdje, zo te zien. Hij heeft er een dikke arm van.", "\"Eén worp, vriend. Wat kan er misgaan?\""],
    opties: {
      klein: { tekst: "Een kleine inzet", inzet: 1, kans: 0.47, goud: 1, na: ["Twee zessen. \"Beginnersgeluk,\" zegt hij."], mis: { goud: -1, na: ["Een één en een twee. \"Jammer,\" zegt hij. Hij klinkt niet verdrietig."] } },
      groot: { tekst: "Alles of niets", inzet: 2, kans: 0.3, goud: 4.5, na: ["Drie zessen, met twee dobbelstenen. Niemand snapt hoe. Hij betaalt, en gaat eerder naar huis."], mis: { goud: -2, na: ["De dobbelsteen rolt van de tafel, onder een kast, en ligt daar op één. \"Telt gewoon,\" zegt hij."] } },
      door: { tekst: "Loop door", na: ["\"Verstandig!\" roept hij je na. \"Saai, maar verstandig!\""] },
    },
  },
  bron: {
    vaker: true, titel: "EEN BRON",
    tekst: ["Tussen de varens borrelt water uit de grond. Er hangen lintjes in de boom erboven.", "Het ruikt naar ijzer. Of naar eieren. Een beetje naar allebei."],
    opties: {
      drink: { tekst: "Drink ervan", kans: 0.75, wond: -0.45, na: ["Het smaakt verschrikkelijk. Je voelt je meteen beter, ook omdat je klaar bent met drinken."], mis: { wond: 0.12, na: ["Het smaakt verschrikkelijk. Je buik is het daarmee eens, een uur lang."] } },
      vul: { tekst: "Vul een flesje", drank: 1, na: ["Je vult een flesje en knoopt een lintje in de boom. Je weet niet waarom. Iedereen doet het."] },
    },
  },
  marskramer: {
    vaker: true, wie: "voerman", titel: "EEN MARSKRAMER",
    tekst: ["Op zijn rug draagt hij een kast. In de kast zit een kleinere kast.", "\"Alles moet weg! Vooral van mijn rug!\""],
    opties: {
      een: { tekst: "Koop een drankje", goud: -0.6, drank: 1, na: ["\"Goedkoper dan in het kamp. Vraag niet waarom.\""] },
      drie: { tekst: "Koop er drie", goud: -1.5, drank: 3, na: ["\"Drie! Mijn knieën danken u.\""] },
      door: { tekst: "Niks nodig", na: ["\"Niemand heeft iets nodig,\" zucht hij. \"Tot het regent.\""] },
    },
  },
  bijen: {
    vaker: true, titel: "EEN HOLLE BOOM",
    tekst: ["De boom zoemt. Er loopt honing langs de bast.", "Je hebt honger. Zij zijn met duizend."],
    opties: {
      pak: { tekst: "Steek je hand erin", kans: 0.55, wond: -0.5, na: ["Een hele raat, en maar één steek. Je likt je vingers af tot je weer thuis bent."], mis: { wond: 0.15, na: ["Je hebt geen honing. Je hebt wel een heel dikke hand."] } },
      door: { tekst: "Laat ze met rust", na: ["Je maakt een buiging en loopt door. Eén bij vliegt een stukje mee."] },
    },
  },
  vuurtje: {
    vaker: true, titel: "EEN VUURTJE",
    tekst: ["Een vuurtje, nog warm. Een pan, nog vol. Geen mens te zien.", "Ergens in het donker kraakt een tak."],
    opties: {
      warm: { tekst: "Warm je handen en ga weer", wond: -0.2, na: ["Je warmt je, legt er een blok op, en gaat. Zo hoort het."] },
      zoek: { tekst: "Kijk wat ze achterlieten", kans: 0.6, goud: 2, na: ["Onder een deken ligt een beurs. De tak kraakt nog eens. Je was al weg."], mis: { val: true, na: ["Onder de deken ligt geen beurs. Onder de deken ligt iemand.", "\"Ik sliep net.\""] } },
    },
  },
  waarzegger: {
    vaker: true, wie: "moeder", titel: "DE VROUW MET DE BOTJES",
    tekst: ["Een oude vrouw schudt botjes in haar hand. Ze kijkt naar jou en trekt een gezicht.", "\"Ik zie iets. Het kost wel wat, om het niet te zien.\""],
    opties: {
      betaal: { tekst: "Geef haar een munt", goud: -0.5, wond: -0.35, na: ["Ze veegt de botjes op, smeert iets op je schouder dat naar kikker ruikt, en neuriet.", "\"Zo. Nu zie ik iets anders.\""] },
      durf: { tekst: "\"Vertel het maar\"", kans: 0.5, goud: 1, na: ["\"Je gaat iets vinden,\" zegt ze. Je struikelt over een beurs. \"Die bedoel ik niet, maar goed.\""], mis: { wond: 0.1, na: ["\"Je gaat iets op je hoofd krijgen.\" Er valt een tak. \"Die.\""] } },
    },
  },
};
