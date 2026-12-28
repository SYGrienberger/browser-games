// Per gebied: welke modellen daar horen (uitleg: ../stijlen.js).
const ROMEINS = { galea: "dwarskam", scutum: "legioensscutum", tuniek: "soldatentuniek" };
export const STREEK = {
  woud: {
    helm: ["kap", "wolf", "viltmuts"], borst: ["leer", "beslagleer", "wambuis"], armen: ["armstukken", "botring", "wattenmouw"], benen: ["beenkappen", "bontlaars", "wattenbroek"], schild: ["rond", "plankenschild", "huidschild"],
    boven: { lang: "jagershemd", mouwloos: "vachtvest" }, onder: { broek: "veterbroek", rok: "franjerok" }, schoenen: { windsels: "bastschoen", laarzen: "bontsok" }, mantel: { mantel: "bladermantel", vel: "vel" }, sieraad: { torques: ["tandketting", "verenketting"] },
    afstand: {}, mens: { leer: "beslagleer", manica: "botring" },
  },
  noviomagus: {
    helm: ["brons", "galea", "wattenkap"], borst: ["malien", "lorica", "subarmalis"], armen: ["bronsarm", "manica", "linnenmouw"], benen: ["koperscheen", "ocreae", "kruiswindsel"], schild: ["clipeus", "scutum", "parma"],
    boven: { tuniek: "clavus" }, onder: { lendendoek: "plooirok" }, schoenen: { laarzen: "calceus" }, mantel: { mantel: "paenula" }, sieraad: { torques: "torques", amulet: "bulla" },
    afstand: {}, mens: { schubben: "schubben", leer: "leer" },
  },
  castellum: {
    speer: ["hasta", "ever", "loodpilum"], zwaard: ["gladius", "spatha", "pugio"], knots: ["bandknots", "stormram", "spijkerknots"], bijl: ["dolabra", "legerdolabra", "francisca"],
    helm: ["hulpshelm", "dwarskam", "bontklep"], borst: ["hulpmalien", "legioenslorica", "thoracomachus"], armen: ["leermanica", "legioensmanica", "voermouw"], benen: ["leerocrea", "legioensocrea", "voerbroek"], schild: ["hulpclipeus", "legioensscutum", "ruiterparma"],
    boven: { tuniek: "soldatentuniek" }, onder: { broek: "kniebroek" }, schoenen: { sandalen: "caliga", laarzen: "marslaars" }, mantel: { mantel: "sagum" }, sieraad: { torques: "phalerae", amulet: "penning" },
    afstand: { boog: "composietboog", kruisboog: "arcuballista", slinger: "balearenslinger" }, mens: { leer: "beslagleer", seax: "seax" },
  },
  venen: {
    speer: ["veenpiek", "moerasspriet", "aalspeer"], zwaard: ["veenzwaard", "zaagzwaard", "rietmes"], knots: ["wortelknots", "stronkhamer", "veenvleugel"], bijl: ["baardbijl", "turfbijl", "kaakbijl"],
    helm: ["kuiphelm", "reigerhelm", "mosmuts"], borst: ["rietmalien", "moeraslorica", "viltjak"], armen: ["rietarm", "veenmanica", "viltmouw"], benen: ["lieslaars", "houtocrea", "viltkap"], schild: ["rietschild", "veenscutum", "waterlelie"],
    boven: { lang: "veenkiel", mouwloos: "rietponcho" }, onder: { broek: "waadbroek", rok: "rietrok" }, schoenen: { laarzen: "moeraslaars" }, mantel: { mantel: ["mosmantel", "rietmantel"] }, sieraad: { torques: "kralen", amulet: "slakkenhuis" },
    afstand: { boog: "rietboog", kruisboog: "veenkruisboog" }, mens: ROMEINS,
  },
  dorp: {
    speer: ["hartwigspeer", "rookspies", "priem"], zwaard: ["hartwigzwaard", "brandzwaard", "smidsdolk"], knots: ["smeedhamer", "aambeeldhamer", "vuurkorf"], bijl: ["gatbijl", "brandbijl", "klopbijl"],
    helm: ["hartwighelm", "ketelhelm", "smidskap"], borst: ["hartwigmalien", "smidsplaten", "smidsschort"], armen: ["smidshand", "ketelarm", "wolarm"], benen: ["smidslaars", "ketelscheen", "wolwindsel"], schild: ["hartwigschild", "staldeur", "ketel"],
    boven: { lang: "ruithemd", tuniek: "smidshemd" }, onder: { broek: "lapjesbroek", ruit: "ruit" }, schoenen: { laarzen: ["klomp", "werkschoen"] }, mantel: { mantel: ["ruitmantel", "smidsmantel"] }, sieraad: { torques: "torques", armbanden: "sleutelbos" },
    afstand: { boog: "jachtboog", kruisboog: "smidskruisboog" }, mens: { ...ROMEINS, lorica: "legioenslorica" },
  },
  kust: {
    speer: ["harpoenspeer", "walvisspeer", "drietand"], zwaard: ["sabel", "kapzwaard", "kromdolk"], knots: ["anker", "scheepshamer", "roeispaan"], bijl: ["enterbijl", "timmerbijl", "vinbijl"],
    helm: ["vinhelm", "hoornhelm", "hoofddoek"], borst: ["visschubben", "zeelorica", "robbenwambuis"], armen: ["schubarm", "touwmanica", "zeilmouw"], benen: ["schubbroek", "vinocrea", "zeilbroek"], schild: ["scheepsschild", "boegschild", "schelp"],
    boven: { lang: "zeemanshemd", mouwloos: "nethemd" }, onder: { broek: "matrozenbroek", rok: "touwrok" }, schoenen: { windsels: "touwschoen", sandalen: "touwschoen", laarzen: "kaplaars" }, mantel: { mantel: ["zeilmantel", "netmantel"] }, sieraad: { torques: ["barnsteen", "schelpketting"], amulet: "ankerhanger" },
    afstand: { boog: "zeeboog", kruisboog: "scheepskruisboog" }, mens: { tuniek: "soldatentuniek" },
  },
  hoogland: {
    speer: ["bergspeer", "berenspriet", "gemsspies"], zwaard: ["bergzwaard", "langzwaard", "jachtmes"], knots: ["rotsknots", "berghamer", "houweel"], bijl: ["sikkelbijl", "dubbelbijl", "ijsbijl"],
    helm: ["spitshelm", "berenkop", "bontmuts"], borst: ["bergmalien", "bergplaten", "bontwambuis"], armen: ["bergarm", "bergmanica", "bontmouw"], benen: ["berglaars", "bergocrea", "bontbroek"], schild: ["bergschild", "rotsscutum", "steenbokschild"],
    boven: { lang: ["kabeltrui", "schaapsjas"] }, onder: { broek: "schaapsbroek", rok: "kilt" }, schoenen: { laarzen: ["sneeuwschoen", "spijkerlaars"], windsels: "sneeuwschoen" }, mantel: { mantel: "gemsmantel", vel: "schapenvacht" }, sieraad: { torques: "berenklauw", amulet: "bergkristal" },
    afstand: { boog: "ramsboog", kruisboog: "gemskruisboog" }, mens: { ...ROMEINS, scutum: "rotsscutum" },
  },
  rijn: {
    speer: ["runenframea", "wodanspeer", "woudspeer"], zwaard: ["runenzwaard", "arminiuszwaard", "woudseax"], knots: ["runenknots", "donderhamer", "eikenknots"], bijl: ["runenbijl", "bliksembijl", "geweibijl"],
    helm: ["everhelm", "masker", "berenvelkap"], borst: ["runenmalien", "arminiuskuras", "woudwambuis"], armen: ["spiraalarm", "wodansarm", "woudmouw"], benen: ["runenlaars", "donarscheen", "woudwindsel"], schild: ["runenschild", "arminiusschild", "boomschijf"],
    boven: { lang: "runenhemd", mouwloos: "bladhemd" }, onder: { broek: "splitrok", rok: "bladrok" }, schoenen: { laarzen: "mocassin", windsels: "wortelschoen" }, mantel: { mantel: ["runenmantel", "ravenmantel"], vel: "vel" }, sieraad: { torques: "vlechtring", amulet: "runensteen" },
    afstand: { boog: "taxusboog", kruisboog: "runenkruisboog" }, mens: { tuniek: "soldatentuniek" },
  },
  colonia: {
    speer: ["zilverhasta", "ruiterlans", "contus"], zwaard: ["adelaarsgladius", "falcata", "driehoekdolk"], knots: ["morgenster", "vuisthamer", "kroonvleugel"], bijl: ["sierdolabra", "beulsbijl", "maanbijl"],
    helm: ["haarhelm", "praetorhelm", "linnenkap"], borst: ["zilverschubben", "praetorkuras", "linothorax"], armen: ["zilverarm", "galerus", "linnenmanica"], benen: ["zilverscheen", "ruiterocrea", "plooibroek"], schild: ["pelta", "praetorschild", "zilverparma"],
    boven: { lang: "dalmatica", mouwloos: "exomis" }, onder: { broek: "pofbroek" }, schoenen: { laarzen: ["rijlaars", "krulschoen"] }, mantel: { mantel: ["lacerna", "chlamys"] }, sieraad: { torques: "schakelketting", amulet: "camee" },
    afstand: { boog: "syrischeboog", kruisboog: "gastraphetes", slinger: "loodslinger" }, mens: { tuniek: "clavus" },
  },
  vetera: {
    speer: ["goudhasta", "vexillum", "marspilum"], zwaard: ["vleugelgladius", "generaalszwaard", "brutusdolk"], knots: ["leeuwenscepter", "zuilhamer", "vulkaanhamer"], bijl: ["fasces", "labrys", "adelaarsbijl"],
    helm: ["paardenstaart", "vleugelhelm", "lauwerkrans"], borst: ["goudschubben", "musculata", "goudsubarmalis"], armen: ["leeuwenarm", "verenmanica", "keizermouw"], benen: ["leeuwenscheen", "generaalsocrea", "purperwindsel"], schild: ["gorgoon", "keizerscutum", "leeuwenparma"],
    boven: { tuniek: "purpertuniek", lang: "palmata" }, onder: { broek: "galabroek", lendendoek: "zijderok" }, schoenen: { laarzen: "mulleus", sandalen: "vleugelschoen" }, mantel: { mantel: ["paludamentum", "adelaarsmantel"] }, sieraad: { torques: "zonnekraag", amulet: "adelaarshanger" },
    afstand: { boog: "vleugelboog", kruisboog: "handscorpio", slinger: "goudslinger" }, mens: {},
  },
};
