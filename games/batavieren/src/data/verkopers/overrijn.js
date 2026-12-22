// De verkopers van het Hoogland, over de Rijn, Colonia en Vetera. Velden: data/winkels.js.
import { mens } from "./mens.js";

export const OVERRIJNVERKOPERS = {
  grimbold: {
    ...mens("Grimbold IJzeroog", "Sammy", [4, 0, 2, 2], ["manen", "#8a4a24"], "lang", { boven: ["bloot"], onder: ["broek", "#3a3a3a"], schoenen: "laarzen", pantser: "leer:berg", armen: "armstukken:berg", wapen: "hamer:berg" }, { teken: "ooglap" }),
    welkom: ["Binnen of buiten, maar doe die deur dicht!", "Staal. Geen ijzer. Zeg nog eens ijzer en ik huil.", "Luister. Tik. Hoor je dat? Zo klinkt goed.", "Eén oog verloor ik aan een vonk. Het andere ziet nu dubbel zo goed.", "De berg geeft het erts, ik geef het een karakter. Meestal een slecht."],
    niks: ["Je komt alleen voor het vuur, hè? Iedereen komt voor het vuur.", "Weer niks. Blaas dan in elk geval even op de kolen.", "Staal wacht niet. Nou ja, eigenlijk wel."],
    gekocht: ["Behandel het goed. Het is familie.", "Harder dan de kop van mijn schoonvader. En dat wil wat zeggen.", "Mooi. Dat overleeft jou, en je kleinkinderen."],
    duur: ["Weet je hoe diep ik daarvoor moest graven? Nee dus.", "Daarvoor krijg je het handvat. Zonder de rest."],
    dag: ["Deur dicht!", "Val niet. En als je valt, val dan op je schild."],
  },
  frida: {
    ...mens("Frida Bontjas", "Joyce", [1, 1, 2, 0], ["vlechten", "#c9a040"], "geen", { boven: ["lang", "#b8323a", "#e4dcc6"], onder: ["jurk", "#5a2a2a"], schoenen: "laarzen", mantel: "vel", sieraad: "torques" }),
    welkom: ["Oh, je bent blauw! Kom bij het vuur. Kom, kom.", "Vos, wolf of beer? Beer is het warmst. Vos is het mooist.", "Hier trekken we alles tegelijk aan. Dan heet het laagjes.", "Voel je nog je tenen? Nee? Dan beginnen we daar.", "Ik verkoop geen dunne dingen. Uit principe."],
    niks: ["Goed. Dan bibber je maar gezellig verder.", "Je tanden klapperen nee, maar je ogen zeggen ja.", "Blijf dan nog even zitten. Het vuur is gratis."],
    gekocht: ["Zo. Nu kun je in een sneeuwhoop slapen. Doe het niet.", "Wat knus! Je lijkt wel een heel boze teddy.", "Met de haren naar binnen, hè. Dat vergeten ze altijd."],
    duur: ["Lieverd, die wolf gaf hem ook niet zomaar weg.", "Nog niet genoeg. Hier, neem een kruik mee. Leen je."],
    dag: ["Muts op! Ja, ook jij.", "Dag schat. Blijf bewegen."],
  },
  wieland: {
    ...mens("Wieland de Runensmid", "Sem", [2, 2, 0, 2], ["lang", "#e4e0d8"], "vlecht", { boven: ["mouwloos", "#2f3a5a", "#9fc8e8"], onder: ["broek", "#2e2a34"], schoenen: "laarzen", pantser: "leer:runen", armen: "armstukken:runen", wapen: "hamer:runen" }, { teken: "strepen" }),
    welkom: ["Het vuur is blauw. Vraag niet waarom. Ik vroeg het één keer.", "Elke rune is een belofte. Breek hem niet, dan breekt hij jou ook niet.", "Een zwaard kiest zijn man. Jij wordt al de hele tijd bekeken.", "Rome koopt niet bij mij. Rome durft niet naar binnen.", "Ssst. Dat schild slaapt."],
    niks: ["Geduld. Jouw wapen is misschien nog niet geboren.", "Je hand ging er wel naartoe. Ik zag het.", "Niks? De runen zeiden al zoiets."],
    gekocht: ["Het zong toen je het pakte. Hoorde je dat ook?", "Zeg het 's avonds welterusten. Niet lachen. Doe het.", "Nu ben je met zijn tweeën."],
    duur: ["Goud is niet alles. Maar het is wel het begin.", "Kom terug als je beurs zwaarder is dan je twijfel."],
    dag: ["Ga. Het bos weet dat je bij mij was.", "Als het blad gloeit: bukken."],
  },
  swanhilde: {
    ...mens("Swanhilde", "Daantje", [1, 1, 0, 0], ["lang", "#8a5a30"], "geen", { boven: ["lang", "#2f5a3a", "#d9b44a"], onder: ["jurk", "#2a3a2a"], schoenen: "blootsvoets", mantel: "vel", sieraad: "beide" }),
    welkom: ["Jij bent die Romein die geen Romein is. Welkom, denk ik.", "Alles wat je hier ziet, liep vroeger zelf rond.", "Zachte schoenen. Je loopt als een os, weet je dat?", "Groen of bruin. Rood ziet hier alleen iemand die dood wil.", "Mijn broer staat buiten in een boom. Zwaai maar even."],
    niks: ["Prima. Het bos vraagt ook nooit of je iets koopt.", "Mijn broer in de boom schudt zijn hoofd.", "Je blijft wel erg lang naar die beer kijken. Hij kijkt terug."],
    gekocht: ["Nu ruik je tenminste goed.", "Mooi. Van een afstand ben je nu een struik.", "Die beviel de beer ook altijd."],
    duur: ["Minder kan niet. Ik moest er een wolf voor overtuigen.", "Heb je geen barnsteen? Jammer. Dan niet."],
    dag: ["Ga stil. Nee, stiller.", "Als je mijn broer hoort fluiten: liggen."],
  },
  argentus: {
    ...mens("Argentus Magnus", "De Snackkoning", [4, 1, 2, 1], ["romeins", "#1e1a18"], "sik", { boven: ["tuniek", "#e4dcc6", "#6a3f8a"], onder: ["rok", "#6a3f8a"], schoenen: "sandalen", mantel: ["mantel", "#6a3f8a"], sieraad: "beide", wapen: "gladius:zilver" }),
    welkom: ["Zie! Aanschouw! Zilver, staal, en ikzelf erachter.", "Ah, de prefect. Ik had de rode loper al uit. De witte is in de was.", "Bij mij koopt u geen zwaard. Bij mij koopt u een intrede.", "Raak de leeuwen niet aan. Ze zijn van marmer, maar ze zijn gevoelig.", "Drie senatoren wilden dit schild. Ik zei: het wacht op iemand."],
    niks: ["Niets? De stilte doet mij pijn. Hier.", "Kijken is ook een kunst. U bent er heel goed in.", "Dan ween ik vanavond weer. In zilver."],
    gekocht: ["Magnifiek! Ik applaudisseer voor ons beiden.", "Rome zal opkijken. Rome zal knipperen.", "Draag het hoog. Vooral als u langs mijn concurrent loopt."],
    duur: ["Mijn beste, dit is een prijs, geen voorstel.", "Uw smaak is rijker dan uw beurs. Dat siert u."],
    dag: ["Ga heen, en glim!", "Vaarwel. Vertel het verder. Luid."],
  },
  domitia: {
    ...mens("Domitia Purpura", "Ariël", [6, 1, 1, 0], ["knot", "#1a1614"], "geen", { boven: ["tuniek", "#6a3f8a", "#e8b830"], onder: ["jurk", "#6a3f8a"], schoenen: "sandalen", mantel: ["mantel", "#b8323a"], sieraad: "beide" }),
    welkom: ["Draai je eens om. Hm. Ja. Er is hoop.", "Purper is geen kleur, schat. Het is een mening.", "De vrouw van de stadhouder koopt hier ook. Dat heb je niet van mij.", "Ik hoor alles in deze winkel. Wat wil jij graag dat ik hoor?", "Zijde. Niet met die handen."],
    niks: ["Je hoeft niet te kopen. Je hoeft er ook niet zo uit te zien.", "Ik schrijf wel op dat je er was. Meer niet.", "Weer niets. Calvus koopt ook nooit iets. Denk daar eens over na."],
    gekocht: ["Nu fluisteren ze over je. Eindelijk om de goede reden.", "Precies goed. Net iets te duur, zoals het hoort.", "Loop langzaam. Dan valt hij mooier."],
    duur: ["Oh. Oei. Zullen we doen alsof je dit niet vroeg?", "Voor dat bedrag mag je eraan ruiken."],
    dag: ["Dag schat. Rug recht.", "En drink niets bij Venenus."],
  },
  aurelius: {
    ...mens("Aurelius Faber", "Broeder Frituur", [3, 2, 1, 2], ["kort", "#b8b4ae"], "kort", { boven: ["tuniek", "#8a1e24", "#e8b830"], onder: ["lendendoek", "#c9b48e"], schoenen: "laarzen", pantser: "leer:goud", armen: "manica:goud", wapen: "hamer:goud" }),
    welkom: ["Welkom, prefect. Morgen wordt er gevochten. Vandaag wordt er gekozen.", "Ik smeed al veertig jaar voor generaals. De meesten kwamen terug.", "Goud beschermt niet. Wat eronder zit, dat beschermt.", "Leg je hand op het blad. Voel je het? Ik ook niet meer. Eelt.", "Er is hier stilte bij het kiezen. Dank je."],
    niks: ["Goed. Een man moet weten wat hij al heeft.", "Kom terug vóór de hoorn klinkt. Daarna ben ik dicht.", "Niets nodig. Dat zei de vorige ook. Laat maar."],
    gekocht: ["Moge het werkeloos aan de muur hangen, na morgen.", "Draag het waardig. En bukken mag ook.", "Mijn beste werk. Dat zeg ik nooit twee keer."],
    duur: ["Dit is voor generaals, prefect. Bijna, dus.", "Het goud erop is al meer dan dat."],
    dag: ["Ga. Kom terug. In die volgorde.", "De goden kijken morgen. Sta er mooi op."],
  },
  valeria: {
    ...mens("Valeria Triumfa", "Emma", [4, 1, 0, 0], ["vlechtkroon", "#5a3a24"], "geen", { boven: ["tuniek", "#e4dcc6", "#e8b830"], onder: ["jurk", "#b8323a"], schoenen: "sandalen", mantel: ["mantel", "#e8b830"], sieraad: "beide" }),
    welkom: ["Als je morgen wint, moet je er wel op gekleed zijn.", "Ik doe alleen triomfen. En een enkele begrafenis.", "Armen omhoog. Ik meet je, voor het standbeeld.", "Rood voor de generaal, wit voor de goden, goud voor mij.", "Calvus heeft al een triomfmantel besteld. Vóór de slag. Tja."],
    niks: ["Dan win je maar in je oude tuniek. Ook dat is geschiedenis.", "Weer niets? De beeldhouwer zal je broek nadoen, hoor.", "Bijgelovig zeker. Snap ik."],
    gekocht: ["Perfect! Zo kom je op een munt.", "Niet zitten. Niet eten. Niet ademen. Prachtig.", "Die van Calvus is trouwens een maat te groot. Voor hem."],
    duur: ["Een triomf kost geld, prefect. Vooral die van jou.", "Win eerst even. Dan praten we verder."],
    dag: ["Succes morgen! Geen bloed op het wit.", "Kom heel terug. Ik kan alles naaien, maar niet jou."],
  },
};
