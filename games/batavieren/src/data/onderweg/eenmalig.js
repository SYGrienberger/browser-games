// Ontmoetingen die je één keer meemaakt (vorm: data/onderweg.js). Sommige komen later terug: vervolg.js.
export const EENMALIG = {
  gewonde: {
    in: ["woud", "noviomagus", "castellum"], wie: "soldaat", titel: "EEN GEWONDE ROMEIN",
    tekst: ["Tegen een boom zit een legionair. Hij houdt zijn buik vast en probeert niet te kreunen.", "\"Loop maar door. Dat deed iedereen.\""],
    opties: {
      help: { tekst: "Geef hem een drankje", schuif: 4, drank: -1, na: ["Hij drinkt, rilt, en kijkt je lang aan.", "\"Marius heet ik. Ik vergeet geen gezicht. Ook geen lelijk.\""] },
      beroof: { tekst: "Neem zijn beurs", schuif: -4, goud: 2.5, na: ["Hij kan er niets tegen doen. Dat weet hij, en dat weet jij.", "\"Marius heet ik,\" zegt hij. \"Onthoud dat maar.\""] },
      door: { tekst: "Loop door", na: ["Je loopt door. Achter je hoor je hem zachtjes tellen, om wakker te blijven."] },
    },
  },
  jongen: {
    in: ["woud", "noviomagus"], wie: "jongen", titel: "EEN HOUTEN ZWAARD",
    tekst: ["Een jongen hakt met een houten zwaard op een struik in. De struik wint.", "\"Ik word legionair! Vader zegt van niet. Wat zeg jij?\""],
    opties: {
      leer: { tekst: "Doe hem de eerste slag voor", schuif: 3, na: ["Na een uur raakt hij de struik. Na twee uur raakt hij jou.", "\"Wacht maar,\" zegt hij. \"Over een tijd ken je me niet terug.\""] },
      huis: { tekst: "\"Luister naar je vader\"", schuif: -3, na: ["Hij schopt een steen weg. Dan nog een.", "\"Schapen,\" zegt hij. \"Mijn hele leven schapen.\" Maar hij loopt wel naar huis."] },
    },
  },
  steen: {
    in: ["castellum", "venen", "dorp"], wie: "bouwer", titel: "DE OUDE STEEN",
    tekst: ["Een steen met tekens ligt om. Hij stond er al toen je opa klein was. Een Romein meet hem op.", "\"Precies goed voor onder de badkamer van de prefect.\""],
    opties: {
      zet: { tekst: "Zet hem weer overeind", schuif: -5, wond: 0.12, na: ["Het kost je een halve dag en een stuk van je rug. Maar hij staat.", "De Romein schrijft iets op. Vast niets aardigs."] },
      draag: { tekst: "Help hem op de kar", schuif: 5, goud: 2, na: ["De prefect betaalt goed. De badkamer wordt prachtig.", "Je loopt snel door. Het voelt alsof de steen je nakijkt."] },
    },
  },
  belasting: {
    in: ["noviomagus", "castellum", "dorp"], wie: "inner", titel: "DE BELASTING",
    tekst: ["Een belastinginner trekt aan een geit. Aan de andere kant van de geit trekt een boerin.", "\"Wet is wet,\" zegt hij. \"En geit is geit.\""],
    opties: {
      betaal: { tekst: "Betaal voor haar", schuif: -3, goud: -2, na: ["Hij telt je geld twee keer en laat de geit los. De boerin zegt niets. Ze knikt, één keer.", "De geit bijt hem nog even."] },
      help: { tekst: "Trek mee aan zijn kant", schuif: 3, goud: 1.5, na: ["Met z'n tweeën gaat het vlot. Je krijgt een deel, in munten.", "De boerin kijkt niet naar hem. Ze kijkt naar jou."] },
      door: { tekst: "Bemoei je er niet mee", na: ["Je loopt eromheen. Dat duurt lang: ze trekken steeds een andere kant op."] },
    },
  },
  spoor: {
    in: ["venen", "kust", "hoogland"], titel: "EEN SPOOR",
    tekst: ["Diepe voetstappen, van iemand die iets zwaars droeg. Ze gaan het pad af.", "Ze komen ook weer terug. Minder diep."],
    opties: {
      volg: { tekst: "Volg het spoor", kans: 0.6, kist: true, na: ["Onder een hoop takken staat een kist. Iemand was van plan om terug te komen.", "Jij was eerder."], mis: { val: true, na: ["Onder een hoop takken staat een kist. Op de kist zit iemand.", "\"Ik zei al tegen mezelf: die voetstappen, dat gaat een keer mis.\""] } },
      door: { tekst: "Blijf op het pad", na: ["Je blijft op het pad. Verstandig. Je denkt er de rest van de dag aan."] },
    },
  },
  vrienden: {
    in: ["dorp", "kust", "hoogland", "rijn"], wie: "vluchter", titel: "TWEE IN ÉÉN MANTEL",
    tekst: ["Onder een brug zitten een Romein en een Bataaf, samen onder één mantel. Allebei weggelopen.", "\"Wij moesten elkaar doden,\" zegt de een. \"Dat vonden we onzin,\" zegt de ander."],
    opties: {
      verberg: { tekst: "Wijs ze een veilige weg", schuif: -3, na: ["Je tekent de weg in de modder. Zij geven je de helft van hun kaas. Het was al een halve kaas."], wond: -0.2 },
      meld: { tekst: "Meld ze bij de wacht", schuif: 4, goud: 3, na: ["De wacht betaalt per hoofd. Twee hoofden.", "De mantel blijft onder de brug liggen."] },
    },
  },
  duif: {
    in: ["hoogland", "rijn", "colonia"], titel: "EEN POSTDUIF",
    tekst: ["Een duif valt voor je voeten. Ze is niet gewond, alleen heel moe. Aan haar poot zit een briefje.", "Op het zegel staat de letter C."],
    opties: {
      lees: { tekst: "Lees het briefje", na: ["\"De Bataaf slaapt slecht en vertrouwt iedereen. Stuur meer geld.\" Er staat geen naam onder.", "Je telt in gedachten wie er bij je vuur zitten. En daarna wat er in het zakje aan de andere poot zit."], goud: 2 },
      verander: { tekst: "Schrijf er iets anders op", schuif: -2, na: ["\"De Bataaf is drie meter lang, slaapt nooit en eet spionnen.\" Je bindt het weer vast.", "Een week later kijkt een wacht heel lang omhoog, en dan pas naar jou."] },
      laat: { tekst: "Geef haar water en laat haar gaan", schuif: 2, na: ["Ze drinkt, schudt zich uit en vliegt naar het zuiden. Rome krijgt zijn post."] },
    },
  },
  kar: {
    in: ["noviomagus", "dorp", "colonia", "vetera"], wie: "voerman", titel: "VAST IN DE MODDER",
    tekst: ["Een kar met kruiken zit tot de as in de modder. De voerman zit erop en kijkt naar de lucht.", "\"Ik wacht tot het droog wordt.\" Het regent."],
    opties: {
      duw: { tekst: "Duw hem eruit", wond: 0.1, drank: 1, goud: 1, na: ["Je duwt, je glijdt uit, je duwt weer. De kar schiet los. Jij niet.", "\"Hier, voor de moeite. En voor je laarzen.\""] },
      pak: { tekst: "Pak een kruik als hij omhoog kijkt", kans: 0.55, drank: 2, na: ["Hij kijkt nog steeds naar de lucht. Jij bent al weg."], mis: { val: true, na: ["\"Ik kijk naar de lucht,\" zegt hij. \"Mijn broer kijkt naar de kar.\""] } },
      door: { tekst: "Wens hem droog weer", na: ["\"Dank je. Dat is precies wat ik nodig heb.\" Hij meent het."] },
    },
  },
};
