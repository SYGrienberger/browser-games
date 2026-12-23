// Twee makkers praten bij het vuur met elkaar, en jij zit ertussen: wie krijgt gelijk? (data/band.js kiest er per gebied een.)
//   wie     [de een, de ander]
//   regels  "wie: tekst" is zijn eigen stem; de rest is de verteller
//   opties  a: de een krijgt gelijk, b: de ander; na: wat er dan gebeurt. Wie je gelijk geeft, mag je meer.
const tussen = (wie, titel, regels, [ta, na], [tb, nb]) => ({ wie, titel, regels, opties: { a: { tekst: ta, na }, b: { tekst: tb, na: nb } } });

export const ONDERLING = {
  brood: tussen(["titus", "gerulf"], "Het brood",
    ["titus: Er was nog een half brood. Er wás nog een half brood, Gerulf.", "gerulf: Ik heb het niet gestolen. Ik heb het gevonden. In jouw tas.", "titus: Dat is hetzelfde!", "gerulf: Zo denken mensen met een tas."],
    ["Titus heeft gelijk.", "gerulf: Goed. Morgen steel ik iets terug voor hem. Dan staan we gelijk."], ["Er stond geen naam op.", "titus: Er staat vanaf nu een naam op! Op elke snee!"]),
  moeders: tussen(["titus", "tammo"], "Wiens moeder",
    ["titus: Mijn moeder kan een brood bakken waar je op kunt slapen.", "tammo: Mijn moeder kan een geit optillen. Met één hand.", "titus: Waarom zou je dat willen?", "tammo: Omdat de geit het niet wil."],
    ["Dat brood wint.", "tammo: Ik zeg het niet tegen haar. Voor jouw veiligheid."], ["Die geit wint.", "titus: Goed. Maar je kunt een geit niet smeren."]),
  stilte: tussen(["titus", "ebbo"], "Het langste gesprek",
    ["titus: En toen zei mijn neef dus dat het helemaal geen gans was! Snap je? Ebbo?", "Ebbo kijkt naar het vuur.", "titus: Precies! Dat zei ik ook!", "ebbo: Welke gans?"],
    ["Vertel het nog eens, Titus.", "titus: Goed. Het begint dus bij mijn overgrootvader."], ["Laat Ebbo even, Titus.", "Ebbo schuift een plek op. Naar jou toe. Dat is bij Ebbo een omhelzing."]),
  schoenen: tussen(["felix", "gerulf"], "Twee linkerschoenen",
    ["felix: Iemand heeft mijn rechterschoen gestolen. Eén schoen! Wie doet dat?", "gerulf: Iemand met verstand. Eén schoen zoekt niemand. Twee schoenen, dan heb je de wacht achter je aan.", "felix: Dus jij hebt hem.", "gerulf: Ik leg alleen het vak uit."],
    ["Geef hem terug, Gerulf.", "gerulf: Hij kneep toch. Hoe loop jij daarop?"], ["Het is een goede les.", "felix: Ik hinkel wel. Dan slijt de andere niet zo."]),
  dapper: tussen(["felix", "tammo"], "Wie is er banger",
    ["felix: Ik ben banger dan jij.", "tammo: Echt niet. Ik ben bang voor eenden.", "felix: Iedereen is bang voor eenden. Ik ben bang voor soep.", "tammo: Voor sóép?"],
    ["Felix wint.", "felix: Zie je. Eindelijk ben ik ergens de beste in."], ["Eenden zijn erger.", "tammo: Dank je. Ze kijken zo. Van opzij."]),
  brief: tussen(["felix", "ebbo"], "Een brief voor Ebbo",
    ["felix: Ik heb een brief voor je geschreven, Ebbo. Omdat jij nooit post krijgt.", "Ebbo draait de brief om. En nog eens om.", "felix: Je houdt hem goed, hoor. Hij is gewoon leeg. Ik dacht: dat vind jij fijn.", "ebbo: Mooi."],
    ["Dat is lief van je, Felix.", "felix: Volgende keer schrijf ik er een punt in."], ["Ebbo snapt hem.", "Ebbo vouwt de lege brief op en stopt hem bij zijn hart."]),
  helm: tussen(["titus", "decimus"], "De eerste helm",
    ["titus: Decimus, was jij ook ooit nieuw?", "decimus: Eén dag.", "titus: En toen?", "decimus: Toen was het de volgende dag."],
    ["Vraag maar door, Titus.", "titus: Hoeveel dagen heb je er nu? Allemaal samen? Mag ik raden?"], ["Laat Decimus slapen.", "decimus: Dank je. Hij raadt nu al sinds het eten."]),
  regels: tussen(["felix", "decimus"], "De regels van het leger",
    ["felix: Regel vier: een soldaat rent niet weg. Maar wat als hij heel hard terugloopt?", "decimus: Dat is wegrennen.", "felix: En als hij iets vergeten is?", "decimus: Wat ben je vergeten, Felix?", "felix: … Moed?"],
    ["Dat telt niet als wegrennen.", "felix: Dank je. Mag ik dat zwart op wit?"], ["Decimus heeft gelijk.", "decimus: Regel vijf: luister naar regel vier."]),
  wacht: tussen(["decimus", "gerulf"], "Wie houdt de wacht",
    ["decimus: Ik heb twintig jaar op rovers gejaagd.", "gerulf: Ik ben twintig jaar voor soldaten weggelopen. Een grote met een kaal hoofd zat me een keer drie dagen achterna.", "decimus: Bij de oude brug.", "gerulf: … Jij hebt mijn hoed nog!"],
    ["Mooi gejaagd, Decimus.", "decimus: Hij rende goed. Die hoed ook."], ["Mooi ontsnapt, Gerulf.", "gerulf: Dat was de beste hoed van mijn leven. Hij krijgt hem niet."]),
  opa: tussen(["decimus", "tammo"], "De ploeg van opa",
    ["tammo: Wat ga jij doen op dat stuk land, Decimus? Kun je ploegen?", "decimus: Je duwt. Het beest trekt.", "tammo: O nee. O nee, nee, nee. Je praat eerst met het beest.", "decimus: Waarover?"],
    ["Duwen en trekken, dat is het.", "decimus: Zie je wel. Net het leger."], ["Leer het hem, Tammo.", "tammo: Goed. Les één. Jij bent nu de os."]),
  twee: tussen(["decimus", "ebbo"], "Twee zwijgers",
    ["Decimus en Ebbo zitten naast elkaar. Dat doen ze al sinds het eten.", "decimus: Koud.", "ebbo: Ja.", "Er gaat een half uur voorbij.", "decimus: Goed gesproken."],
    ["Decimus begon goed.", "decimus: Het openen is het moeilijkste."], ["Ebbo maakte het af.", "ebbo: Samen gedaan."]),
};
