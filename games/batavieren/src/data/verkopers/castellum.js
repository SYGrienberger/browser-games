// De verkopers van Castellum: de wapenmeester (telt alles) en de kwartiermeester. Zie data/winkels.js.
export const LEGERVERKOPERS = {
  caldus: {
    naam: "Caldus de Wapenmeester", stem: "Thijs",
    look: {
      ch: { huid: 5, lengte: 1, buik: 2, schouders: 2 }, haar: { id: "kaal", kleur: "#5a3a24" }, baard: { id: "bakkebaarden" },
      boven: { id: "tuniek", kleur: "#8a3a3a", trim: "#c9b48e" }, onder: { id: "lendendoek", kleur: "#c9b48e" }, schoenen: { id: "laarzen" }, pantser: { id: "leer", stof: "ijzer" }, sieraad: { id: "armbanden" }, wapen: { id: "hamer", stof: "ijzer" },
    },
    welkom: ["Blijf achter de lijn. Alles wat hier ligt, is geteld. Twee keer.", "Gladius, hasta, pilum. Alles van ijzer, alles met stempel. Kwijt is betalen.", "Een Bataaf met ijzer. Vorig jaar hadden ze me daarvoor opgesloten. Kies maar wat uit.", "Er verdwijnen hier zwaarden. Niet dat ik iemand aankijk. Ik kijk toevallig jouw kant op.", "Dit is geen markt, rekruut. Hier wordt niet afgedongen. Hier wordt gesalueerd."],
    niks: ["Niks nodig? Dan klopt mijn telling nog. Mooi zo.", "Kijken mag. Aanraken kost een week latrines.", "Weer niks? Zelfs de dief heeft meer smaak."],
    gekocht: ["Getekend, gestempeld, geteld. Nu is het jouw probleem.", "Goed ijzer. Vet het elke avond in, anders roest het sneller dan jij marcheert.", "Eén eraf. Eindelijk eens een zwaard waarvan ik weet waar het gebleven is."],
    duur: ["Je soldij is al op tot de zomer. Kom terug met munten.", "Te duur voor een rekruut. Zelfs voor twee rekruten."],
    dag: ["Ingerukt. En doe de deur dicht, het tocht op mijn telling.", "Breng het heel terug. Of breng een heel goed verhaal."],
  },
  pullus: {
    naam: "Pullus de Kwartiermeester", stem: "Thomas",
    look: {
      ch: { huid: 2, lengte: 2, buik: 0, schouders: 0 }, haar: { id: "romeins", kleur: "#8a8478" }, baard: { id: "sik" },
      boven: { id: "lang", kleur: "#7a4a26", trim: "#e4dcc6" }, onder: { id: "rok", kleur: "#6a3f2a" }, schoenen: { id: "laarzen" }, mantel: { id: "mantel", kleur: "#8a1e24" }, wapen: { id: "geen" },
    },
    welkom: ["Maten heb ik twee: te groot en te klein. Zeg het maar.", "Rood of bruin. Vroeger was er ook blauw, maar dat bleek een vergissing.", "Een mantel is je bed, je tent en je doodskleed. Koop dus een goede.", "Ah, de Bataaf. Doe die ruitbroek maar weg, de paarden schrikken ervan.", "Schoenen met spijkers. Op marmer glijd je uit, in de modder blijf je staan."],
    niks: ["Van kijken slijt de stof niet. Ga gerust je gang.", "Alweer niks? Dan vries je maar volgens de regels.", "Zelfs de motten nemen hier meer mee dan jij."],
    gekocht: ["Past precies. Nou ja. Het past.", "Vouwen in drieën, nooit in vieren. In vieren is muiterij.", "Mooi. Nu lijk je op de andere vierduizend."],
    duur: ["Zoveel krijgt een rekruut niet in een maand. In twee ook niet.", "Op de pof? Dat woord kent het leger niet."],
    dag: ["Hou het droog. Ja, ik weet in welk land we zijn.", "Tot de volgende scheur."],
  },
};
