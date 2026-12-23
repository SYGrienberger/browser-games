// Wat Decimus je vraagt bij het vuur (vorm.js). Hij vraagt weinig, en nooit zomaar.
import { vraagt } from "./vorm.js";

export const DECIMUS = {
  decimus: {
    venen: vraagt("\"Als ik iets zie wat niet klopt. Aan jou. Wil je dat dan horen?\"",
      ["Altijd. Ook als het pijn doet.", "hij", "\"Goed. Je houdt je schild te laag. Dat was de eerste.\""],
      ["Alleen als het belangrijk is.", "romein", "\"Alles is belangrijk. Maar ik begin met de grote dingen.\""]),
    dorp: vraagt("\"Je huis is weg. Dat van je vader ook. Wat doe je daarmee?\"",
      ["Ik weet het niet.", "hij", "\"Eerlijk. De meesten zeggen: wraak. Die liggen nu allemaal ergens.\""],
      ["Ik bouw het weer op.", "germaan", "\"Dan heb je hout nodig. En een lange adem. Hout is makkelijker.\""],
      { van: "venen", a: "\"Je schild zit nu goed. Je linkervoet niet. Morgen.\"", b: "\"Ik heb drie dingen gezien vandaag. Ze waren niet belangrijk genoeg. Je leeft nog.\"" }),
    kust: vraagt("\"Je bent nu onderofficier. De mannen kijken naar jou als het misgaat. Voel je dat?\"",
      ["Ja. Het is zwaar.", "hij", "\"Mooi. Wie het niet voelt, moet het niet zijn.\""],
      ["Ze kijken vooral naar jou.", "romein", "\"Dan kijk ik voortaan naar jou. Dan komt het bij de goede terecht.\""]),
    hoogland: vraagt("\"Vijfentwintig jaar. Ik weet van elke man die ik verloor hoe hij heette. Vind je dat dom?\"",
      ["Vertel me hun namen.", "hij", "\"… Dat duurt de hele nacht.\" Hij schuift een stukje op. \"Goed. Marcus was de eerste.\""],
      ["Je moet ook slapen, Decimus.", "germaan", "\"Dat zeggen ze zelf ook. Als ik eindelijk slaap.\""],
      { van: "kust", a: "\"Je zei dat het zwaar is. Het wordt niet lichter. Jij wordt sterker. Meestal.\"", b: "\"Ik kijk naar jou, zoals ik zei. Tot nu toe is het niet saai.\"" }),
    rijn: vraagt("\"Als jij moest kiezen: de opdracht, of een van ons?\"",
      ["Een van jullie.", "hij", "\"Dat is het verkeerde antwoord, in het leger.\" Hij knikt. \"Onthou het toch maar.\""],
      ["Dan zoek ik een derde weg.", "germaan", "\"Die is er bijna nooit. Maar ik zou graag iemand volgen die eerst zoekt.\""]),
    colonia: vraagt("\"Calvus biedt me een baantje. Bij hem thuis. Een poort bewaken. Met een stoel erbij.\"",
      ["Je hebt die stoel verdiend.", "hij", "\"Een stoel wel. Zijn poort niet.\""],
      ["Wat wil hij van je weten?", "romein", "\"Wanneer jij slaapt. Ik zei: nooit. Dat heeft hij onderstreept.\""],
      { van: "rijn", a: "\"Je zei: een van ons. Ik heb dat nooit een officier horen zeggen. Niet een die nog leeft, in elk geval.\"", b: "\"Je zocht een derde weg, zei je. Zoek vlug. Dit is een stad met alleen maar muren.\"" }),
    vetera: vraagt("\"Een stukje land, zei ik. En een geit. Ik heb nooit nagedacht over wat er dan komt.\"",
      ["Dan kom ik langs. Met kaas.", "hij", "\"De geit maakt de kaas. Jij hebt nog veel te leren.\" Hij lacht. Je wist niet dat hij dat kon."],
      ["Dan slaap je uit.", "romein", "\"Uitslapen. Tot de zon er al is.\" Hij proeft het woord. \"Als dat mag.\""]),
  },
};
