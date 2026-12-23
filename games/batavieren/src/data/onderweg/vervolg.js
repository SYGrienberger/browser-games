// Ontmoetingen die volgen op wat je eerder koos: onderweg (koos) of in het verhaal (save.keuzes). Vorm: data/onderweg.js.
export const VERVOLG = {
  marius: {
    in: ["venen", "dorp", "kust", "hoogland"], als: (save, koos) => koos("gewonde") === "help", wie: "soldaat", titel: "MARIUS LEEFT NOG",
    tekst: ["\"Ik zei toch dat ik geen gezicht vergeet.\" De legionair van de boom. Hij staat weer rechtop, en hij heeft iets bij zich.", "\"Eén van de twee. Ik ben dankbaar, niet rijk.\""],
    opties: {
      kist: { tekst: "De dichte kist", kist: true, na: ["\"Gewonnen met dobbelen. Ik weet zelf ook niet wat erin zit.\""] },
      drank: { tekst: "De drie drankjes", drank: 3, na: ["\"Eén ervan is eigenlijk van jou. Nu zijn we klaar.\" Hij lacht, en houdt zijn buik vast."] },
    },
  },
  mariusboos: {
    in: ["venen", "dorp", "kust", "hoogland"], als: (save, koos) => koos("gewonde") === "beroof", wie: "soldaat", titel: "MARIUS LEEFT NOG",
    tekst: ["Een legionair stapt het pad op. Hij houdt zijn buik nog steeds een beetje vast.", "\"Marius,\" zegt hij. \"Je had het moeten onthouden. Mijn beurs, met rente.\""],
    opties: {
      betaal: { tekst: "Geef het geld terug", schuif: 2, goud: -3, na: ["Hij telt. Hij knikt. Hij geeft je één munt terug.", "\"Voor als jij ooit tegen een boom zit.\""] },
      vecht: { tekst: "\"Kom het maar halen\"", schuif: -2, val: true, na: ["\"Dat hoopte ik al.\" Hij is niet alleen gekomen."] },
    },
  },
  soldaat: {
    in: ["hoogland", "rijn", "colonia", "vetera"], als: (save, koos) => koos("jongen") === "leer", wie: "rekruut", titel: "EEN ECHT ZWAARD",
    tekst: ["Een jonge legionair houdt je aan. Zijn helm is te groot. Dan zie je het: de jongen van de struik.", "\"Je kent me niet terug, hè? Ik zei het toch!\" Zijn handen trillen."],
    opties: {
      trots: { tekst: "\"Je staat er goed bij, soldaat\"", schuif: 2, wond: -1, na: ["Hij staat die nacht op wacht bij je vuur, zo recht als een speer. Je slaapt voor het eerst in weken door."] },
      huis: { tekst: "\"Ga naar huis. Nu het nog kan.\"", schuif: -3, na: ["Hij zegt niets. Een uur later staat er een te grote helm op een paal langs de weg.", "Eronder liggen zijn drankjes en een briefje: \"Schapen.\""], drank: 2 },
    },
  },
  herder: {
    in: ["hoogland", "rijn", "vetera"], als: (save, koos) => koos("jongen") === "huis", wie: "herder", titel: "HEEL VEEL SCHAPEN",
    tekst: ["Het pad is wit. Het pad blaat. In het midden staat een jongen met een stok. Je kent hem.", "\"Tweehonderd! En ze luisteren! Nou ja. Zes luisteren.\""],
    opties: {
      eet: { tekst: "Eet met hem mee", wond: -0.6, na: ["Kaas, brood, en een verhaal over een schaap dat Caesar heet. Je loopt als nieuw verder."] },
      hoed: { tekst: "Help hem ze over de weg te krijgen", goud: 2.5, na: ["Het duurt tot de avond. Hij betaalt je als een grote man: eerlijk, en met een handdruk."] },
    },
  },
  soep: {
    in: ["venen", "kust", "hoogland", "rijn"], als: (save, koos) => koos("belasting") === "betaal", wie: "boerin", titel: "DE BOERIN MET DE GEIT",
    tekst: ["\"Jij.\" De boerin wijst met een lepel. Naast haar staat de geit. Hij is dikker geworden.", "\"Zitten. Eten. Niet praten.\""],
    opties: {
      eet: { tekst: "Ga zitten en eet", wond: -1, na: ["Drie kommen. Ze telt mee. Pas na de derde mag je opstaan."] },
      mee: { tekst: "\"Ik moet verder. Mag het mee?\"", drank: 2, na: ["Ze giet de soep in twee flesjes, en kijkt alsof je haar geit hebt beledigd."] },
    },
  },
  boerinboos: {
    in: ["venen", "kust", "hoogland", "rijn"], als: (save, koos) => koos("belasting") === "help", wie: "boerin", titel: "DE BOERIN ZONDER GEIT",
    tekst: ["\"Jij.\" De boerin zonder geit. Achter haar staan twee neven. Ze lijken op haar, maar dan breed.", "\"Mijn geit heette Hilde.\""],
    opties: {
      betaal: { tekst: "Betaal voor Hilde", schuif: -2, goud: -3, na: ["Ze neemt het geld aan zonder te tellen. \"Hilde was meer waard,\" zegt ze. Dat was ook zo."] },
      vecht: { tekst: "\"Wet is wet\"", schuif: 2, val: true, na: ["\"En neef is neef,\" zegt de boerin."] },
    },
  },
  brood: {
    in: ["castellum", "venen", "dorp"], als: (save) => save.keuzes?.titus === "doden", wie: "moeder", titel: "EEN BROOD TE VEEL",
    tekst: ["Een vrouw verkoopt brood langs de weg. Ze legt er steeds één apart.", "\"Voor mijn zoon. Titus. Hij is rekruut, in Noviomagus. Ken je hem?\""],
    opties: {
      waar: { tekst: "Vertel haar de waarheid", schuif: 3, na: ["Je zegt wat hij zei: dat het brood goed gelukt was. Ze blijft heel lang stil.", "Dan geeft ze je het brood dat apart lag. Je kunt het pas de volgende dag opeten."], wond: -0.3 },
      lieg: { tekst: "\"Hij eet goed. Hij mist je.\"", goud: -1, na: ["Ze straalt. Je koopt meer brood dan je kunt dragen.", "Het smaakt nergens naar."] },
    },
  },
  gokwinst: {
    in: ["castellum", "venen", "dorp"], als: (save) => save.keuzes?.gaius === "weiger", wie: "gokker", titel: "IEMAND DIE OP JE WEDDE",
    tekst: ["Een man valt je om de hals. Hij ruikt naar wijn en nieuw geld.", "\"Iedereen zei: die Bataaf verkoopt zich. Ik zei: nee! Ik zette mijn huis op je! Mijn vrouw weet het nog niet!\""],
    opties: {
      deel: { tekst: "Neem een deel van de winst", goud: 3, na: ["\"Eerlijk is eerlijk! Dat is het hele punt van jou!\""] },
      vrouw: { tekst: "\"Geef het aan je vrouw\"", wond: -0.5, na: ["Hij wordt bleek. Dan knikt hij. Die avond eet je bij hen thuis. Zijn vrouw weet het nu wel.", "Het eten is heerlijk. De stilte is lang."] },
    },
  },
  gokverlies: {
    in: ["castellum", "venen", "dorp"], als: (save) => save.keuzes?.gaius === "zilver", wie: "gokker", titel: "IEMAND DIE OP JE WEDDE",
    tekst: ["Een man zit op een kruk langs de weg. De kruk is alles wat hij nog heeft.", "\"Ik zette mijn huis op jou, tegen Gaius Ferox. Je viel zo raar. Zo langzaam.\""],
    opties: {
      geef: { tekst: "Geef hem het zilver", goud: -2, na: ["Hij kijkt naar de munten en dan naar jou. Hij snapt het nu.", "\"Dank je,\" zegt hij. Hij zegt het zonder je aan te kijken."] },
      zwijg: { tekst: "\"Pech, vriend\"", na: ["\"Ja,\" zegt hij. \"Pech.\" Hij schuift een stukje op, zodat jij erlangs kunt. Met kruk en al."] },
    },
  },
};
