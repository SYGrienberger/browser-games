// Wat je makkers zomaar zeggen: in een gevecht (wie met je meeloopt of zelf meevecht), in het kamp en onderweg. Alles is zijn
// eigen stem, kort, en hooguit één keer per gevecht hetzelfde. In beeld: schermen/gevecht/makkerroep.js, schermen/kamp/maat.js en
// schermen/kaart/reis.js. Het verandert niets aan het spel. Puur.
//   begin, raak (een voltreffer of kritiek van jou), laag (jij onder 30%), hulp (hij helpt), winst
//   kamp: helm (een andere helm op), baas (een baas verslagen), dood (je ging neer), rijk (veel geld)
//   weg:  onderweg op de kaart
import { MAKKERS } from "./makkers.js";
import { REGELS } from "./gevechten.js";

export const KRETEN = {
  titus: {
    begin: ["Zullen we eerst praten? Nee? Goed!", "Denk aan je voeten! En aan je handen! En aan de rest!"], raak: ["Heb je dat gezien? Dat was mijn vriend!", "Au! Ik voel het zelfs hier!"],
    laag: ["Je bloedt! Overal! Doe iets!", "Niet doodgaan, er is nog brood!"], hulp: ["Vangen! Het is van vanmorgen!"], winst: ["Gewonnen! Ik heb de hele tijd geholpen met kijken!", "Ik schrijf dit aan mijn moeder. Alles."],
    kamp: { helm: "Een nieuwe helm! Draai eens om. Ja. Nu zie je er duur uit.", baas: "Je hebt hem verslagen! Ik heb een brood gebakken in de vorm van zijn hoofd!", dood: "Je leeft! Ik had al een hele toespraak. Wil je hem horen?", rijk: "Hoeveel geld heb je daar? Weet je hoeveel meel dat is?" },
    weg: ["Zijn we er al? Ik vraag het voor mijn voeten.", "Mijn neef liep ook eens zo'n weg. Hij liep de verkeerde.", "Als we iets eetbaars zien, stoppen we. Dat is de regel."],
  },
  felix: {
    begin: ["Ik sta hier. Ver hier.", "Zal ik alvast de verbanden pakken?"], raak: ["O! Dat was hard! Sorry, meneer!", "Heb jij dat gedaan? Echt?"],
    laag: ["Ik kan niet kijken! Ik kijk toch!", "Je bent heel wit! Dat is geen goede kleur!"], hulp: ["Kijk hier! Kijk hier! Niet slaan!"], winst: ["We leven! Jij ook! Ik ook!", "Mag ik nu mijn ogen opendoen?"],
    kamp: { helm: "Mooie helm. Past er nog iemand bij in?", baas: "Je hebt de baas verslagen. Nu is er vast een grotere. Dat is altijd zo.", dood: "Ze droegen je binnen. Ik heb je hand vastgehouden. En toen viel ik flauw.", rijk: "Als je zoveel geld hebt, moet je het verstoppen. Niet bij mij." },
    weg: ["Hoorde je dat? Dat was een tak. Of een beer. Of een tak.", "Ik loop achter jou. Dat is geen angst. Dat is een plan.", "Volgens mij worden we gevolgd. O. Dat ben ik zelf."],
  },
  decimus: {
    begin: ["Kijk naar zijn voeten. Niet naar zijn gezicht.", "Adem. Dan slaan."], raak: ["Goed.", "Zo heb ik het je geleerd."],
    laag: ["Schild omhoog. Nu.", "Je mag moe zijn. Straks."], hulp: ["Achter mij."], winst: ["Hij is klaar. Jij niet. Veeg je zwaard af.", "Netjes. Volgende keer sneller."],
    kamp: { helm: "Andere helm. Hetzelfde hoofd. Houd ze allebei heel.", baas: "Goed gevochten vandaag. Dat zeg ik niet elke dag.", dood: "Je stond op. Dat telt.", rijk: "Geld is zwaar. Ik zag er mannen aan verdrinken." },
    weg: ["Droge weg. Dat blijft niet zo.", "Hier liepen we ook, in mijn tweede jaar. We waren met meer.", "Rust op tijd. Een held met blaren is gewoon een man met blaren."],
  },
  gerulf: {
    begin: ["Die daar draagt een dure riem. Ik zeg het maar.", "Bijt hem in zijn oor. Werkt altijd."], raak: ["HA! Die voelt hij morgen nog!", "Mooi! Net een boom die omvalt!"],
    laag: ["Ga jij nou niet dood, ik ken hier verder niemand!", "Opstaan! Je tegenstander heeft nog tanden!"], hulp: ["Kijk eens wat ik gevonden heb. In zijn zak."], winst: ["En nu snel zijn laarzen. Grapje. Welke maat heeft hij?", "Zo ging dat vroeger ook. Alleen won ik dan."],
    kamp: { helm: "Mooie helm. Eerlijk gekocht? Jammer.", baas: "Jij hebt de baas omgelegd. Ik was ooit ook een baas. Ik weet hoe hij zich voelt.", dood: "Je was even weg. Ik heb niets uit je zakken gehaald. Bijna niets.", rijk: "Ik ruik geld. Nee, ik blijf hier zitten. Zie je? Ik ben veranderd." },
    weg: ["Achter die struik zou ik gaan liggen. Als ik nog roofde.", "Deze weg ken ik. Van de verkeerde kant.", "Niet omkijken. Goed. Nu wel. Grapje, er is niets."],
  },
  tammo: {
    begin: ["Voor de geit!", "Niet boos kijken naar hem. Dan wordt hij boos."], raak: ["Boem! Net mijn moeder!", "Die telt voor twee!"],
    laag: ["Val op de zachte kant!", "Denk aan iets leuks! Een geit!"], hulp: ["Pas op, meneer, mijn been!"], winst: ["Dat ga ik thuis vertellen. Ze geloven me vast niet.", "Wij wonnen! Welke kant zijn we ook alweer?"],
    kamp: { helm: "Die helm! Daar past een heel nest kippen in!", baas: "De baas is weg! Wie is nu de baas? Ben jij dat? Moet ik buigen?", dood: "Ik heb een deken over je heen gelegd. Over je voeten. De rest zag er eng uit.", rijk: "Daar kun je elf geiten van kopen. Ik heb geteld." },
    weg: ["Als kind telde ik wolken. Er is er altijd één te weinig.", "Links is de rivier. Of rechts. Er ís een rivier.", "Mijn geit zou dit een goede weg vinden. Veel distels."],
  },
  ebbo: {
    begin: ["Hm.", "Links."], raak: ["Ja.", "Mooi zo."], laag: ["Sta.", "Nee. Niet jij."], hulp: ["Bijl."], winst: ["Klaar.", "Goed. Eten."],
    kamp: { helm: "Helm.", baas: "Groot. Nu niet meer.", dood: "Je bent terug. Goed.", rijk: "Zwaar." },
    weg: ["Regen. Straks.", "Stil hier.", "Mooi licht."],
  },
};
export const kreetRegels = () => Object.entries(KRETEN).flatMap(([id, K]) => [K.begin, K.raak, K.laag, K.hulp, K.winst, K.weg, Object.values(K.kamp)].flat().map((t) => ({ stem: MAKKERS[id].stem, tekst: `"${t}"` })));

// Wat er in het kamp op te merken valt sinds de vorige keer, het belangrijkste eerst (of null). Onthoudt in save.gezien.maat wat
// hij al zag: dat is van de speler zelf, de server kijkt er niet naar.
export function kampKreet(save, gevallen = false) {
  const oud = save.gezien?.maat, bazen = Object.values(REGELS).filter((G) => G.klaar(save)).length;
  const helm = save.inventaris.find((x) => x.uid === save.aan.helm)?.basis ?? null, ver = Object.values(REGELS).findLast((G) => G.open(save)).nr, rijk = save.goud >= 900 * ver;
  (save.gezien ??= {}).maat = { bazen, helm, rijk: rijk || (!!oud?.rijk && save.goud >= 450 * ver) };
  if (gevallen) return "dood";
  if (!oud) return null;
  return bazen > oud.bazen ? "baas" : helm && helm !== oud.helm ? "helm" : rijk && !oud.rijk ? "rijk" : null;
}
// onderweg: eens in de vier reizen, en dan om de beurt
export const wegKreet = (wie, nr) => (nr % 4 === 1 ? KRETEN[wie].weg[Math.floor(nr / 4) % KRETEN[wie].weg.length] : null);
