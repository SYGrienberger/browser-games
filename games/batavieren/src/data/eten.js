// Eten uit de voedselwinkel van elk gebied (schermen/herberg.js; de regels: spel/proviand.js). Puur, ook voor de server.
// Eten is goedkoop: het geneest je onderweg, buiten een gevecht, en je begint je volgende gevecht met wat extra leven.
//
//   GANGEN[gang] = { deel, vol, maat }
//     deel   zoveel van je leven komt terug
//     vol    volle maag: zoveel extra leven in je volgende gevecht (het beste telt, het stapelt niet)
//     maat   de prijs, keer prijzen.maat van het gebied
//   ETEN[id] = { gebied, gang, naam, icoon, tekst }      drie per gebied; de maaltijd is de specialiteit

export const GANGEN = {
  hap: { naam: "Hapje", deel: 0.2, vol: 0.03, maat: 0.5 },
  maal: { naam: "Specialiteit", deel: 0.4, vol: 0.06, maat: 1 },
  feest: { naam: "Feestmaal", deel: 0.75, vol: 0.12, maat: 2.5 },
};
const KAART = {
  woud: {
    hap: ["Gepofte eikels", "noot", "Bitter, hard en gratis van de boom. Je betaalt voor het poffen."],
    maal: ["Everzwijn van de kookpot", "vlees", "Drie dagen gekookt. Het zwijn was oud, de pot is ouder."],
    feest: ["Hert aan het spit", "bout", "Voor als er iets te vieren is. Dat je nog leeft, bijvoorbeeld."],
  },
  noviomagus: {
    hap: ["Honingkoek", "koek", "Plakt aan je tanden, je vingers en je zwaard."],
    maal: ["Worst van de markt", "worst", "Vraag niet van wat. De verkoper weet het ook niet."],
    feest: ["Gevulde relmuis", "bout", "Romeinen betalen hier veel geld voor. Voor een muis."],
  },
  castellum: {
    hap: ["Legerbiscuit", "koek", "Je kunt er ook een deur mee openhouden."],
    maal: ["Linzenpap van de veldkeuken", "kom", "Elke dag hetzelfde. Zo weet een soldaat waar hij aan toe is."],
    feest: ["Spek van de centurio", "vlees", "Hij heeft het nog niet gemist. Eet snel."],
  },
  venen: {
    hap: ["Handje veenbessen", "bes", "Zo zuur dat je één oog dichtknijpt."],
    maal: ["Gerookte paling", "vis", "Hij is dood. Hij beweegt alleen nog een beetje."],
    feest: ["Pastei met iets erin", "koek", "De kok zegt reiger. De reiger zegt niets."],
  },
  dorp: {
    hap: ["Verkoolde appel", "appel", "Van binnen is hij nog best goed. Denken ze."],
    maal: ["Licht aangebrand brood", "brood", "Er is hier veel verbrand. Dit viel nog mee."],
    feest: ["Zwaar aangebrand varken", "bout", "Knapperig, heet dat. Heel erg knapperig."],
  },
  kust: {
    hap: ["Zakje garnalen", "garnaal", "Pellen moet je zelf. Zand krijg je erbij."],
    maal: ["Gerookte haring", "vis", "Vers uit zee, en daarna een week in de rook."],
    feest: ["Zeebaars op houtskool", "vis", "Zo groot dat de staart in het water bleef hangen."],
  },
  hoogland: {
    hap: ["Oude geitenkaas", "kaas", "Je ruikt hem voor je hem ziet. Dat is handig in de mist."],
    maal: ["Stoofpot van geit", "kom", "De geit was ontsnapt. Hij is gevonden."],
    feest: ["Hele berggeit", "bout", "Met hoorns. Die mag je houden."],
  },
  rijn: {
    hap: ["Hazelnoten in honing", "noot", "De bijen waren het er niet mee eens."],
    maal: ["Zwijn van het spit", "vlees", "Hij draait al sinds gisteren. Nu is hij het ermee eens."],
    feest: ["Everkop met een appel", "bout", "Hij kijkt je aan terwijl je eet. Gewoon terugkijken."],
  },
  colonia: {
    hap: ["Vijgen uit het zuiden", "bes", "Ze kwamen per schip. Ze hadden een betere reis dan jij."],
    maal: ["Pauw in dadelsaus", "vlees", "Smaakt naar kip. Zeg dat niet tegen de senator."],
    feest: ["Schaal van de senator", "appel", "Van alles wat, en van alles te veel."],
  },
  vetera: {
    hap: ["De laatste korst", "brood", "Iemand moet hem opeten."],
    maal: ["Stoofpot van het legioen", "kom", "Vijfduizend man, één recept. Zout."],
    feest: ["Het laatste maal", "bout", "Zo heet het. Je mag gerust nog eens terugkomen."],
  },
};
export const ETEN = Object.fromEntries(Object.entries(KAART).flatMap(([gebied, K]) => Object.entries(K).map(([gang, [naam, icoon, tekst]]) => [`${gebied}-${gang}`, { gebied, gang, naam, icoon, tekst }])));
export const etenIn = (gebied) => Object.keys(ETEN).filter((id) => ETEN[id].gebied === gebied);
