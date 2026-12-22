// De verkopers van de Venen, het brandende dorp en de Kust. Velden: data/winkels.js.
import { mens } from "./mens.js";

export const NOORDVERKOPERS = {
  radbod: {
    ...mens("Radbod Turfhand", "Ome Henk", [5, 1, 2, 2], ["kalend", "#8a8478"], "ruig", { boven: ["mouwloos", "#4a4a3a", "#2e2a24"], onder: ["broek", "#3a3226"], schoenen: "laarzen", pantser: "leer:veen", wapen: "hamer:veen" }),
    welkom: ["Voeten vegen. Nee, laat ook maar. Het heeft hier geen zin.", "Zwart ijzer, zo uit het veen. Lelijk, maar het liegt niet.", "Hou je stevig vast. De vloer zakt vandaag iets naar links.", "Jij weer. Je bent nog niet gezonken. Knap.", "Dit ijzer lag er al toen de Romeinen nog geiten hoedden."],
    niks: ["Kijken maakt niet droog, jongen.", "Weer niks. Zelfs de kikkers kopen meer.", "Blijf niet te lang op die plank staan. Echt niet."],
    gekocht: ["Goeie. Die roest pas als jij allang dood bent.", "Neem mee. Laat hem niet vallen, dan is hij weg.", "Moerasijzer drinkt gif als water. Onthoud dat."],
    duur: ["Daar moet je nog wat Romeinen voor redden. Of kikkers.", "Te weinig. Ik ben oud, niet gek."],
    dag: ["Loop op de planken. Alleen op de planken.", "Zie je een lichtje? Niet zwaaien."],
  },
  aafke: {
    ...mens("Aafke Vilt", "Ruth", [1, 0, 1, 0], ["vlechtkroon", "#8a5a30"], "geen", { boven: ["lang", "#5f6f4a", "#c9b48e"], onder: ["jurk", "#4a4030"], schoenen: "windsels", mantel: ["mantel", "#6a5a3a"] }),
    welkom: ["Kom erin, uit die mist! Je ziet eruit als een natte hond.", "Alles hier is waterdicht. Behalve het dak.", "Droge sokken heb ik ook. Voor vrienden.", "Voel eens. Vilt. Zeven dagen stampen, met zang erbij.", "Ga zitten, dan wring ik je mantel even uit."],
    niks: ["Je hoeft niks te kopen. Maar je druppelt wel op mijn stof.", "Alleen schuilen? Dat mag ook, hoor.", "Weer met natte voeten weg. Ik kan het niet aanzien."],
    gekocht: ["Daar blijf je droog in. Van boven dan.", "Die kleur zie je in de mist niet. Dat is de bedoeling.", "Mooi! En hang hem te drogen, hè. Beloof het."],
    duur: ["Ach, dat red je nog niet. Kom terug na het volgende gevecht.", "Zoveel schapen, zoveel munten. Ik kan er niks aan doen."],
    dag: ["Voorzichtig, hè? Ze vinden alleen altijd je linkerschoen.", "Dag lieverd. Blijf droog."],
  },
  tessel: {
    ...mens("Tessel Vonk", "Martine", [3, 1, 0, 1], ["opgeschoren", "#c0581e"], "geen", { boven: ["mouwloos", "#4a3a34", "#c0581e"], onder: ["broek", "#2e2a24"], schoenen: "laarzen", pantser: "leer:brand", wapen: "hamer:brand" }),
    welkom: ["Het leger heeft de halve smidse hierheen gesleept. Ik zat er toevallig in.", "Alles wat hier hangt, is van één man. Hartwig. Hij leerde mij alles.", "Kijk rustig. Er is al genoeg haast geweest vandaag.", "Ik verkoop aan soldaten. Liever aan jou dan aan die anderen.", "Pas op, die is nog warm. Die daar ook."],
    niks: ["Snap ik. Het voelt raar, kopen terwijl het brandt.", "Neem je tijd. Zijn werk loopt niet weg.", "Weer niks? Hij zou zeggen: goed gekeken is half gesmeed."],
    gekocht: ["Hij zou trots zijn. Vraag maar niet waarom ik dat denk.", "Zorg er goed voor. Er komt er geen een meer bij.", "Goed ijzer buigt, zei hij altijd. En dan komt het terug."],
    duur: ["Voor minder doe ik het niet. Dat zou hij ook niet doen.", "Nog even sparen. Ik leg hem achter de balk."],
    dag: ["Dag. Je loopt trouwens precies zoals hij.", "Kom terug. Er zijn er vandaag al genoeg weggegaan."],
  },
  berthe: {
    ...mens("Berthe van de Kar", "Marleen", [2, 0, 2, 0], ["knot", "#b8b4ae"], "geen", { boven: ["lang", "#8a7a3a", "#5a3a24"], onder: ["jurk", "#5a4a3a"], schoenen: "windsels", mantel: ["mantel", "#3a3a4a"] }),
    welkom: ["Ik had een huis vol wol. Nu heb ik een kar vol wol.", "Kom maar, jongen. Een mens moet toch kleren aan.", "Dit patroon is van ons dorp. Straks kent niemand het meer. Koop er een.", "Ze zeiden: neem mee wat je lief is. Dus ik nam de weefstoel.", "Ben jij niet… Nee. Laat maar. Ogen van een oude vrouw."],
    niks: ["Geeft niks. Aan een oud mens hoef je niets te bewijzen.", "Weer niks. Pak dan in elk geval een appel.", "Je kijkt alsof je die stof kent."],
    gekocht: ["Zo. Nu loopt er weer iemand rond in onze kleuren.", "Die had mijn zoon moeten passen. Hij staat jou goed.", "Dank je. Daar bouw ik een deur van. Eerst een deur."],
    duur: ["Ik gaf het je graag. Maar ik moet een dak kopen.", "Dat is te weinig, jongen. Dat weet jij ook."],
    dag: ["Dag jongen. Eet iets.", "Ga maar. Ik blijf hier staan tot ze klaar zijn met branden."],
  },
  fokke: {
    ...mens("Fokke Ankerhand", "Dirk", [3, 2, 2, 2], ["kaal", "#d9a441"], "tweevlecht", { boven: ["bloot"], onder: ["broek", "#2f4a5a"], schoenen: "laarzen", pantser: "leer:zee", sieraad: "armbanden", wapen: "hamer:zee" }, { teken: "oorring" }),
    welkom: ["Ahoi! Alles hier is gevonden. Op andermans schip, maar toch: gevonden.", "Kijk uit voor dat anker. Ik struikel er elke dag over.", "Teer, vet en geduld. Zo blijft het zout buiten.", "Een landrot met smaak! Kom binnen, kom binnen.", "Deze harpoen miste een walvis. Hij schaamt zich er nog voor."],
    niks: ["Je hebt meer kijkgeld dan zakgeld, hè?", "Niks? Dan spoel je maar weer aan als je wat weet.", "Zelfs de meeuwen nemen hier meer mee."],
    gekocht: ["Verkocht! Vertel de vorige eigenaar maar niets.", "Die haalt de overkant. Jij ook, met die in je hand.", "Goeie vangst!"],
    duur: ["Met dat beetje koop je hier een halve haring.", "Te licht, je beurs. Die waait zo weg."],
    dag: ["Goeie wind! En pas op voor Sextus, die tikt op de weegschaal.", "Tot het volgende tij."],
  },
  nynke: {
    ...mens("Nynke Zeilnaald", "Noa", [2, 1, 0, 0], ["warrig", "#e8c060"], "geen", { boven: ["lang", "#e4dcc6", "#2f5d8a"], onder: ["broek", "#2f5d8a"], schoenen: "blootsvoets", mantel: ["mantel", "#b8323a"], sieraad: "armbanden" }),
    welkom: ["Hoi! Dit was gisteren nog een zeil. Nu is het een broek.", "Zout, zon en zeil. Meer heb je niet nodig. En een mantel.", "Oh, die mantel van jou is echt voor binnenland.", "Barnsteen, vanochtend gevonden! Er zit een mug in. Hij heet Harm.", "Blauw maakt je ogen blauwer. Echt. Vraag maar aan Harm."],
    niks: ["Geen probleem. De zee komt ook elke dag kijken.", "Weer niks? Harm is teleurgesteld.", "Je mag best iets passen, hoor. Ik kijk naar de boten."],
    gekocht: ["Zie je wel! Nu lijk je op iemand die kan zwemmen.", "Staat je super. Echt. De wind vindt het ook.", "Dubbel gestikt. Dat houdt een storm uit."],
    duur: ["Oei. Dat is meer dan je hebt. Zal ik wachten?", "Ik ruil ook, maar niet voor stenen. Die heb ik al."],
    dag: ["Doei! Niet op de kwallen staan.", "Kom terug als het waait. Het waait altijd."],
  },
};
