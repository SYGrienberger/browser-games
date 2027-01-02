// Wat er nieuw is in het spel, voor wie al speelt: per ronde een paar korte zinnen (scherm: schermen/nieuws.js).
// Je ziet het één keer, op het titelscherm, en later terug onder Meer. De nieuwste ronde staat bovenaan.
//
//   { id, datum, titel, regels: [[icoon, wat]] }
//     id      de datum, jjjj-mm-dd (twee op één dag: -2 erachter); verander hem nooit meer
//     wat     één zin over wat de speler merkt, niet over hoe het gemaakt is
export const NIEUWS = [
  { id: "2027-01-02", datum: "2 januari 2027", titel: "Niets voor niets", regels: [
    ["hamer", "Je kunt oude spullen nu slopen. Met het schroot betaal je tot de helft van een stap bij de smid."],
    ["ster", "Ruil in de Verzameling drie epische stukken voor een stuk van een set dat je zelf kiest."],
  ] },
  { id: "2026-12-28-9", datum: "28 december 2026", titel: "Eigen trucs", regels: [
    ["vrienden", "Nieuw bij Raids: samen overleven. Met twee tot vier vrienden houd je zoveel mogelijk golven vol."],
    ["ster", "Elk los episch stuk heeft nu zijn eigen truc. Ook de stukken die je al had."],
    ["hamer", "Bij de smid kies je op Lv 4 en Lv 6 een extra voor je wapen, schild en pantser. Ook als je daar al was."],
  ] },
  { id: "2026-12-28-8", datum: "28 december 2026", titel: "Kisten en vrienden", regels: [
    ["kist", "In elk kamp verkoopt Felix Zonderbodem nu kisten. Jij kiest de soort, wat erin zit is een verrassing."],
    ["vrienden", "In raids en tweegevechten vecht iedereen op het level van de sterkste. Vecht dus gerust met al je vrienden."],
  ] },
  { id: "2026-12-28-7", datum: "28 december 2026", titel: "Je eerste move", regels: [
    ["schildstoot", "Lucius de Deserteur leert je nu al in het Woud je eerste move: de Schildstoot."],
    ["kaart", "Op de kaart zie je wie je nog een move kan leren. Versloeg je Lucius al? Ga dan terug."],
  ] },
  { id: "2026-12-28-6", datum: "28 december 2026", titel: "Beter spul, zwaardere strijd", regels: [
    ["zwaard", "De vijanden vanaf de Venen slaan harder en houden meer vol. Goede spullen maken nu echt het verschil."],
    ["kaart", "Je wordt onderweg veel minder vaak overvallen, en na een overval heb je een tijdje rust."],
    ["hamer", "Elke stap bij de smid doet veel meer, en je ziet hem hameren."],
    ["ster", "Ver verbeterde spullen gaan glanzen, en op het hoogste level gloeien ze."],
    ["pop", "Met Trek het beste aan draag je in één keer het beste uit je tas."],
    ["voet", "In het kamp staat Op pad nu links en Strijder rechts. Je leven zie je als hartje naast je geld."],
    ["hart", "Pantser geeft meer leven, en episch pantser het meest."],
    ["pantser", "Oude wapens en oud pantser doen minder, hoe verder je reist. In je spullen zie je hoeveel ze nog waard zijn."],
    ["schild", "In het gevecht zie je hoeveel schade je pantser tegenhoudt."],
  ] },
  { id: "2026-12-28-5", datum: "28 december 2026", titel: "Elk gebied zijn eigen stijl", regels: [
    ["helm", "Van elke soort kleding, pantser en wapen zijn er nu minstens twintig echt verschillende modellen."],
    ["kaart", "In elk gebied zie je er anders uit: riet en mos in de Venen, schubben aan de Kust, bont in het Hoogland."],
    ["zwaard", "Ook je tegenstanders, de verkopers en de koks dragen wat bij hun streek hoort."],
    ["boven", "Bij de kleermakers hangen nieuwe kleren, even duur en even sterk als de oude."],
  ] },
  { id: "2026-12-28-4", datum: "28 december 2026", titel: "Niets steekt er meer doorheen", regels: [
    ["schild", "Armen en wapens gaan niet meer dwars door je pantser, je schild of je benen."],
    ["helm", "Rokken en gewaden vallen nu netjes over je benen, ook als je uitvalt of schopt."],
  ] },
  { id: "2026-12-28-3", datum: "28 december 2026", titel: "De koks zijn open", regels: [
    ["kook", "Elk kamp heeft nu een kok. Je koopt er eten en dranken, en je bed staat er ook."],
    ["geluid", "Alle tien de koks praten, elk met een eigen stem."],
    ["brood", "Elk gebied heeft zijn eigen gerechten, van gerookte haring tot licht aangebrand brood."],
    ["bout", "Eten doe je onderweg: het geneest je en geeft extra leven in je volgende gevecht."],
    ["fles", "Zes soorten dranken in drie sterktes. Peperduur, maar bij een baas helpen ze echt."],
    ["tas", "In een gevecht heb je nu een tasje, met al je dranken en stenen bij elkaar."],
    ["bliksem", "Je moves en spreuken staan in een gevecht bij Speciaal, je boog bij Aanval."],
    ["kaart", "Je kunt de kaarten in- en uitzoomen, tot je alles in één keer ziet."],
    ["munt", "De gewone geneesdrank is een stuk duurder geworden."],
    ["rune", "Breek een runensteen en je gebruikt één keer een spreuk die je niet kent."],
    ["kist", "Na een gewonnen gevecht vind je soms een drank of een runensteen."],
  ] },
  { id: "2026-12-28-2", datum: "28 december 2026", titel: "Een rustig kamp", regels: [
    ["helm", "Nieuw: Strijder. Daar vind je jezelf, je level, je moves en je spullen bij elkaar."],
    ["kist", "In je spullen zie je meteen het level van een ding, en met + of − of het beter is dan wat je draagt."],
    ["munt", "Spullen verkoop je nu overal, een heleboel tegelijk."],
    ["schild", "Wil je de precieze cijfers? Die staan achter de knop Details."],
    ["vrienden", "Vrienden, clan, raids en ranglijst zitten in het kamp achter Samen, of op een telefoon in het menu."],
  ] },
  { id: "2026-12-28", datum: "28 december 2026", titel: "Samen om het vuur", regels: [
    ["vuur", "Elk gebied heeft een echt kampvuur, waar je je makkers ziet zitten."],
    ["vrienden", "Je makkers stellen zich aan je voor, de eerste keer bij het vuur."],
    ["roep", "Gesprekken hoor je nu in plaats van dat je ze leest. Ook wie je onderweg tegenkomt, heeft een stem."],
    ["boek", "Liever meelezen? Zet Tekst bij stemmen aan in het menu."],
    ["gezicht", "Uitdagen is een echte act: je strijder brult, stampt en laat het publiek juichen."],
    ["munt", "Win je met het publiek aan jouw kant, dan gooien ze geld. Met een volle meter verdien je dubbel."],
    ["pop", "Het schadescherm bij de oefenpop sleep je zelf naar een andere plek."],
    ["schaar", "Je strijder staat stil terwijl je zijn uiterlijk kiest."],
    ["vuist", "Armpje drukken kan één keer per makker per reis, en telt hooguit twee keer mee voor jullie band."],
    ["kaart", "De kaarten schuiven soepel mee als je veegt, sleept of scrolt."],
    ["ren", "Zat je vast na het begin van het verhaal? Dat is opgelost, en een gewonnen gevecht raakt niet meer kwijt."],
  ] },
  { id: "2026-12-27", datum: "27 december 2026", titel: "Publiek en spreuken", regels: [
    ["duim", "Er staat echt publiek om het veld. Ze juichen, joelen en schrikken van wat je doet."],
    ["ster", "Moves en spreuken vragen een volle balk bezieling. Je verdient hem met rake klappen."],
    ["boek", "Nieuw: Spreukkunst en toverkleding, die je spreuken sterker maken."],
    ["zwaard", "Het veld laat per beurt zien wat elke move deed."],
    ["maan", "Vechters staan in het licht van hun omgeving. Te druk? Filmeffecten kun je uitzetten."],
  ] },
  { id: "2026-12-26", datum: "26 december 2026", titel: "Vechten in 3D", regels: [
    ["schild", "Gevechten zijn nu in 3D."],
    ["rol", "Het verhaal gebeurt echt in beeld."],
  ] },
  { id: "2026-12-24", datum: "24 december 2026", titel: "Het logboek", regels: [
    ["boek", "In het logboek vind je iedereen die je tegenkwam, met alles wat er gezegd is."],
  ] },
  { id: "2026-12-23", datum: "23 december 2026", titel: "Een veel grotere wereld", regels: [
    ["kaart", "Acht nieuwe gebieden, van Castellum tot Vetera, met drie verschillende eindes."],
    ["vrienden", "Je makkers hebben elk een eigen verhaal, met missies en een aandenken."],
    ["bliksem", "Meer dan honderd moves en spreuken. Je leert ze van leermeesters en reizigers."],
    ["afstand", "Bogen, slingers en werpwapens, naast je gewone wapen."],
    ["hamer", "De smid en de kleermaakster maken je spullen sterker, tot +5."],
    ["kist", "Tien epische sets, nieuwe legendes en een verzameling om vol te maken."],
    ["prikbord", "Elke dag drie klussen op het prikbord, en elke week een raidbaas."],
  ] },
];

// Wat iemand nog niet las. laatst: het id van de nieuwste ronde die hij zag. Zag hij er nog nooit een, dan alleen de nieuwste.
export const ongelezen = (laatst) => (laatst ? NIEUWS.filter((N) => N.id > laatst) : NIEUWS.slice(0, 1));
