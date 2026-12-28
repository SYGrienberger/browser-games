// De vondsten van gebied 9 en 10: Colonia en Vetera. De velden: zie bouw.js.
import { vondst, stat, doet } from "./bouw.js";

export const ROME = [
  vondst("colonia", 9, {
    set: { id: "lijfwacht", naam: "De Stille Lijfwacht", stof: "maan", verf: ["#6a3f8a", "#f4f6ff", "half"], tekst: "Bataven bewaakten de keizer, omdat ze niemand kenden en niets vroegen.", bonus: {
      2: { aanpassingen: [stat("charisma", 3)] }, 4: { aanpassingen: [doet("snel", { kans: 0.03 })] }, 6: { mods: "tweedeadem" }, 8: { mods: "scherprechter" } } },
    stukken: {
      wapen: ["zwaard-A", "Zwaard zonder Schaduw", "De keizer heeft het één keer gezien. Dat was laat op de avond, en hij zei dankjewel.", "scherp vlug", { id: "spatha" }],
      schild: ["schild-B", "Schild voor een Ander", "Je draagt het voor iemand anders. Zo is het ook gemaakt: het hangt iets naar links.", "taai kaatser"],
      helm: ["helm-A", "Het Zwijgen", "Er zit geen gat bij de mond. Dat was de bedoeling.", "taai gehard"],
      pantser: ["borst-A", "Zilveren Huid", "Dun als stof en harder dan een belofte.", "gehard taai"],
      armen: ["armen-B", "Hand op de Schouder", "Zacht genoeg om iemand tegen te houden. Hard genoeg ook.", "gehard woest"],
      benen: ["benen-A", "Stappen in de Gang", "Je hoort ze pas als ze achter je staan.", "taai adem"],
      mantel: ["", "Mantel van de Drempel", "Hij stond elke nacht op dezelfde plek. De plek is er nog, een beetje uitgesleten.", "taai ontzag"],
      sieraad: ["", "Sleutels van het Paleis", "Eén past op de schatkamer. Welke, heeft hij niet verteld.", "ontzag taai"],
    },
    los: [
      ["senaatsdolk", "wapen", "zwaard-C", "Drieëntwintigste Steek", "Er waren er al tweeëntwintig. Iemand wilde zeker zijn.", "scherp beul", { id: "pugio" }],
      ["ruiterstorm", "afstand", "hoornboog", "Ruiterstorm", "Te paard mis je nooit, zeggen ze. Zonder paard valt het ook mee.", "zuiver koker"],
      ["toga", "boven", "", "Toga van een Dode Senator", "Er zitten wat gaten in. Van achteren, vooral.", "ontzag=2 taai", { kleur: "#f0ead8", trim: "#6a3f8a" }],
    ],
    legende: ["caesarswoord", "wapen", "zwaard-A", "Caesars Laatste Woord", "Er staat iets in het blad. Twee woorden, en dan een vraagteken.", "beul=20 scherp=2 levensdief", { stof: "goud" }],
  }),
  vondst("vetera", 10, {
    set: { id: "zegetocht", naam: "De Zegetocht", stof: "triomf", verf: ["#8a1e24", "#ffd24a", "zon"], tekst: "Eén dag lang ben je bijna een god. Achter je staat iemand die fluistert dat het niet zo is.", bonus: {
      2: { aanpassingen: [stat("hp", 10)] }, 4: { aanpassingen: [doet("aanval", { kost: 0.94 })] }, 6: { mods: "levensdief" }, 8: { mods: "triomf" } } },
    stukken: {
      wapen: ["zwaard-A", "Zwaard van de Zegetocht", "Voor de show, zei de smid. Daarna sleep hij hem toch maar.", "scherp vlug"],
      schild: ["schild-B", "Schild van de Zegetocht", "Alle steden die je won staan erop. Er is nog plek onderaan.", "taai adem"],
      helm: ["helm-A", "Kam van de Generaal", "Rood paardenhaar. Het paard kreeg een standbeeld.", "taai gehard", { id: "galea" }],
      pantser: ["borst-A", "Borst van de Zegetocht", "Zo glimmend dat de zon even opzij gaat.", "gehard taai", { id: "lorica" }],
      armen: ["armen-A", "Armen van de Wagenmenner", "Vier witte paarden, twee armen. Het ging net.", "woest gehard", { id: "manica" }],
      benen: ["benen-A", "Benen van Goud", "Je loopt niet meer. Je schrijdt.", "taai gehard", { id: "ocreae" }],
      mantel: ["", "Purperen Mantel", "Tienduizend slakken voor één mantel. De slakken vonden het minder feestelijk.", "taai ontzag", { kleur: "#6a1e4a" }],
      sieraad: ["", "Krans van Goudblad", "Hij weegt niets. Je hoofd wordt er toch zwaar van.", "ontzag taai"],
    },
    los: [
      ["lictorbijl", "wapen", "bijl-B", "Bijl uit de Bundel", "Zes stokken en een bijl. De stokken waren de waarschuwing.", "scherp ontzag"],
      ["scorpioensteek", "afstand", "kruisboog", "Scorpioensteek", "Hij stond op een muur, tot jij hem optilde. Nu staat hij waar jij staat.", "zuiver=6 koker"],
      ["triomflaarzen", "schoenen", "", "Laarzen van de Ereronde", "Rood, zoals alleen de winnaar ze draagt. Ze knellen, maar dat zie je niet.", "adem=12 ontzag=2"],
    ],
    legende: ["fluisteraar", "mantel", "", "De Fluisteraar", "Hij fluistert de hele dag dat je sterfelijk bent. In een gevecht zwijgt hij even.", "onverzettelijk triomf taai=30", { kleur: "#1e1a24" }],
  }),
];
