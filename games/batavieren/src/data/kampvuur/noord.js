// Wat je makkers bij het vuur zeggen in de Venen, het dorp en aan de Kust (data/kampvuur.js).
// Een lijst regels, of keus(voorwaarde, ja, nee): welke van de twee, hangt af van je keuzes.
export const keus = (als, ja, nee) => Object.assign((save) => (als(save) ? ja : nee), { beide: [...ja, ...nee] });
export const kookt = (f) => f.beide;
const koos = (id, optie) => (save) => save.keuzes?.[id] === optie;

export const VUUR_NOORD = {
  venen: {
    titus: ["\"Mijn moeder schreef terug. Ze vraagt of je wel genoeg eet. Jij, hè. Niet ik.\"", "\"Je had me kunnen laten liggen, in de arena. Daar denk ik aan als ik niet kan slapen. Het helpt.\""],
    felix: ["\"Ik schrijf elke week een brief aan mezelf. Dan krijg ik tenminste post.\"", "\"Ze zeggen dat jij in de arena een jongen doodde. Ik wil het niet weten. Of eigenlijk wel. Nee. Laat maar.\""],
    decimus: keus(koos("pullo", "dragen"), ["\"Je droeg Pullo terug. Drie uur, door de modder. Dat hoefde niet.\"", "\"Daarom zeg ik het.\""], ["\"We hadden Pullo kunnen dragen.\"", "\"Drie uur, door de modder. Ik zeg alleen: het had gekund.\""]),
    gerulf: ["\"Dit veen is groter dan mijn bos. Ik zou hier een mooie rover zijn geweest.\"", "\"Kijk niet zo. Ik zei: geweest.\""],
    tammo: ["\"Mijn zusje is bang voor de mist. Ik zeg altijd dat er niets in zit. Tja.\"", "\"Als ik thuis kom, vertel ik dat er een heel klein monster in zat.\""],
    ebbo: ["\"Nat.\"", "Hij denkt even na. Dan zegt hij nog iets.", "\"Heel nat.\""],
  },
  dorp: {
    titus: ["\"Ik weet niet wat je moet zeggen tegen iemand die net zijn eigen huis heeft teruggevonden.\"", "\"Dus ik heb brood gebakken. Hier. Het is een beetje zwart. Sorry. Verkeerde dag voor zwart brood.\""],
    felix: ["\"Zoon van Hartwig. Mag ik dat zeggen? Of moet ik doen alsof ik het niet hoorde?\"", "\"Ik hoorde het niet. Ik ben heel slecht in horen. Vraag maar aan de drilmeester.\""],
    decimus: keus(koos("bevel", "ontsnappen"), ["\"Vraag niet naar mijn rug.\"", "\"Eén keer. Niet nog een keer.\"", "\"Maar die ene keer was het goed.\""], ["\"Vijfentwintig jaar doe ik wat er gezegd wordt.\"", "\"Vandaag wilde ik dat iemand iets anders zei.\""]),
    gerulf: ["\"Ik wist wie je was. Al die tijd. Die armband. Die koppige kop van je vader.\"", "\"Ik zei niets, want jij wist ook wie ik was. Zo houden twee dieven elkaar eerlijk.\""],
    tammo: ["\"Hartwig maakte de ploeg van mijn opa. Die ploeg doet het nog.\"", "\"Ik wist niet dat hij een zoon had. Nu wel. Mijn opa zou je een hand geven. Een heel harde.\""],
    ebbo: ["Hij legt een halve hamer naast je neer. Hij heeft hem uit de as gehaald.", "\"Van hem,\" zegt Ebbo."],
  },
  kust: {
    titus: ["\"Is dat allemaal water? Alles? En wie heeft dat erin gedaan?\"", "\"Mijn moeder heeft de zee nog nooit gezien. Ik neem een potje mee. Dan heeft ze een stukje.\""],
    felix: ["\"Ik ben vandaag zes keer overgegeven. De boot lag stil.\"", "\"Als ik doodga, begraaf me dan ergens waar het niet beweegt.\""],
    decimus: keus(koos("buit", "delen"), ["\"Je deelde de buit. De mannen zingen over je. Slecht, maar ze zingen.\"", "\"Laat Sextus Navius het lied niet horen.\""], ["\"Je gaf alles aan Rome. De mannen mopperen.\"", "\"Laat ze maar. Een man die mopperen kan, leeft nog.\""]),
    gerulf: ["\"Een schip vol goud, en niemand die het bewaakt. Vroeger had ik gehuild van geluk.\"", "\"Nu tel ik de vaten en ga ik slapen. Wat heb je met me gedaan?\""],
    tammo: ["\"Aan de overkant van dat water wonen mensen die ook naar ons kijken, denk ik.\"", "\"Ik heb gezwaaid. Er zwaaide niemand terug. Misschien morgen.\""],
    ebbo: ["\"Vis,\" zegt Ebbo. Hij geeft je de helft van zijn vis.", "Je hebt hem nog nooit zoveel achter elkaar horen zeggen."],
  },
};
