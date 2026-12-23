// Wie je onderweg overvalt en wat hij zegt, per gebied (data/hinderlaag.js kiest).
export const TITEL = { woud: "Struikrover", noviomagus: "Zakkensnijder", castellum: "Verlopen soldaat", venen: "Veenrover", dorp: "Plunderaar", kust: "Strandrover", hoogland: "Bergrover", rijn: "Woudloper", colonia: "Huurmoordenaar", vetera: "Aasgier van het slagveld" };
export const INTRO = {
  woud: [["De takken naast het pad bewegen. Er is geen wind.", "\"Je geld of je leven. Ik neem ze ook allebei.\""], ["Een boomstam ligt dwars over het pad. Dat is geen toeval.", "\"Ver van huis, vriend?\""], ["Achter je knapt een tak. Voor je ook.", "\"Niet rennen. Dat maakt mij alleen maar moe.\""]],
  noviomagus: [["De steeg wordt smaller. Iemand sluit de poort achter je.", "\"Mooie spullen. Die staan mij beter.\""], ["Een bedelaar staat op, en blijkt een kop groter dan jij.", "\"De tol is alles wat je hebt.\""], ["Je hoort sandalen die precies even snel lopen als jij.", "\"Jij bent toch die Bataaf uit de arena? Laat maar eens zien.\""]],
  castellum: [["Een soldaat zonder legioen stapt de weg op. Zijn helm is van iemand anders.", "\"Tol voor de keizer. De keizer, dat ben ik.\""], ["Er ligt een kar op zijn kant. Er kreunt iemand onder. Iets te overtuigend.", "\"Eindelijk. Ik lig hier al de hele ochtend voor.\""], ["Achter de struiken klinkt het geluid van ijzer. Iemand trekt heel langzaam een zwaard.", "\"Er zit een stempel op. Dat verkoopt goed, aan de overkant.\""]],
  venen: [["Een lichtje zwaait. Je loopt er níét heen. Dus komt het naar jou.", "\"Je werkt niet erg mee, hè?\""], ["De plank voor je ontbreekt. De plank achter je sinds kort ook.", "\"Tolbrug. Zonder brug.\""], ["Uit het riet steekt een hand. Dan een bijl.", "\"Niet schrikken. Alleen betalen.\""]],
  dorp: [["Iemand sleept een zak vol kandelaars over het pad. Hij ziet jou, en jouw spullen.", "\"Er kan nog wat bij.\""], ["Uit de rook komt iemand met een doek voor zijn mond.", "\"Jij komt ook iets halen? Ik was eerst.\""], ["Een kar zonder paard, een paard zonder kar, en een man met een mes.", "\"Help eens tillen. Nee? Dan til ik jou wel.\""]],
  kust: [["Achter het duin springt iemand op. Hij heeft er duidelijk lang gelegen: er zit zand in zijn oren.", "\"HA! Au. Mijn been slaapt. HA!\""], ["In het zand staat een pijl, met schelpen gelegd. Je volgt hem natuurlijk.", "\"Dat werkt nou altijd.\""], ["Een net valt over je heen. Het heeft een gat, precies jouw maat.", "\"Verdorie. Dan maar op de oude manier.\""]],
  hoogland: [["Er rolt een steen naar beneden. Dan nog een. Dan een man.", "\"Dat was niet de bedoeling. Maar nu ik er toch ben…\""], ["Op het smalste stuk van het pad staat iemand breed te zijn.", "\"Een van ons moet achteruit. Of omlaag.\""], ["Een geit staat op het pad. Achter de geit staat een rover.", "\"Zij leidt af. Ik doe de rest.\""]],
  rijn: [["Het bos wordt stil. Dan wordt één struik juist heel luid.", "\"Je staat op mijn grond, Romein. En op mijn voet.\""], ["Er steekt een speer in de boom naast je. Hij trilt nog.", "\"Dat was de waarschuwing. Ik heb er maar één van.\""], ["Je hoort gefluit in de bomen. Links. Rechts. Boven.", "\"Broertje, hij heeft mooie laarzen.\""]],
  colonia: [["Een man leest een lijstje, kijkt naar je gezicht, en weer naar het lijstje.", "\"Zonder baard getekend. Maar jij bent het wel.\""], ["Een draagstoel stopt naast je. Er stapt iemand uit met handschoenen.", "\"De groeten van een bewonderaar. Hij schrijft veel.\""], ["In een steeg liggen bloemen. Er zit een kaartje bij, met jouw naam en de datum van vandaag.", "\"Attent, hè?\""]],
  vetera: [["Iemand trekt laarzen uit bij een dode. Dan ziet hij de jouwe.", "\"Die zijn nog warm. Heerlijk.\""], ["Een vaandel beweegt, zonder wind. Er zit iemand onder.", "\"Ik hoor bij de winnaars. Wie wint er?\""], ["Tussen de palen kruipt een man met zes helmen aan een touw.", "\"Zeven brengt geluk.\""]],
};
// Overvallers die iets tegen jou hebben, omdat je te ver naar één kant leunt (wraakVan in data/hinderlaag.js).
export const WRAAK = {
  // je koos vaak voor Rome: je eigen volk is boos
  romein: {
    titel: "Bataaf met een rekening", namen: ["Wulfert", "Sidde", "Haddo", "Evert de Neef", "Liutger"],
    kleren: { boven: { id: "lang", kleur: "#3f8f46", trim: "#d9b44a" }, onder: { id: "ruit", kleur: "#6a5a3a" } },
    intro: [
      ["Iemand uit je eigen streek stapt het pad op. Hij groet niet.", "\"Mijn broer deed wat jij deed. Alleen kreeg hij er geen helm voor.\""],
      ["Op een boom hangt een tekening. Het is een hond met een helm op. Hij lijkt op jou.", "\"Zit, Romein.\""],
      ["Je hoort je eigen taal achter je. Dat was fijn, tot je verstond wat hij zei.", "\"Rome betaalt jou. Vandaag betaal jij mij.\""],
    ],
  },
  // je koos vaak voor je volk: Rome vertrouwt je niet
  germaan: {
    titel: "Romeinse patrouille", namen: ["Vibius", "Naso", "Crispinus", "Publius Pius", "Longus"],
    kleren: { boven: { id: "tuniek", kleur: "#b8323a", trim: "#e8b830" }, onder: { id: "lendendoek", kleur: "#e4dcc6" } },
    intro: [
      ["Een soldaat houdt je tegen. Hij heeft een lijst. Je naam is drie keer onderstreept.", "\"Even een paar vragen. Ik stel ze met dit.\""],
      ["Er staat een Romein midden op het pad. Hij kijkt naar je handen, niet naar je gezicht.", "\"Jij was bij die opstand. Niet zeggen. Ik zie het aan hoe je loopt.\""],
      ["Twee keer heb je omgekeken. De derde keer staat hij er.", "\"Zeg eens na: leve de keizer. Met een beetje gevoel graag.\""],
    ],
  },
};
// Wie je al eens versloeg en terugkomt (spel/vete.js): de eerste keer, de tweede keer, en daarna.
export const VETE = [
  ["Je kent die loop. Je kent ook die laars, van heel dichtbij.", "\"Jij leeft nog? Dan was ik niet klaar.\""],
  ["Iemand zit op een steen op je te wachten. Hij heeft brood bij zich. Hij zit er al even.", "\"Weer jij. Ik begin me hier thuis te voelen, op jou.\""],
  ["Hij groet je als een oude vriend. Dat is hij niet.", "\"Mijn vrouw vraagt al hoe het met je gaat. Slecht, zeg ik dan.\""],
];
