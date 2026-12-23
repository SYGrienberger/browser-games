// De vondsten van gebied 7 en 8: het Hoogland en over de Rijn. De velden: zie bouw.js.
import { vondst, stat, doet } from "./bouw.js";

export const OOST = [
  vondst("hoogland", 7, {
    set: { id: "berghart", naam: "Kinderen van de Berg", stof: "berghart", verf: ["#7a94b0", "#f0f4f8", "kruis"], tekst: "Ze zeggen dat de berg ooit mensen wilde maken. Deze heeft hij eerst aangekleed.", bonus: {
      2: { aanpassingen: [stat("hp", 6)] }, 4: { aanpassingen: [{ stat: "slijt", maal: 0.75 }, stat("kracht", 1)] }, 6: { mods: "steenhuid" }, 8: { mods: "vrieskou onderstroom" } } },
    stukken: {
      wapen: ["knots-B", "Lawine", "Je begint rustig. Daarna is er geen houden meer aan.", "scherp vrieskou"],
      schild: ["schild-B", "Plaat van de Gletsjer", "Hij smelt nooit. In de zomer lenen ze hem voor de melk.", "taai doornen"],
      helm: ["helm-B", "Kop van de Steenbok", "Voor wie liever eerst stoot en dan pas vraagt.", "taai gehard"],
      pantser: ["borst-B", "Ribben van de Berg", "Negen platen grijs staal. De berg heeft er zelf twaalf.", "gehard taai"],
      armen: ["armen-B", "Rotsarmen", "Je tilt een kei op alsof het een kleinere kei is.", "woest gehard"],
      benen: ["benen-B", "Pijlers", "Wat hierop staat, valt niet om.", "taai gehard"],
      mantel: ["", "Sneeuwvel", "Van een beer die niemand ooit zag, omdat hij wit was.", "taai adem", { id: "vel" }],
      sieraad: ["", "IJsringen", "Koud om je polsen. Je went eraan. Na een jaar of twee.", "taai ontzag", { id: "armbanden" }],
    },
    los: [
      ["gemsoog", "afstand", "kruisboog", "Gemsoog", "Hij kijkt al waar jij nog zoekt.", "zuiver=6 scherprechter"],
      ["mijnlicht", "wapen", "bijl-C", "Mijnlicht", "Een houweel dat blauw oplicht bij kou, gevaar en soep.", "scherp vlug"],
      ["bergkruipers", "schoenen", "", "Bergkruipers", "Met spijkers in de zool. Niet binnen dragen, zegt Gunna.", "adem=9 vlug"],
    ],
    legende: ["donarsoog", "wapen", "knots-B", "Het Oog van Donar", "Een splinter van de echte hamer. Hij is niet zwaar. Hij doet alleen alsof, tegen anderen.", "bliksem=60 woest donder", { stof: "runen" }],
  }),
  vondst("rijn", 8, {
    set: { id: "runenzang", naam: "De Runenzang", stof: "nacht", verf: ["#34305e", "#a88aff", "ring"], tekst: "Acht runen, acht stukken. Leg ze bij elkaar en je hoort iemand neuriën.", bonus: {
      2: { aanpassingen: [stat("beh", 1)] }, 4: { aanpassingen: [doet("vaardigheid", { schade: 1.06 }), doet("snel", { kans: 0.03 })] }, 6: { mods: "bliksem=15" }, 8: { mods: "levensdief=2" } } },
    stukken: {
      wapen: ["speer-A", "Eerste Rune: Speer", "Eén kras, en hij weet waar hij heen moet.", "scherp vlug"],
      schild: ["schild-C", "Tweede Rune: Schild", "Klein, maar de rune erop is groot.", "taai vlug"],
      helm: ["helm-A", "Derde Rune: Helm", "Je hoort dingen net voordat ze gebeuren. Vooral takken.", "taai ontzag"],
      pantser: ["borst-A", "Vierde Rune: Borst", "Hij slaat mee met je hart, een halve tel later.", "gehard taai"],
      armen: ["armen-A", "Vijfde Rune: Hand", "Je kunt opeens mooi schrijven. Alleen niet lezen wat er staat.", "woest gehard"],
      benen: ["benen-A", "Zesde Rune: Voet", "Je laat geen sporen achter. Je moeder zou trots zijn.", "taai adem"],
      mantel: ["", "Zevende Rune: Nacht", "Er zitten sterren in. Tel ze niet, het worden er meer.", "adem vlug", { kleur: "#26264a" }],
      sieraad: ["", "Achtste Rune: Stem", "Niemand weet hoe je hem uitspreekt. Dat is maar goed ook.", "ontzag taai", { id: "torques" }],
    },
    los: [
      ["wolvenmaan", "wapen", "zwaard-B", "Wolvenmaan", "Bij volle maan weegt hij niets. Bij nieuwe maan ook niet, maar dan zie je het niet.", "scherp ritme"],
      ["taxusdood", "afstand", "boog", "Boog van de Oude Taxus", "De boom was duizend jaar oud en had nog een appeltje te schillen.", "koker scherprechter"],
      ["mistbroek", "onder", "", "Broek van de Boswachter", "Niemand zag hem ooit. Alleen zijn broek hing soms aan de lijn.", "vlug adem=8"],
    ],
    legende: ["wodansoog", "helm", "helm-B", "Wodans Oog", "Hij gaf een oog voor alle wijsheid van de wereld. Dit is de helm met het gat.", "scherprechter=30 vlug=2 taai=22", { stof: "runen" }],
  }),
];
