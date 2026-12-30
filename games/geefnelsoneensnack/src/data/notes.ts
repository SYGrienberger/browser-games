// Patch notes, newest first. Ship a player-facing change with a new entry here (v one higher): players who played
// before see the entries they missed once, the next time they open the game.
/** `title` and `intro`: a big release, shown with a heading. */
export interface Note { v: number; date: string; title?: string; intro?: string; items: [title: string, line: string][] }

export const NOTES: Note[] = [
  {
    v: 21, date: '30 december 2026', items: [
      ['Nelson kauwt zelf', 'Geen getekende mond meer: Nelson kauwt nu met zijn eigen mond. Smakelijk.'],
    ],
  },
  {
    v: 20, date: '17 december 2026', title: 'Oud & Nieuw', intro: 'Van 28 december tot en met 1 januari staat de oliebollenkraam bij Nelson.', items: [
      ['Gouden oliebollen', 'Gouden kroketten zijn oliebollen en komen vaker. In het eerste halfuur van het nieuwe jaar is er vuurwerk: dan komen ze vier keer zo vaak.'],
      ['Oliebollenkraam', 'Bij Upgrades liggen vijf lekkernijen, van oliebol tot kinderchampagne, elk +5% productie tot je volgende dieet. Alleen te koop met Oud & Nieuw.'],
    ],
  },
  {
    v: 19, date: '13 november 2026', items: [
      ['Koken loont meer', 'Gerechten werken anderhalf keer zo lang en zijn sterker, de zware het meest: anderhalf keer zo sterk. Productie gaat nu tot +250%, tikken tot +500%.'],
      ['Maar sparen moet je', 'Van bijzondere ingrediënten passen er nog maar 8 in je koelkast (van de basis 20). Van elke aanbieding koop je er hooguit 2 per half uur, er liggen er 3 tegelijk, en de aanbiedingen kosten drie keer zoveel. Je plek geeft elke 250 tikken iets.'],
    ],
  },
  {
    v: 18, date: '13 november 2026', items: [
      ['Het Snacknieuws wordt voorgelezen', 'De Nieuwslezer leest af en toe een kop voor uit het Snacknieuws, hooguit één per minuut. Heel serieus. Over kroketten.'],
      ['Nieuw nieuws', 'Het hele Snacknieuws gaat nu over hoe groot Nelson wordt: in het weerbericht, in het verkeer, in de sport, in de polder en tot in de ruimte. Plus vijfentwintig nieuwe koppen.'],
      ['Weg is weg', 'Ben je weg, dan halveert wat Nelson eet elke 4 uur. Kom je na een uur of langer terug, dan is hij chagrijnig: de helft van je productie, tot je hem 100 keer tikt of een gerecht geeft. Behalve Spook-Nelson.'],
      ['Nelson zegt meer', 'Nelson heeft wat te zeggen als er een oma komt breien, als je hem ergens mee naartoe neemt, bij een streekgerecht en als hij herboren wordt als iets anders.'],
    ],
  },
  {
    v: 17, date: '12 november 2026', title: 'Na de vijfde', intro: 'Nieuw voor wie al vaak herboren is: een ander lijf en de ruimte in.', items: [
      ['Levensloop', 'Vanaf je 6e reïncarnatie kies je als wat Nelson herboren wordt: Meeuw-Nelson, Oma-Nelson, Draak-Nelson of Spook-Nelson. Elk lijf verandert één regel, en een zwaar leven geeft extra levens.'],
      ['De ruimte in', 'Na 5 reïncarnaties kan Nelson ook naar de maan, Mars en de Mayoweg, met maankaas, marspiepers en negen nieuwe streekgerechten.'],
      ['Oude maag', 'Oude maag houdt nog steeds 10% van je magen, maar nooit meer dan de helft van de magen die volledig tellen. Meer levens, meer magen mee.'],
    ],
  },
  {
    v: 16, date: '12 november 2026', title: 'Nelson gaat op pad', intro: 'Neem Nelson mee naar de vijver, de stal, de polder of de kermis, en vijf nieuwe gebouwen na de Oerknal.', items: [
      ['Waar is Nelson?', 'In de keuken kies je waar Nelson is: de vijver, de stal, de polder of de kermis. Elke plek geeft z’n eigen ingrediënten en heeft een nadeel. Wisselen is gratis.'],
      ['Streekgerechten', 'Twaalf nieuwe recepten die je alleen op hun eigen plek kookt, van Hutspot in de polder tot een Vijverfeest bij de vijver.'],
      ['Levens op de ranglijst', 'Naast iemands naam zie je nu hoeveel levens Nelson heeft, in plaats van hoe vaak hij herboren is. Dat zegt meer.'],
      ['Voorbij de Oerknal', 'Vijf nieuwe gebouwen voor wie alles al heeft, vanaf je 6e reïncarnatie en genoeg levens (de laatste bij 25): Multiversum, Snacksimulatie, Frituurhemel, Eeuwige frituur en de Reuzenelson.'],
    ],
  },
  {
    v: 15, date: '5 november 2026', title: 'Oma’s worden onrustig', intro: '100 nieuwe recepten, 16 nieuwe ingrediënten en een nieuw event met oma’s.', items: [
      ['100 nieuwe recepten', 'Van Krokante kip en Broodje haring tot Fish & chips en Patatje alles. Met spek, rookworst, haring, mosselen, banaan, hagelslag, bier en meer in de winkel (nu 5 aanbiedingen tegelijk).'],
      ['Sterrenkeuken', 'Vanaf Koksniveau 10 een vijfde soort recepten, de zwaarste van allemaal.'],
      ['Geheime recepten', 'Tien recepten staan als ??? in je receptenboek, zonder één ingrediënt. Puzzel ze zelf uit, of laat een oma ze verklappen.'],
      ['Oma’s worden onrustig', 'Met 50 oma’s kun je ze extra sterk maken, maar dan worden ze onrustig: gouden kroketten verbranden vaker en er komen oma’s naast Nelson zitten breien. Laat ze hun trui afmaken of stuur ze naar huis voor een geheim recept. Een bloemetje maakt ze een uur rustig.'],
      ['Volle maag', 'Kroepoek, oliebollen en andere gerechten die meteen productie geven leveren elke keer binnen een uur de helft op. Een gefrituurde chocoreep geeft nu 50 vet in plaats van een volle pan, en een mislukte bak kost 10 vet. Zo kun je niet meer eindeloos geld bakken met goedkope winkelspullen.'],
    ],
  },
  {
    v: 14, date: '5 november 2026', items: [
      ['Meenemen of inleveren', 'Een legendarische upgrade ben je bij je dieet niet meer kwijt. Lever hem in voor magen die altijd volledig tellen, of neem er één mee: die is je volgende drie runs legendarisch, episch en zeldzaam, maar je magen doen tot je reïncarneert nog maar de helft.'],
    ],
  },
  {
    v: 13, date: '2 november 2026', items: [
      ['Nelson heeft zin in...', 'Nelson wil steeds iets anders uit je bakje: je ziet zin! bij die snack. Geef hem precies dat en elke tik telt 1,5×.'],
      ['Wat heeft Nelson op?', 'Bij Nelson (linksonder) en bovenin de keuken zie je nu elk gerecht dat werkt: wat het doet en hoe lang nog. Het balkje bovenin toont alleen nog gouden kroketten en zo.'],
      ['Zin op zin', 'Geef je Nelson een paar keer achter elkaar waar hij zin in heeft, dan telt elke tik zwaarder: tot 1,8×. Sla je er een over, dan begin je opnieuw.'],
      ['Nelson verveelt zich', 'Tik je drie minuten niet terwijl je speelt, dan gaat Nelson zich vervelen. Maak hem wakker: 30 seconden lang tellen je tikken dubbel.'],
      ['Gangenmenu', 'Eet binnen 5 minuten gerechten van 3 verschillende kleuren, dan gaat alles ×1,5. Met vier kleuren ×1,75, met alle vijf ×2.'],
      ['Eerst op je bord', 'Wat je kookt eet Nelson niet meer meteen op: het komt op zijn bord. Jij kiest wanneer hij het eet, bijvoorbeeld tijdens een Vreetbui. Er passen 5 gerechten op en elk blijft 48 uur goed.'],
      ['Eén gerecht per soort', 'Nelson heeft van elke soort (productie, tikken, gouden kroketten, meeuwen, beestjes) één gerecht tegelijk op. Elke soort heeft een eigen kleur: rood, blauw, goud, blauwgroen en paars. Een nieuw gerecht van dezelfde soort vervangt het oude; voor je kookt zie je welk.'],
      ['Sneller koken', 'Op je telefoon blijft het aanrecht bovenin staan terwijl je door je koelkast scrolt: tik een ingrediënt, tik een plekje, klaar. Op de computer staan koelkast en aanrecht naast elkaar, dus je sleept zo naar binnen.'],
    ],
  },
  {
    v: 12, date: '1 november 2026', title: 'Geef Nelson een snack 2.0',
    intro: 'Een nieuw seizoen, een nieuwe snackbar. Dit is er allemaal veranderd:',
    items: [
      ['Seizoen van een maand', 'Een seizoen duurt nu een maand: de finale is op de laatste zondag van de maand om 20:00. Meer tijd om te bouwen, en na je vijfde reïncarnatie kun je nog veel vaker herboren worden.'],
      ['Koning van de week', 'Elke vrijdag om 20:00 wordt wie die week het meest at koning: een week lang +10% productie. Op de Ranglijst zie je onder Deze week hoe je ervoor staat. De Feestweek telt ook van vrijdag tot vrijdag.'],
      ['Beursbonus', 'Wat je in de Frituurvetbeurs hebt staan geeft nu meteen productie: +1% per uur productie dat je inlegt, alles vol +12% per snackbarniveau. Een soort die failliet gaat verdwijnt uit de lijst en je hoort het één keer.'],
      ['Nieuw menu', 'Onderin staan nu Nelson, Winkel, Keuken, Dieet, Tempel en Meer. De Ranglijst, je Oorkondes, Productie en Uitleg vind je onder Meer.'],
      ['Keuken en koelkast', 'Het Frituurlab is weg. Alles wat je krijgt gaat in je koelkast: van elk ingrediënt passen er 20 in, elk met een eigen plaatje. Sleep ze naar je aanrecht, leg ze tegen elkaar en kook: 56 recepten, van frikandel tot kapsalon. Elk gerecht geeft een tijdelijke buff.'],
      ['Vers is lekkerder', 'Alles bederft, vlees en vis het snelst. Hoe verser je kookt, hoe sterker het gerecht. Bedorven spul gooi je in één keer weg, of geef je aan je draak.'],
      ['Hulp in de keuken', 'Boven het aanrecht staat wat je nu kunt maken: één tik en het ligt klaar. Leg je iets nieuws, dan ruik je of er nog iets mist of dat het niks wordt. Het receptenboek verklapt al een paar ingrediënten van elk onbekend recept.'],
      ['Koksniveau', 'Hoe meer je kookt, hoe hoger je niveau: zwaardere recepten en aanbiedingen in de winkel van de keuken.'],
      ['Sauzen en extra\'s', 'Mayo, curry, pindasaus of knoflooksaus erbij? Elke saus doet iets anders, net als een uitje, pepertje of goudknol.'],
      ['Frituurdraak', 'Je draak is nu je hulpkok: hij groeit op bedorven spul en zijn aura maakt je gerechten beter.'],
      ['Moestuin', 'Koop zaadjes, kies er een en plant hem waar je wilt. Wat je oogst gaat in je koelkast, en je krijgt tot 9 veldjes. Met Groene vingers wordt elk zaadje goedkoper hoe vaker je het oogst, tot 80% korting.'],
      ['Kruisingen', 'Rijpe planten naast elkaar kruisen soms als je oogst: zo kweek je zoete aardappel, appels en knoflook.'],
      ['Nelson gaat op snackvontuur', 'Nieuw bij Meer: een kaart met missies, van de bank tot de Gouden Frikandel. Elk souvenir geeft +2% productie, en na elk dieet begint de tocht opnieuw. Klussen bij de markt, de visboer, de shoarmazaak en de boer kun je steeds weer doen, voor ingrediënten.'],
      ['Geluk per run', 'Na elk dieet worden de upgrades van je gebouwen opnieuw geloot: gewoon (×2), zeldzaam (×4), episch (×8) of legendarisch (×16). Elk dieet is zo een andere run.'],
      ['Schakelaars', 'Bij Upgrades: Kroketslot (productie +50%, geen gouden kroketten) of Kroketregen (2× zoveel gouden kroketten, productie −25%).'],
      ['Soorten saus', 'Gouden saus is soms een dubbele klodder (2 saus) of zelfs een gouden emmer (tot 7).'],
      ['Dieet', 'Detox heet nu Dieet. Nieuw voor je magen: vaste plekken, voor upgrades die je houdt na je dieet.'],
      ['Tempel', 'De Tempel heeft een eigen knop, met een slotje tot je eerste reïncarnatie. Een stip betekent dat je geloof vol is.'],
      ['Heilig vet-boom', 'Veel sterkere krachten, een vierde tak met de Zonden (heel sterk, maar met een keerzijde), en je kiest twee takken om meester in te worden.'],
      ['Zegeningen', 'Vette zegen ×15, Snackwonder een uur productie, Tijdgebed 2× zo lang. Na je vijfde reïncarnatie: het Frituurmirakel, ×77. Ze kunnen wel misgaan.'],
      ['Relikwieën', 'Zeldzamer: de jacht duurt nu de hele week.'],
      ['Reïncarnatie', 'Elke volgende reïncarnatie vraagt 12.000× zoveel gegeten snacks. Geloof loopt sneller op.'],
      ['Kroon blijft', 'De kampioen van vrijdag houdt de kroon en de +10% ook na de seizoensfinale, tot de volgende vrijdag.'],
      ['Stemmen', 'Nelson praat echt: hij smakt, boert en gaat los bij een vreetbui. De Frituurbaas, je rivalen, de draak en Broeder Frituur praten mee. Zet ze uit onder Meer.'],
    ],
  },
  {
    v: 10, date: '30 oktober 2026', items: [
      ['Beurs in productie', 'Alles op de beurs telt nu in seconden van je productie, zoals in Cookie Clicker. Groeit je productie terwijl je iets hebt, dan groeit je bezit mee, en de rente ook.'],
      ['Seizoensbonus', 'Iedereen die meedeed krijgt +5% productie in het nieuwe seizoen, de nummer 1 net zo goed. Voor de top 5 is er een medaille, geen extra bonus.'],
    ],
  },
  {
    v: 9, date: '29 oktober 2026', items: [
      ['Seizoensmelding', 'Elk seizoen krijg je één keer een melding met de klok erbij en wat er bij de finale gebeurt. Daarna staat de klok op de ranglijst, en als het laatste uur begint hoor je het.'],
      ['Elke week een finale', 'Een seizoen duurt nu een week. Elke zondag om 20:00 is de finale, ook als de klok verzet wordt: elke week een nieuwe kans op een medaille.'],
      ['Ranglijst', 'De weeklijst en het seizoen zijn nu één lijst: Dit seizoen. De All-Time-Highs laten voortaan ieders record zien: het meeste dat je ooit in één seizoen at.'],
      ['Feestweek', 'Gouden kroketten tel je samen per seizoen, en het feest duurt tot de finale.'],
      ['Alles in een week', 'Elke oorkonde is binnen één seizoen te halen. Speel je slim, vier uur per dag, dan heb je ze na zeven dagen allemaal, en vijf reïncarnaties.'],
      ['Reïncarnatie', 'Elke volgende reïncarnatie vraagt 3000× zoveel gegeten snacks in dat leven. Daar staat meer Heilig vet tegenover, en de Heilig vet-boom is een stuk goedkoper.'],
      ['Frituurtempel', 'Geloof loopt sneller op (elke 20 seconden), en je vindt vaker een relikwie.'],
      ['Kroketketting', 'De eerste drie schakels betalen altijd helemaal uit, en voor Kettingvreter heb je nu 4 schakels nodig.'],
      ['Indeling', 'In de Keuken staan de moestuin en het receptenboek nu bovenaan, op de ranglijst staat het seizoen boven de lijst, en bij Meer zie je meteen of Nelson kan reïncarneren of je geloof vol is.'],
    ],
  },
  {
    v: 8, date: '29 oktober 2026', items: [
      ['Seizoensfinale', 'Zondag om 20:00 is het seizoen voorbij. Dan beginnen we met zijn allen opnieuw. De aftelklok staat op de ranglijst.'],
      ['Failliet', 'Elke dag krijgt Nelson één soort op de beurs zat. Die keldert op een onverwacht moment (met een gerucht een stap van tevoren), kopen kan dan niet meer, en als de dag om is is wat je ervan hield niets meer waard. Er komt een nieuwe snack voor in de plaats. Spreid je geld!'],
      ['Oorkondes blijven', 'Je oorkondes blijven na een seizoen staan, maar elke oorkonde vult Nelsons buik nu 2% in plaats van 4%. Alles anders begint opnieuw.'],
      ['Medailles', 'De top 5 van het eerste seizoen krijgt een medaille voor altijd, naast de naam op de ranglijst en bij je Oorkondes.'],
      ['Hall of Fame', 'Op de ranglijst staat nu een Hall of Fame met de top 5 van elk seizoen, voor altijd. De nummers 1 tot en met 3 dragen hun medaille ook op Nelson.'],
      ['Laatste uur', 'In het laatste uur voor de seizoensfinale komen er voor iedereen dubbel zoveel gouden kroketten.'],
      ['Ranglijst', 'De ranglijst opent nu met de weeklijst. De lijst met alle snacks heet voortaan All-Time-Highs.'],
      ['Ranzig vet', 'Lekker lang rekt een Klikgekte of Vreetkoorts nog steeds, maar elke keer 40% zwakker. Eén keer rekken loont, een hele ketting Zak frieten niet meer.'],
      ['Beurs met vraag', 'Wat iedereen koopt en verkoopt beweegt de koersen een beetje mee, tot 10% omhoog of omlaag. Veel kopers duwen de volgende koers omhoog, veel verkopers omlaag. Het zakt na een paar uur weer weg.'],
      ['Seizoensbonus', 'Na de finale begint iedereen weer op nul. Wie meedeed houdt +5% productie.'],
    ],
  },
  {
    v: 7, date: '28 oktober 2026', items: [
      ['Frituurtempel', 'Nieuw scherm voor na je eerste reïncarnatie: zegeningen, Heilig vet en relikwieën. De Snacktempel staat er nu ook (niet meer in de Keuken). Met elke reïncarnatie gaat er meer open.'],
      ['Magen', 'Een maag geeft nu +5% productie in plaats van +10% (met Rekbare maag +6%). Zo blijft er langer iets te doen.'],
      ['Ruimtegebouwen', 'Vanaf de Frituursatelliet wordt elk volgend gebouw 30% duurder in plaats van 15%. Wat je al hebt, houd je.'],
      ['Terugnemen', 'Spijt van een voordeel? Neem het terug: je krijgt je magen, levens of Heilig vet terug en kunt ze ergens anders aan uitgeven.'],
      ['Heilig vet', 'Elke reïncarnatie levert Heilig vet op, meer naarmate Nelson meer at. Koop er blijvende krachten mee, zoals Hemelse honger (productie ×2) en Meestertikker (tikken ×3).'],
      ['Zegeningen', 'Geloof loopt vanzelf vol. Spreek er zegeningen mee uit: Vette zegen, Gouden regen, Groeigebed, Snackwonder en Tijdgebed. Soms gaat het mis.'],
      ['Relikwieën', "Vind er negen, zoals de Gouden vork en de Spies van Sint-Frikandel, bij gouden kroketten, wasberen en ufo's. Zet er drie op een altaar."],
      ['Frituurvetbeurs', "Tien soorten om in te handelen: naast frituurvet, mayo, piepers en ragout nu ook frikandellen, kroketten, bitterballen, kaassoufflés, loempia's en kipcorns."],
      ['Echt onvoorspelbaar', 'De server bepaalt elke 10 minuten de nieuwe koersen, met toeval dat niemand kan zien, ook niet met een cheat. Iedereen handelt op dezelfde markt.'],
      ['Meer inleggen', 'Je kunt 12 uur productie per snackbarniveau in de beurs zetten, verdeeld over de soorten zoals je wilt. De koersen schommelen harder (tussen 50 en 150).'],
      ['Beursrente', 'Wat je in de beurs hebt staan levert 1% per uur op, ook als je even weg bent.'],
      ['Hypes en crashes', 'Soms schiet een soort een uur lang door het dak of keldert hij. Het Beursnieuws verklapt het een halfuur van tevoren.'],
    ],
  },
  {
    v: 6, date: '28 oktober 2026', items: [
      ['Snackroulette', 'De server gooit nu de bal, dus niemand kan meer voorspellen waar hij valt. Je kunt 40 keer per dag draaien, en de roulette werkt alleen nog online.'],
    ],
  },
  {
    v: 5, date: '27 oktober 2026', items: [
      ['De ruimte in', 'Tien nieuwe gebouwen na de Nelson-kloon: van Frituursatelliet en Maanfrituur tot het Zwarte frietgat en de Oerknal.'],
      ['Magen', 'Tot 1000 magen geeft elke maag nog steeds +10%. Daarboven telt elke maag minder: maag 1001 geeft +9%, de volgende +8,1%, enzovoort. Zo blijft er voor iedereen iets te halen.'],
      ['Reïncarnatie', 'Heeft Nelson in één leven 1 biljard snacks gegeten? Dan kun je hem laten gaan. Hij sterft (hoe zwaarder, hoe jonger), krijgt een begrafenis en wordt herboren met levens, maximaal 5 per keer. Levens laten meer magen volledig tellen en kopen sterke voordelen, zoals Gouden handen. Op de ranglijst zie je hoe vaak iemand herboren is.'],
      ['Hoe zwaar is Nelson?', 'Je krijgt een seintje als Nelson zo zwaar wordt als een olifant, de Eiffeltoren, de aarde, Jupiter...'],
      ['Snacktempel', 'Nieuw in de Keuken: zet snackgoden op je altaren. Sint-Frikandel, de Mayogodin, de Frituurduivel en meer: elke god helpt, maar kost ook iets.'],
      ['Kroketketting', 'Soms begint een gouden kroket een ketting: pak de volgende snel, want elke schakel levert 10× zoveel op. Tot hij breekt.'],
      ['Kroketstorm', 'Soms regent het 7 seconden lang kroketten. Tik ze allemaal!'],
      ['Gouden saus', 'Is nu veel meer waard: elke 12 uur een saus in plaats van elke dag, en elk niveau geeft een gebouw +3% in plaats van +1%. Je niveaus tot nu toe tellen meteen 3× zo zwaar.'],
      ['Snacknieuws', 'Past een kop niet op je scherm? Dan schuift hij nu voorbij, en de volgende komt pas als je hem helemaal hebt kunnen lezen.'],
      ['Meer oorkondes', 'Oorkondes voor snacks ooit tot 33 nullen, voor productie per seconde tot 24 nullen, en voor reïncarnaties.'],
      ['Beestjes', 'Er komt bezoek! Een wasbeer sluipt naar je bakje (tik hem weg), de kat van de buren komt spinnen op Nelsons schoot (+10%, maar tik niet te wild), mollen graven je moestuin om en vanaf de Frituursatelliet komt er soms een ufo. Ben je weg, dan doen ze niks.'],
      ['Moestuin', 'Je ziet je plantjes nu groeien: van sprietje tot volle oogst. En pas op voor de mollen.'],
      ['Galactische frikandel', 'Nieuw recept in het Frituurlab, met een ruimtefrikandel die je van een neergeschoten ufo krijgt.'],
      ['Frituurdraak', 'Het Drakenei kwam na elke detox terug in de winkel. Dat is opgelost: je koopt het één keer en je draak blijft.'],
      ['Nieuwe upgrades', 'Twee nieuwe sauzen (Truffelmayo en Nelsonsaus) en vier nieuwe vingerupgrades voor wie heel ver is.'],
    ],
  },
  {
    v: 4, date: '27 oktober 2026', items: [
      ['Frituurlab', 'Nieuw in de Keuken (vanaf 1 mln snacks)! Je krijgt ingrediënten van tikken, gouden kroketten, meeuwen, eetwedstrijden en meer. Gooi er 2 of 3 in de frituur en ontdek 11 recepten, van Frikandel speciaal tot Kapsalon.'],
      ['Vitrine', 'Elk recept dat je ontdekt geeft voor altijd +1% productie. Daarna kun je het opnieuw bakken en opeten wanneer jij wilt: voor snacks, een Vreetbui, een gouden kroket en meer.'],
      ['Snackroulette', 'Nieuw bij de Beurs! Zet tot een uur productie in op frikandel, kroket of één getal en win tot 36× je inzet. Maar stopt het rad op 0, dan pakt Nelson de pot.'],
      ['Beurs', 'Leg nu tot 1 uur productie per soort in (per snackbarniveau), in plaats van 10 minuten. De prijzen schommelen rustiger: tussen ongeveer 70 en 130.'],
      ['Koersen', 'Tik op een soort voor een grote grafiek van 1, 6 of 24 uur. Koop of verkoop ook een deel (25% of 50%), en lees het beursnieuws.'],
      ['Beursseintjes', 'Staat iets wat je hebt hoog, of is iets spotgoedkoop? Dan krijg je een seintje, en op je telefoon een knop naar de beurs.'],
      ['Op je telefoon', 'Nelson en de winkel hebben nu elk een eigen pagina: onderin tik je naar Nelson, Winkel, Keuken, Ranglijst of Meer. Oorkondes staan nu bij Meer.'],
      ['Naar Nelson', 'Zit je in de winkel en verschijnt er een gouden kroket of een uitdager? Dan zie je onderin een gele knop terug naar Nelson.'],
      ['Teamwerk', 'Elk gebouw geeft nu ook +0,02% op al je productie. Zo blijven je handen en oma’s het hele spel de moeite waard.'],
      ['Eerlijke getallen', 'Bij oma’s en andere goedkope gebouwen telt nu mee hoeveel sterker ze je andere gebouwen maken. Ze leveren dus meer op dan het leek.'],
      ['Nieuwe oorkondes', 'Drie bij het Frituurlab en twee geheime aan de roulettetafel.'],
      ['Ranglijst', 'Bleef soms hangen op "Geen verbinding". Nu probeert hij het zelf snel opnieuw.'],
    ],
  },
  {
    v: 3, date: '26 oktober 2026', items: [
      ['Automatiek', 'Elk gebouw heeft nu een eigen kamer met een plaatje per stuk, en je ziet welke upgrades erop zitten. Tik op een kamer (of ga er met je muis op staan) voor alle info.'],
      ['Helpende handen', 'Draaien nu rondjes om Nelson en tikken hem om de beurt aan.'],
      ['Vrijdagfinale', 'Wie vrijdag om 20:00 bovenaan de ranglijst staat, krijgt een week lang +10% productie.'],
      ['Nieuwe gouden kroketten', 'Spits, Snackregen en meer. Pas op voor verbrande (donkere) kroketten: die kunnen ook tegenvallen.'],
      ['Keuken', 'Nieuw scherm met een Frituurdraak die je voert, een moestuin en een receptenboek.'],
      ['Gelukskoekjes', 'Soms staat er een gelukskoekje in het Snacknieuws. Tik erop!'],
      ['Meer magen-voordelen', 'Na een detox kun je nu veel meer kopen, het ene na het andere.'],
      ['Uitdagingen', 'Ga op detox zonder tikken of zonder upgrades en verdien een oorkonde.'],
      ['Sausjes', 'Twaalf nieuwe kleine upgrades, van Joppiesaus tot Speciaalsaus.'],
      ['Groenteverse', 'Wie een frituurportaal heeft, ziet Nelson soms een minuut lang verdwalen in een universum waar hij van groente houdt. Tik hem 100 keer terug voor 3 minuten snacktrek: alles ×3.'],
      ['Uitleg', 'Bij Meer staat nu een uitlegpagina: hoe alles werkt, met de echte getallen.'],
      ['Hap!', 'Je snack vliegt nu uit je bakje naar Nelsons mond. En je gebouwen sturen hem ook af en toe iets toe.'],
      ['Seintje', 'Staat het spel in een ander tabblad? Dan knippert de titel als er een gouden kroket is, een uitdager wacht of Nelson in de Groenteverse zit.'],
      ['Geheimpjes', 'Er zitten een paar kleine geheimpjes in het spel. Succes met zoeken.'],
      ['Snacknieuws', 'Ruim dertig nieuwe koppen over Nelson. Hoe verder je komt, hoe gekker het wordt.'],
      ['Geheime oorkondes', 'Ontdek zelf hoe je ze haalt. Je records staan bij Oorkondes.'],
    ],
  },
  {
    v: 2, date: '26 oktober 2026', items: [
      ['Eetwedstrijd', 'Af en toe daagt iemand Nelson uit. Tik genoeg in een minuut en je wint een flinke zak snacks. Verliezen kost niks.'],
      ["Combo's", 'Vreetbui en Klikgekte tellen nu tegelijk. Een gouden meeuw helpt je eraan.'],
      ['Meeuwen', 'Hoe langer ze blijven zitten, hoe meer ze teruggeven: tot 150%. Soms zit er een gouden tussen.'],
      ['Feestweek', 'Vang samen gouden kroketten. Bij 100, 300 en 1000 krijgt iedereen tot maandag +5% productie.'],
      ['Frituurvetbeurs', 'Vanaf snackbar niveau 1: koop goedkoop, verkoop duur.'],
      ['Nieuwe upgrades', 'Gebouwen die elkaar sterker maken, zoals oma’s die de snackbar helpen.'],
      ['Je productie', 'Bij Meer zie je precies waar je snacks vandaan komen en wat elke bonus oplevert.'],
      ['Tikken', 'Rustig doortikken loont meer: tikken geven nu 1,5% van je productie. Boven 6 tikken per seconde telt een tik nog maar voor een kwart.'],
    ],
  },
];
export const LATEST = NOTES[0].v;
