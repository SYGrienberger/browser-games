// Je makkers stellen zich voor: de eerste keer dat je bij het vuur komt nadat Castellum achter je ligt, en later ook wie erbij
// komt (Ebbo). Eerst wie het is, dan vertelt hij het zelf, en het laatste is altijd wat je aan hem hebt (spel/strijd/hulp.js).
// Elke regel wordt uitgesproken (scripts/stemmen.js). In beeld: schermen/vuur/kennismaking.js. Puur.
//   rol    onder zijn naam in beeld      regels   tussen aanhalingstekens: zijn eigen stem, anders de verteller
import { PLEKKEN, makkerOp } from "./mening.js";
import { vuurStem } from "./gesprekken.js";

export const KENNISMAKING = {
  titus: { rol: "De bakker die soldaat werd", regels: [
    "Links zit Titus. Je hebt hem in de arena verslagen, en sindsdien is hij niet meer bij je weg te slaan.",
    "\"Hoi! Titus! Dat wist je al. Ik wilde bakker worden, maar mijn vader zei: eerst twintig jaar leger. Dus nu doe ik allebei.\"",
    "\"Ik vecht niet zo goed. Maar als jij honger krijgt, dan gooi ik een brood. Midden in het gevecht. Ik gooi heel goed.\""] },
  felix: { rol: "De bangste rekruut van het leger", regels: [
    "Links zit Felix. Hij is zeventien, en hij zit het dichtst bij de uitgang van het kamp.",
    "\"Felix, meneer. Mijn naam betekent: de gelukkige. Mijn moeder kende mij toen nog niet.\"",
    "\"Ik ben overal bang voor. Dat is handig: als ik gillend voorbij ren, kijkt iedereen naar mij. Dan kunt u slaan.\""] },
  decimus: { rol: "De veteraan, vijfentwintig jaar dienst", regels: [
    "In het midden zit Decimus. Hij diende al toen jij nog leerde lopen. Als hij praat, wordt het vuur stiller.",
    "\"Decimus. Vijfentwintig jaar. Drie keizers. Eén knie die het nog doet.\"",
    "\"Ik zeg niet veel, en ik zeg het één keer. Lieg niet tegen mij. Dan staat mijn schild voor je klaar als het nodig is.\""] },
  gerulf: { rol: "Ooit rover, nu bijna eerlijk", regels: [
    "Rechts zit Gerulf Wolfshoofd. Hij liet je ooit beroven. Jij liet hem leven. Daar denkt hij nog elke dag over na.",
    "\"Gerulf. Wij kennen elkaar. Jouw beurs en ik nog langer. Maar jij liet mij gaan, en ik betaal mijn schulden. Meestal.\"",
    "\"Loop ik met je mee, dan rol ik zijn zakken terwijl jij hem bezighoudt. Er zit altijd wel een drankje in.\""] },
  tammo: { rol: "De boerenzoon van de overkant", regels: [
    "Rechts zit Tammo. Hij komt van de overkant van de rivier, en hij is hier vooral omdat iemand zei dat er eten was.",
    "\"Tammo! Van de boerderij met de geit. Als je zegt: de geit, dan weet iedereen thuis over wie het gaat. Over de geit.\"",
    "\"Vechten vind ik lastig, met al die regels. Maar ik kan heel goed mijn been uitsteken. Dan valt hij, en dan zeg ik sorry.\""] },
  ebbo: { rol: "Zegt weinig, gooit raak", regels: [
    "Rechts zit Ebbo. Hij kwam op een avond aanlopen, ging zitten, en niemand durfde te vragen waarom.",
    "\"Ebbo.\"",
    "Het blijft lang stil. Dan wijst hij naar zijn bijl, en naar een boom, heel ver weg.",
    "\"Mist nooit.\""] },
};
// wie zich nog niet voorstelde (save.gezien.makkers: dat is van de speler zelf, de server kijkt er niet naar)
export const nogOnbekend = (save) => PLEKKEN.map((p) => makkerOp(save, p)).filter((id) => !save.gezien?.makkers?.[id]);
export const kenMakker = (save, id) => { ((save.gezien ??= {}).makkers ??= {})[id] = true; };
export const kennisRegels = () => Object.entries(KENNISMAKING).flatMap(([id, K]) => K.regels.map((tekst) => ({ stem: vuurStem(id, tekst), tekst })));
