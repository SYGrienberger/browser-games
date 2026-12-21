# Batavieren: verhaallijn en script

Laatst bijgewerkt: 19 december 2026. Ontwerpdocument: de code is hier nog niet op aangepast.


## Stand van zaken en werkwijze

Dit document is het verhaalontwerp voor Batavieren, samen bedacht in gesprekken met de maker van het spel. Het is ontwerp: de code in `src/` volgt het nog niet. Wie hier verder aan werkt (mens of Claude), leest eerst dit stuk.

**Hoe we samenwerken**

- Itereren in gesprek: stel korte vragen met 2 tot 4 concrete opties om op te schieten, en geef een voorstel. Bedenk niet alles zelf en schrijf niet eerst alles uit.
- Leg alleen vast wat besloten is. Een voorstel staat er duidelijk als voorstel.
- Na een wijziging: zeg precies wat er is weggehaald of veranderd.
- Simpel houden. Het blijft een zwaarden-en-sandalengame waarin sterker worden centraal staat; het verhaal is grotendeels lineair.
- Eerst het hoofdverhaal vastleggen, daarna pas de zijmissies.

**Hoe ver het is**

| Gebied | Stand |
| --- | --- |
| 1 tot en met 10 | Uitgewerkt: verhaal, uitdagers, baas, keuzes en namen |
| Raids, zijmissies, kampvuur, bijnamen | Uitgewerkt |

**Nog te bespreken**

- Zes gaten in het verhaal, elk met opties en een voorstel: zie "Open voorstellen" onderaan.

**Wat dit betekent voor de code (later, nog niets gedaan)**

- De missie "De draak van de Veluwe" (Nidhögg) in `src/data/missies.js` gaat eruit; Nidhögg (`src/data/monsters.js`) komt terug als de draak bij Veleda’s toren in gebied 8, en daarna als raid 3.
- De huidige missies in `src/data/missies.js` ("Rovers in de nacht", "Twee tegen twee") worden vervangen door de zijmissies uit dit document.
- Raids verschijnen pas in het menu als ze zijn vrijgespeeld.
- Alle verteltekst staat in `src/data/verhaal.js` en is ingesproken. Een nieuwe of gewijzigde regel heeft een nieuwe opname nodig. Daarom roept Brinno "Zoon van Hartwig!" en niet de naam die de speler kiest in de karaktermaker (`src/schermen/maker.js`; je speelt altijd een man).
- De ronselaar heeft in de code nog geen naam; hier heet hij Aulus Crispus.
- Betoveringen bestaan al (`src/spel/mods.js`), net als gevechten met bondgenoten en de basis voor raids (`src/spel/naspel.js`). De publieksmeter (-100 tot +100) en `vlaggen.js` passen bij de meter Germaan en Romein en de losse keuzes.

## In het kort, per gebied

Alleen wat besloten is. De details staan verderop bij elk gebied.

| # | Gebied | Rang | TLDR |
| --- | --- | --- | --- |
| 1 | Het Woud | Niemand | Je wordt naakt wakker en vecht je kleren terug van Kale Hrodulf, stroper Ansgar, deserteur Lucius en baas Gerulf Wolfshoofd. Eerste keuzes: Lucius aangeven of niet, Gerulf sparen of niet. Ronselaar Aulus Crispus ziet alles. |
| 2 | Noviomagus | Arenavechter | De arena: Titus, Gaius Ferox, centurio Marcus Varro en kampioen Ursus de Beer. Spaar je Titus, dan wordt hij je makker; Varro respecteer of verneder je. Via Varro word je opgeroepen voor het leger. |
| 3 | Castellum | Rekruut | Training tot je eed aan Rome. Je leert je makkers kennen: Titus of Felix, Decimus, en Gerulf of Tammo. Je eigen Germaanse makker blijkt de wapendief: verraden of dekken? Rekruut Odo wil vluchten. Baas: drilmeester Rufus Tertius. |
| 4 | De Venen | Hulptroeper | Opstandelingen opjagen in de mist, terwijl Veenheks Moeder Wiske reizigers het veen in lokt. Je eerste ontmoeting met Brinno: sparen of uitleveren? Baas Moerwortel versla je met je makkers (daarna raid 1). Wiske wordt de eerste magische winkel. |
| 5 | Het brandende dorp | Hulptroeper | Je moet je eigen dorp straffen. Brinno roept “Zoon van Hartwig!” en je geheugen komt terug: je vocht in de opstand. Je voert het bevel uit of laat dorpelingen ontsnappen. Baas: tribuun Septimius Saturninus. |
| 6 | De Kust | Onderofficier | Met je eerste eigen groep bescherm je de graanschepen tegen Friese zeerovers. Baas: zeeroverskoning Okke Zoutbaard; daarnaast de Wadworm (daarna raid 2). Buit delen met je mannen of afdragen aan Rome? |
| 7 | Het Hoogland | Onderofficier | Een stam die nooit boog, moet buigen vóór de winter. Gerulf (of zijn zoon) komt terug. Je meter bepaalt de baas: stamhoofd Adelmar Rotsvast of mijnopzichter Cornelius Vulpes. Ontwapenen of vrede? Zieneres Gunna wordt de tweede magische winkel. |
| 8 | Over de Rijn | Aanvoerder van een cohort | Je moet zieneres Veleda gevangennemen in haar toren aan de Lippe; hier zit de meeste fantasy. Baas: de draak Nidhögg (daarna raid 3). Veleda uitleveren of laten gaan? |
| 9 | Colonia | Prefect van een ruiterafdeling | Je wordt als held gehuldigd, maar rivaal tribuun Calvus speelt je eerdere keuzes tegen je uit. Lucius komt terug. Baas: Draco de Onverslagen, de kampioen van Calvus in het toernooi. Optioneel: één keer terug in de arena. |
| 10 | Vetera | Generaal | De laatste slag tegen het Germaanse leger van Brinno eindigt in een duel. Daarna keert legaat Calvus zich tegen je. Met Titus of Felix, en Brinno als je hem spaarde, versla je hem, en stadhouder Petillius Cerialis benoemt je tot generaal. |
| Na het verhaal | Raid 4 | Generaal | Magusanus, de Bataafse god die ook Hercules is, alleen met vrienden. |

## Kern en toon

Batavieren is een grotendeels lineair verhaal over een Bataaf die van naakte dorpsjongen opklimt tot generaal van Rome, en onderweg steeds moet kiezen: Germaan of Romein. De speler moet zich één voelen met zijn karakter. Dat komt niet uit grote vertakkingen, maar uit kleine keuzes die later terugkomen.

- **Toon:** zwaarden en sandalen met droge humor (de kale man in jouw kleren), af en toe serieus als het om je volk gaat.
- **Inspiratie:** Zwaarden en Sandalen (setting), Baldur’s Gate (keuzes en personages die terugkomen), Knights of Pen and Paper (luchtige gebieden met vaste opbouw), RuneScape (gebieden, wapens zoeken, raids met vrienden).
- **Structuur per gebied:** nieuw gebied, nieuwe mensen, nieuwe wapens, 3 uitdagers en 1 baas. Daarnaast heeft het hele spel maar 4 raids, die opengaan naarmate je verder komt in het verhaal.
- **Fantasy:** de wereld is historisch (Germania Inferior, jaar 70), met af en toe een fantasy-uitstapje zoals een draak.
- **Wat al in het spel zit:** de proloog (wakker worden zonder kleren), het woud met 4 vechters, de arena van Noviomagus met 4 vechters en de draak als missie (die missie gaat eruit, zie Raids). Dit document bouwt daarop voort; de code blijft voorlopig onaangeroerd.

## Hoofdpersoon en grote verhaalboog

Je speelt een Bataaf uit Noviomagus (Nijmegen) die na de verloren opstand van het jaar 70 naakt en zonder geheugen wakker wordt in een dorpje vlak bij de stad. Stap voor stap ontdek je wie je bent, en kies je wat voor man je wordt binnen het Romeinse leger.

1. **Wakker worden (gebied 1).** Naakt in het dorp naast Noviomagus. Je vecht je kleren terug en hoort de naam Wolfshoofd. Je weet nog niet wie je bent.
2. **Terug naar de stad (gebied 2).** In Noviomagus herkennen mensen je half. De arena geeft geld en een naam. Na je overwinning neemt de ronselaar je mee naar Marcus Varro: Bataven moeten weer dienen voor Rome.
3. **Opgeroepen (gebied 3 en 4).** In Castellum word je rekruut en leer je je drie vaste makkers kennen. In de Venen vecht je als hulptroeper (auxilia) tegen andere Germanen en ontmoet je Brinno. Hier beginnen de echte keuzes: spaar je de Germaan, of doe je wat de centurio zegt?
4. **Opklimmen.** Van hulptroeper naar onderofficier, dan aanvoerder van je eigen cohort en prefect van een ruiterafdeling. Elke rang is een gebied met een eigen baas.
5. **Wie ben je echt?** In het brandende dorp (gebied 5) roept Brinno je echte naam en ontdek je dat je zelf in de opstand vocht, aan de kant van de Germanen. Daarom werd je beroofd en voor dood achtergelaten.
6. **Generaal.** Het einde (gebied 10): eerst versla je Brinno, dan keert de Romeinse generaal zich tegen je. Je verslaat hem en neemt zijn plek in. Hoe je volk, je oude vijanden en je bondgenoten op je reageren, hangt af van alles wat je hebt gespaard en verslagen.

Historische haak: Julius Civilis, de leider van de Bataafse opstand, was zelf een Bataaf die officier was in het Romeinse leger. Jouw verhaal kan dat spiegelen.

## Keuzesysteem

Keuzes veranderen het pad niet, wel wie je later tegenkomt en hoe mensen je noemen. Elke keuze schuift de meter Germaan ↔ Romein; alleen bij een paar belangrijke personen onthoudt het spel apart wat je deed.

| Soort keuze | Voorbeeld | Wat het later doet |
| --- | --- | --- |
| Sparen of afmaken | Na de winst: laat je hem gaan of lever je hem uit? | Bij belangrijke personen: hij komt terug als makker, bondgenoot of wraakzuchtige vijand |
| Germaan of Romein | Een gevangen Germaan smeekt om genade; de centurio kijkt toe | Schuift je meter Germaan ↔ Romein |
| Kleine keuzes | Een Germaanse bedelaar geld geven of niet | Schuift je meter Germaan ↔ Romein |
| Wat zeg je? | Een korte reactie na een gevecht: genadig, trots of grappig | Schuift je meter; je bijnaam komt van de meter en je daden (zie Bijnamen en de meter) |

**De meter Germaan ↔ Romein.** Elke keuze schuift een meter van -100 (Germaan) tot +100 (Romein). Hij bepaalt stemregels, prijzen per plek, welke wapens je vrijspeelt, je bijnaam en hoe het einde voelt.

**Bijnamen.** Dorpelingen en tegenstanders noemen je naar wat je deed: de Genadige, de Slachter, de Rode Bataaf, de Romeinse Hond. Een bijnaam staat op je bord en wordt in teksten uitgesproken. Hoe je bijnaam wordt gekozen, staat in "Bijnamen en de meter".

## Gebied 1: het dorp en het woud bij Noviomagus

Je wordt naakt wakker aan de rand van een dorpje, een halve dag lopen van Noviomagus. De vier vechters hieronder zitten al in het spel; nieuw is de keuze na elk gevecht. Elke keuze schuift de meter; alleen Ansgar, Lucius en Gerulf komen later terug.

| Personage | Rol | Wat hij wil | Keuze | Later |
| --- | --- | --- | --- | --- |
| Kale Hrodulf | Uitdager 1 | Vond je naakt en nam je kleren: “Wie niet waakt, verliest zijn tuniek.” | Laat je hem naakt lopen, of geef je hem zijn lompen terug? | Alleen de meter |
| Ansgar de Stroper | Uitdager 2 | Jaagt illegaal in het woud; Rome is voor hem gewoon de nieuwe landheer | Laat je hem de haas houden, of breng je hem bij de Romeinse wacht? | Komt terug in de Venen (zie hieronder) |
| Lucius de Deserteur | Uitdager 3 | Romein die uit het leger vluchtte, moe van vechten | Geef je hem aan (Romein +) of laat je hem gaan (Germaan +)? | Komt terug in Colonia. Aangegeven: hij werd veroordeeld tot de arena en Calvus kocht hem uit de gladiatorenschool; nu is hij je vijand. Laten gaan: hij werkt onder een andere naam in de haven en waarschuwt je |
| Gerulf Wolfshoofd | Baas | Liet je beroven omdat hij weet dat je een opstandeling bent met een prijs op je hoofd. Aangeven kan hij niet: dan komt uit dat hij zelf in de opstand vocht | Afmaken of laten gaan? | Gespaard: hij wordt in Castellum je makker (de twijfelende Germaan). In het Hoogland vecht hij naast je, of wacht hij je op als je hem verraadde. Afgemaakt: Tammo neemt zijn plek als makker in, en in het Hoogland zweert Gerulfs zoon wraak |

**Ansgar komt terug.** Laat je hem gaan, dan duikt hij op in de Venen als de man die reizigers voor geld naar Moeder Wiske lokt; daar ben jij er een van. Breng je hem bij de wacht, dan zit hij vast en heeft Wiske in de Venen niemand die haar slachtoffers aanbrengt: er verdwijnen minder reizigers en de veenboeren bedanken je. De Romeinse keuze beschermt hier je eigen volk.

**Einde van het gebied.** De Romeinse ronselaar, Aulus Crispus, heeft alles gezien. Hoe je met Lucius omging, bepaalt zijn eerste zin: “Een Bataaf die deserteurs aangeeft. Rome kan jou gebruiken.” of “Je liet een deserteur lopen. Gevaarlijk, Bataaf. Maar je kunt vechten.”

## De tien gebieden

De volgorde van de tien gebieden ligt vast. Hoe ver elk gebied is uitgewerkt, staat in "Stand van zaken" bovenaan. Tien gebieden van naakt wakker worden tot generaal, met de ontdekking van wie je bent precies halverwege (gebied 5). Gebied 1 en 2 zitten al in het spel; 3 tot en met 7 staan al op de kaart; 8 tot en met 10 zijn nieuw.

| # | Gebied | Wat er gebeurt | Baas | Jouw rang |
| --- | --- | --- | --- | --- |
| 1 | Het Woud, bij een dorp naast Noviomagus | Naakt wakker, kleren terugvechten, de struikrovers | Gerulf Wolfshoofd | Niemand |
| 2 | Noviomagus | De arena; daarna komt het bevel dat Bataven weer voor Rome moeten dienen | Ursus de Beer | Arenavechter |
| 3 | Castellum | Training bij het Tiende Legioen: de proef en de dief in het kamp. Je leert je drie vaste makkers kennen | Optio Rufus Tertius, de drilmeester | Rekruut |
| 4 | De Venen | Eerste opdracht: opstandelingen opjagen in de mist. De Veenheks, en je eerste ontmoeting met Brinno | Moerwortel | Hulptroeper |
| 5 | Het brandende dorp | Je moet het dorp straffen, maar herkent het: hier woonde je. Je geheugen komt terug: je vocht in de opstand | Tribuun Septimius Saturninus | Hulptroeper |
| 6 | De Kust | Friese zeerovers, gevechten op schepen en in de duinen. Je voert voor het eerst mannen aan | Zeeroverskoning Okke Zoutbaard | Onderofficier |
| 7 | Het Hoogland | Een stam die nooit voor Rome boog. Gerulf Wolfshoofd (of zijn zoon) komt hier terug | Stamhoofd Adelmar Rotsvast, of mijnopzichter Cornelius Vulpes (hangt af van je meter) | Onderofficier |
| 8 | Over de Rijn | Het land van de vrije Germanen en de zieneres Veleda, die de opstand voorspelde. Hier zit de meeste fantasy | Nidhögg, de draak bij Veleda’s toren | Aanvoerder van een cohort |
| 9 | Colonia | De grote Romeinse stad: politiek, intriges en een Romein die jouw plek wil. Lucius komt terug, en een gedekte dief komt hier uit | Draco de Onverslagen, kampioen van tribuun Aemilius Calvus | Prefect van een ruiterafdeling (ala) |
| 10 | Vetera, het legerkamp aan de Rijn | Het laatste grote gevecht tegen een Germaans leger, aangevoerd door Brinno, je oude strijdmakker. Daarna keert de Romeinse generaal zich tegen je; je verslaat hem met Titus (of Felix) en neemt zijn plek in | Brinno, daarna de Romeinse generaal | Generaal |

## Gebied 2: Noviomagus

De arena zit al in het spel: Titus de Rekruut, Gaius Ferox, Centurio Marcus Varro en kampioen Ursus de Beer. Nieuw voor het verhaal:

- **Titus sparen of niet.** Na het gevecht kies je of je Titus spaart. Gespaard wordt hij later de Romeinse jongen onder je vaste makkers. Niet gespaard: dan is het een onbekende rekruut met hetzelfde karakter en een andere naam.
- **Gaius Ferox biedt je zilver** als je hem laat winnen. Aannemen levert geld op, maar het publiek merkt het.
- **Marcus Varro spuugt op je volk.** Na het gevecht verneder je hem voor het publiek (Germaan +) of toon je respect (Romein +). Dat bepaalt hoe hij je straks bij het leger ontvangt. Toonde je respect, dan vertrouwt Varro je in het brandende dorp en zet hij jouw eenheid op de wacht bij de vluchtelingen. Laat je dan dorpelingen ontsnappen, dan houdt Flavius Afer je nog steeds tegen, maar Varro gelooft jou en niet hem: niemand krijgt de straf in jouw plaats. Een vroege Romeinse keuze maakt een latere Germaanse keuze makkelijker.
- **Ursus krijgt geen keuze:** hij is gewoon de kampioen.
- **Het bevel.** Na Ursus neemt de ronselaar je mee en stelt je voor aan Marcus Varro, die je eerder in de arena versloeg. Via hem word je opgeroepen voor het leger.
- **Brinno komt in Noviomagus niet voor.**

| Personage | Rol | Karakter |
| --- | --- | --- |
| Aulus Crispus | De ronselaar | Gladde praatjesmaker die aan elke vechter geld verdient |
| Titus de Rekruut | Uitdager 1 | Nieuw, bang en eerlijk; gespaard wordt hij je Romeinse makker |
| Felix | Vervanger van Titus | Zelfde karakter als Titus, als je Titus niet spaart |
| Gaius Ferox | Uitdager 2 | Galliër die meer verdient aan weddenschappen dan aan winnen |
| Centurio Marcus Varro | Uitdager 3 | Veteraan die tegen jouw volk vocht; via hem word je opgeroepen |
| Ursus de Beer | Baas | Kampioen van Noviomagus |

## Gebied 3: Castellum

Je komt via Marcus Varro als Bataafse rekruut in het legerkamp van het Tiende Legioen. Hier ontmoet je je drie vaste makkers. Twee verhaallijnen lopen door elkaar:

- **De proef.** De Romeinen geloven niet dat een Germaan een echte soldaat kan worden. Je bewijst je tot je de eed aflegt aan Rome.
- **De dief in het kamp.** Er verdwijnen wapens en iedereen wijst naar de Germanen. Met je makkers zoek je uit wie het echt is. De dief blijkt de twijfelende Germaan uit je eigen makkers (Gerulf of Tammo): hij geeft wapens door aan zijn familie aan de overkant (Tammo) of aan zijn oude struikrovers (Gerulf). Jij kiest of je hem verraadt (Romein +) of dekt (Germaan +); het spel onthoudt deze keuze apart. Verraad je hem, dan wordt hij gestraft (Gerulf wordt veroordeeld tot de mijnen in het Hoogland) en neemt Ebbo, een stillere Germaan, zijn plaats in. Dek je hem, dan komt het later uit: je rivaal in Colonia ontdekt het en gebruikt het tegen je. Via hen komen de gestolen wapens bij de opstandelingen in de Venen terecht. Dekte je hem, dan zegt Gnaeus Pullo in de Venen: “Mijn mannen vielen door zwaarden met het stempel van jouw kamp.”
- **De vluchtende rekruut.** De nacht voor de eed wil Odo, een jonge Bataafse rekruut, weglopen. Je helpt hem (Germaan +) of meldt het bij de drilmeester (Romein +). Meld je het, dan krijgt hij latrinedienst en legt hij de eed alsnog af; vóór de eed is weglopen geen desertie. Help je hem, dan sluit hij zich aan bij de opstandelingen; daar staat de doodstraf op. Hij komt terug in het brandende dorp: gemeld als dankbare hulptroeper naast je, geholpen als een van de opstandelingen die daar worden opgepakt.

Brinno komt hier niet voor; je ontmoet hem voor het eerst in de Venen. De gevechten: (1) een legionair die Germanen haat, (2) een Germaanse hulptroeper die jou te Romeins vindt, (3) een oefengevecht tegen je makker de veteraan, die je test. Baas: de drilmeester, als laatste proef voor je eed.

| Personage | Rol | Karakter |
| --- | --- | --- |
| Servius Bruto | Uitdager 1 | Legionair die Germanen haat; groot, luid, noemt je alleen “barbaar” |
| Wulfric | Uitdager 2 | Bataafse hulptroeper die alleen voor het geld dient, Rome haat en jou te Romeins vindt |
| Decimus | Uitdager 3, vaste makker | Veteraan die je test in een oefengevecht; zegt weinig, maar het klopt |
| Optio Rufus Tertius | Baas | Drilmeester; keihard maar eerlijk, heeft nog nooit een rekruut gespaard |
| Tammo (of Gerulf Wolfshoofd) | Vaste makker, de dief | Twijfelende Germaan die tussen twee kanten in staat. Spaarde je Gerulf Wolfshoofd in het Woud, dan is hij het in plaats van Tammo (hij geeft wapens door aan zijn oude struikrovers; via hen komen ze bij de opstandelingen in de Venen) |
| Ebbo | Vaste makker na het verraad | Stille Germaan die zijn mond houdt en zijn werk doet |
| Titus of Felix | Vaste makker | De Romeinse jongen uit de arena |

## Gebied 4: De Venen

Je eerste opdracht als hulptroeper: opstandelingen opjagen in het mistige veen. Ondertussen verdwijnen er reizigers. De mensen zeggen dat de dwaallichten ze meelokken; het blijkt de Veenheks, een oude vrouw die reizigers met lichtjes het veen in lokt en berooft. Half bijgeloof, half echt. Brinno kom je hier kort tegen in de mist: jullie vechten even en hij zegt “Ik ken jou ergens van”.

**De keuze over Brinno.** Na het gevecht ligt Brinno verslagen en je makkers komen eraan. Je laat hem gaan (Germaan +) of je roept ze (Romein +). Hij ontsnapt hoe dan ook, maar hij heeft gezien wat je deed. Dit is het enige moment waarop je Brinno spaart of uitlevert; het spel onthoudt het apart.

| Rol | Personage | Wat we weten |
| --- | --- | --- |
| Uitdager | Oude Hemmo, de veenboer | Volgens de centurio verstopt hij opstandelingen. Hij geeft niets toe en vecht alleen om zijn huis te beschermen, beleefd: “Sorry jongen, ik moet wel.” Hij kent je stiekem van vroeger maar zegt niets; pas in het brandende dorp snap je waarom hij je zo aankeek |
| Uitdager | Gnaeus Pullo, de verdwaalde Romeinse verkenner | Half gek van de dwaallichten; valt iedereen aan, ook jou. Na het gevecht mompelt hij over “de vrouw met de lichtjes”: de eerste keer dat je van de Veenheks hoort. Daarna kies je of je hem in het veen laat liggen (Germaan +) of terugdraagt naar het kamp (Romein +). Draag je hem terug, dan vertelt hij in het brandende dorp aan de tribuun dat jij hem redde, en dat maakt het oefengevecht tegen de tribuun eerlijker |
| Uitdager | Moeder Wiske, de Veenheks | Laatste uitdager. Lokt reizigers met lichtjes het veen in en berooft ze. Liet je Ansgar de Stroper in het Woud gaan, dan is hij haar lokvogel; anders verdwijnen er minder reizigers |
| Baas | Moerwortel | Een veenreus van modder en wortels: het eerste monster van het spel. Je verslaat hem samen met je drie kampvuurmakkers. Zijn klappen vergiftigen je. Bij de helft van zijn leven scheurt hij wortels uit de grond en wordt hij groter |

**Na Moerwortel.**

- Moerwortel is daarna raid 1: met vrienden doe je hem opnieuw, voor zeldzame drops (zie Raids).
- Moerwortel laat een gifbetovering vallen: de eerste betovering die je vindt.
- Terug in het kamp staat Moeder Wiske, de Veenheks, onder de pleisters en blauwe plekken van jouw gevecht. Zij zet de gifbetovering op je wapen en verkoopt een paar simpele betoveringen.

## Gebied 5 tot en met 10: hoofdverhaal

Hoe ver elk gebied is, staat in "Stand van zaken" bovenaan. De zijmissies staan in een eigen sectie verderop.

### 5. Het brandende dorp (hulptroeper)

- **Vast:** je moet het dorp straffen, herkent het als je eigen dorp, Brinno roept je echte naam en je geheugen komt terug.
- **Uitgewerkt:** Marcus Varro stuurt je eenheid om een dorp te straffen dat opstandelingen hielp. Uitdagers: een Romeinse plunderaar die te ver gaat; de dorpssmid, de oude leerling van je vader Hartwig, die het smeedwerk van Hartwig op je armband herkent en stopt met vechten; en een soldaat uit je eigen eenheid die je tegenhoudt als je dorpelingen laat ontsnappen (dit gevecht krijg je alleen bij die keuze). Voer je het bevel uit, dan is de derde uitdager een jonge dorpeling met een hooivork. Na het gevecht beveelt de tribuun je hem te doden. Gehoorzaam je (Romein +), dan sterft hij. Weiger je (Germaan +), dan begint meteen het oefengevecht met de tribuun, dat uit de hand loopt. Het moment dat Brinno je naam roept, staat hier los van: het gaat om het besef dat je uit dit dorp komt. Baas: de tribuun die het bevel geeft alles te verbranden; een oefengevecht met hem loopt uit de hand en wordt een serieus gevecht.
- **Keuze:** het bevel uitvoeren, of stiekem dorpelingen laten ontsnappen. Oude Hemmo staat tussen de vluchtelingen; nu snap je waarom hij je zo aankeek. Laat je dorpelingen ontsnappen, dan neemt Decimus de straf op zich: “Ik stond op wacht.” Hij wordt gegeseld en zegt er nooit iets over, behalve bij het kampvuur: “Eén keer. Niet nog een keer.” Toonde je in de arena respect aan Marcus Varro, dan sta jij op de wacht bij de vluchtelingen en gelooft Varro jou; dan wordt niemand gestraft.
- **Odo, de vluchtende rekruut:** hielp je hem in Castellum vluchten, dan zit hij tussen de opstandelingen in het dorp en wordt hij opgepakt. Er komt geen keuze bij; Decimus zegt die avond bij het kampvuur één zin erover. Meldde je hem, dan staat hij als hulptroeper naast je.
- **Gerulf:** is hij je makker, dan geeft hij die avond bij het kampvuur toe dat hij al die tijd wist wie je bent. Hij zweeg omdat jullie elkaar in de hand hadden: wie de ander aangeeft, verraadt zichzelf. Is Tammo je makker, dan wist die het nooit.

| Personage | Rol |
| --- | --- |
| Pomponius de Hyena | Uitdager 1: Romeinse plunderaar die te ver gaat |
| Wido | Uitdager 2: dorpssmid, oude leerling van Hartwig |
| Flavius Afer | Uitdager 3 als je dorpelingen laat ontsnappen: soldaat uit je eigen eenheid |
| Adalbert | Uitdager 3 als je het bevel uitvoert: jongen met een hooivork. Daarna beveelt de tribuun je hem te doden; weigeren start het baasgevecht |
| Tribuun Septimius Saturninus | Baas: wil alles verbranden; het oefengevecht loopt uit de hand |

### 6. De Kust (onderofficier)

- **Vast:** Friese zeerovers, duinen en wadden.
- **Uitgewerkt:** je krijgt je eerste eigen groep (je makkers) en moet de graanschepen van Rome beschermen tegen Friese zeerovers. Gevechten in de duinen en op schepen. Uitdagers: een Romeinse scheepskapitein die zelf graan steelt en de zeerovers de schuld geeft, een Friese strandjutter die het wrak van een Romeins schip leegroofde, en een zeerover met een getemde zeehond. Baas: zeeroverskoning Okke Zoutbaard op zijn eigen schip, die ook Bataafse vissersdorpen plundert. Daarnaast vecht je met je makkers tegen de Wadworm, een zeemonster uit de wadden dat de zeerovers vereren: daarna raid 2.
- **Brinno:** de echte Brinno kwam van deze kust. Je ziet hem wapens ruilen met de zeerovers.
- **Keuze:** de buit delen met je mannen, of afdragen aan Rome.

| Personage | Rol |
| --- | --- |
| Sextus Navius | Uitdager 1: Romeinse scheepskapitein die zelf graan steelt en de zeerovers de schuld geeft |
| Ewout Wrakhout | Uitdager 2: Friese strandjutter die een Romeins wrak leegroofde |
| Tjalling en zeehond Snoet | Uitdager 3: zeerover met een getemde zeehond |
| Okke Zoutbaard | Baas: zeeroverskoning op zijn eigen schip; plundert ook Bataafse vissersdorpen, en daar is Rome de beschermer |
| De Wadworm | Zeemonster uit de wadden dat de zeerovers vereren; daarna raid 2 |

### 7. Het Hoogland (onderofficier)

- **Vast:** een stam die nooit voor Rome boog. Gerulf vecht hier naast je, wacht je op na je verraad, of zijn zoon neemt wraak. Verraadde je Gerulf in Castellum, dan werd hij veroordeeld tot de mijnen van Cornelius Vulpes. Hij ontsnapte naar de stam en wacht je daar op.
- **Uitgewerkt:** je moet de stam laten buigen vóór de winter. Gevechten in de mijnen en op de rotsen. Uitdagers: een mijnwerker met een houweel die in het donker van de mijn vecht, een zieneres van de stam die voorspelt dat jij hun ondergang bent (na het gevecht wordt zij de tweede magische winkel in het kamp), en een Romeinse mijnopzichter die de stam als slaven wil laten werken, eigenlijk de echte schurk. Baas: het stamhoofd, in een duel om de eer van de stam.
- **Brinno:** hij probeert de stam over te halen om mee te doen aan een nieuwe opstand.
- **Keuze:** de stam verslaan en ontwapenen, of een eerlijke vrede sluiten. Sluit je vrede, dan haalt Brinno de stam toch over voor de nieuwe opstand en staan ze in gebied 10 tegenover je. Ontwapenen voorkomt dat.

| Personage | Rol |
| --- | --- |
| Ruthard Steenhand | Uitdager 1: mijnwerker met een houweel, vecht in het donker van de mijn |
| Oude Gunna | Uitdager 2: zieneres van de stam; daarna de tweede magische winkel |
| Cornelius Vulpes | Uitdager 3: Romeinse mijnopzichter die de stam als slaven wil laten werken |
| Adelmar Rotsvast | Baas: stamhoofd, in een duel om de eer van de stam |

**De baas hangt af van je meter.** Sta je aan de Romeinse kant, dan is het duel met Adelmar het eindgevecht en is Cornelius gewoon uitdager 3. Sta je aan de Germaanse kant, dan blijkt na het duel dat Cornelius de stam als slaven wil inzetten: hij wordt de echte baas en Adelmar vecht aan jouw kant.

### 8. Over de Rijn (aanvoerder van een cohort)

- **Vast:** de vrije Germanen en de zieneres Veleda; de meeste fantasy.
- **Uitgewerkt:** Rome stuurt je met je cohort over de Rijn om Veleda gevangen te nemen, voordat ze een nieuwe opstand voorspelt. Haar toren staat aan de Lippe. Uitdagers: een Bructerse berserker die geen pijn voelt, een schildmaagd die Veleda beschermt, en een overgelopen Romein die nu voor de Germanen vecht. Baas: Nidhögg, de draak uit de oude verhalen, die Veleda’s toren bewaakt; daarna is hij raid 3. Het is de enige draak in het spel.
- **Brinno:** Veleda voorspelt hem iets over jou, en jij hoort het.
- **Keuze:** Veleda uitleveren aan Rome, of haar laten gaan. Laat je haar gaan, dan voorspelt ze de opstand die in gebied 10 veel doden kost. Lever je haar uit, dan redt dat levens, maar je volk vergeeft het je niet.

| Personage | Rol |
| --- | --- |
| Ulfhednar | Uitdager 1: Bructerse berserker die geen pijn voelt |
| Sigrun | Uitdager 2: schildmaagd die Veleda beschermt |
| Quintus Rebilus | Uitdager 3: overgelopen Romein die nu voor de Germanen vecht |
| Nidhögg | Baas: de draak bij Veleda’s toren; daarna raid 3 |

### 9. Colonia (prefect van een ruiterafdeling)

- **Vast:** de grote Romeinse stad, politiek en een rivaal die jouw plek wil. Dekte je Gerulf of Tammo, dan ontdekt de rivaal dat hier. Lucius komt hier terug, als hulp of als vijand.
- **Rang:** je wordt prefect van een ruiterafdeling (*ala*), de echte stap na aanvoerder van een cohort. Het past bij je volk: de Bataven stonden bekend om hun ruiters, die met paard en al de Rijn overzwommen.
- **Uitgewerkt:** je wordt gehuldigd als held, maar je rivaal, tribuun Calvus, probeert je te laten vallen. Gevechten in de stad, de havens en een toernooi voor de stadhouder. Baas: de kampioen van Calvus in het toernooi.
- **Brinno:** een boodschap op je kamer: “We zien elkaar bij Vetera.”
- **Keuze:** Calvus terugpakken met zijn eigen geheimen, of eerlijk blijven.

**Het rivaalsysteem.** Je rivaal, tribuun Calvus, wil niet dat jij slaagt in het Romeinse leger. Hoe meer je de Germanen hebt geholpen, hoe sterker hij en de drie uitdagers van Colonia worden: hij gebruikt alles wat je deed tegen je, beledigt je ermee en geeft zijn vechters er buffs door. De speler ziet precies welke buff er is en waardoor. Speelde je juist Romeins, dan heeft Calvus weinig tegen je en zijn hij en zijn uitdagers zwakker; om dat te compenseren is de baas van Colonia dan moeilijker.

- **Buffs per keuze en via de meter.** Elke belangrijke keuze geeft een eigen, benoemde buff (bijvoorbeeld: je liet Brinno gaan, dus uitdager 1 doet meer schade). De meter bepaalt daarnaast hoe sterk het geheel is.
- **Eenmalige zijquest: terug in de arena.** In Colonia trekt iemand in twijfel of je echt zo goed bent als men zegt. Meldde je Odo in Castellum, dan is hij het: nu legionair, hij kent alleen verhalen over jou en wil zien of ze kloppen. Anders is het een onbekende jonge legionair. Je kunt dat bewijzen door één keer als gladiator in de arena van Colonia te vechten, voor een leuke beloning. Het is optioneel en staat het hoofdverhaal niet in de weg: je verliest je rang niet.
- **Hoofdverhaal blijft:** je wordt als held binnengehaald, Calvus probeert je te laten vallen, en de baas is zijn kampioen in een toernooi.

| Personage | Rol |
| --- | --- |
| Tribuun Aemilius Calvus | Je rivaal; geeft zijn vechters buffs op basis van jouw keuzes |
| Senator Publius Venenus | Uitdager 1: sluwe senator die liever met gif vecht dan met een zwaard |
| Lucius de Deserteur | Uitdager 2 als je hem in het Woud aangaf: hij werd veroordeeld tot de arena en Calvus kocht hem uit de gladiatorenschool van Colonia. Liet je hem gaan, dan werkt hij onder een andere naam in de haven, hoort de plannen van Calvus en waarschuwt je. Dan neemt Spiculus zijn plek in, een gladiator die Calvus heeft omgekocht |
| Praetoriaan Severus Ferro | Uitdager 3: elitesoldaat van de lijfwacht |
| Draco de Onverslagen | Baas: de kampioen van Calvus in het toernooi |

### 10. Vetera (generaal)

- **Vast:** twee eindbazen. Eerst Brinno: een eerlijk duel als je hem spaarde, anders vecht hij vuil. Leverde je hem in de Venen uit, dan sterft hij in het duel; zijn laatste woorden zijn “Zoon van Hartwig”. Daarna keert de Romeinse generaal zich tegen je; Titus (of Felix) vecht mee, en Brinno ook als je hem in de Venen spaarde. Dan staat hij ook bij je benoeming aan je zijde. Je verslaat de generaal en neemt zijn plek in.
- **De generaal** is Calvus, intussen legaat geworden. Hij wil na de slag Brinno’s dorp uitroeien, tegen het bevel van de stadhouder in. De stadhouder, die je in Colonia zag vechten, benoemt jou. Je meter bepaalt hoe dat voelt: Romeins is het een eer, met een triomftocht; Germaans benoemt Rome je omdat alleen jij de Bataven rustig kunt houden, net als Julius Civilis. Ook bepaalt de meter wie er naast je staat bij je benoeming en hoe je volk je noemt.
- **De stadhouder** is Petillius Cerialis, de echte Romeinse bevelhebber die in het jaar 70 bij Vetera tegen Civilis vocht. Calvus is zijn legaat.
- **Uitdagers:** de drie aanvoerders van Brinno, allemaal oude bekenden.

| Personage | Rol |
| --- | --- |
| Wulfric | Uitdager 1: uit Castellum; vond je altijd al te Romeins |
| Adelmar Rotsvast of Ulfhednar | Uitdager 2: Adelmar als je in het Hoogland vrede sloot (zijn stam vecht mee), anders Ulfhednar de berserker |
| Sigrun | Uitdager 3: wil wraak als je Veleda uitleverde; liet je Veleda gaan, dan vecht ze voor de opstand die Veleda voorspelde |
| Brinno | Eerste eindbaas |
| Legaat Aemilius Calvus | Tweede eindbaas |
| Stadhouder Petillius Cerialis | Benoemt jou tot generaal |

## Raids

Het hele spel heeft maar 4 raids, verspreid over het verhaal. De meeste bazen zijn gewoon personages in het verhaal en komen niet terug als raid. Een raid gaat open zodra je zijn gebied hebt gehaald, zodat vrienden kunnen afspreken: “Jij zit in gebied 5? Dan kunnen we raid 1 en 2 doen.” De eerste keer is een raid een verhaalgevecht met je drie kampvuurmakkers, als een soort uitleg. Daarna kun je hem opnieuw doen, maar alleen met vrienden, niet meer met je makkers.

| Raid | Gaat open na | Baas |
| --- | --- | --- |
| 1 | Gebied 4, de Venen | Moerwortel, de veenreus |
| 2 | Gebied 6, de Kust | De Wadworm, een zeemonster uit de wadden |
| 3 | Gebied 8, over de Rijn | Nidhögg, de draak bij Veleda’s toren |
| 4 | Gebied 10, na het verhaal | Magusanus, de hoofdgod van de Bataven |

- **Minimaal 1 vriend.** Zonder een andere speler zegt het spel: “Te gevaarlijk.” Maximaal 4 spelers, net als in het verhaal; met minder spelers is het moeilijker maar niet onmogelijk.
- **Zeldzame drops.** Met een vriend kun je een zeldzaam wapen krijgen dat sterk is tegen die baas.
- **Voorbeeld, Moerwortel:** Moerkloof, een zeldzame bijl die extra schade doet tegen Moerwortel, omdat een bijl door wortels hakt. Er valt hooguit één bijl per raid, en het spel kiest willekeurig wie hem krijgt.

* **De baas is sterker als raid:** meer leven per extra speler, en een nieuwe fase die je in het verhaal niet zag. Bij Moerwortel: wortels die spelers vastgrijpen.

**Raid 4: Magusanus.** De hoofdgod van de Bataven; zijn tempel stond bij Empel en is echt opgegraven. De Romeinen vereerden hem als Hercules Magusanus, dus hij is Germaans en Romeins tegelijk.

- **Waarom:** jouw benoeming, een Bataaf aan het hoofd van Rome, wekt hem in zijn tempel. Hij wil weten aan welke kant je staat.
- **Twee fasen:** eerst Magusanus met knots en donder (Germaans); op de helft van zijn leven wordt hij Hercules, met leeuwenhuid en Romeinse discipline. Je meter bepaalt met welke fase hij begint.
- **Zeldzame drop:** de knots van Magusanus.

- **Pas zichtbaar als ze open zijn.** Een raid verschijnt pas in het menu op het moment dat je hem hebt vrijgespeeld; eerder zie je hem niet en kun je hem niet doen.
- **Geen missies die als raid werken.** De huidige missie “De draak van de Veluwe” (Nidhögg, in Noviomagus) gaat eruit; Nidhögg komt terug als de draak in gebied 8 en daarna als raid 3.

## Zijmissies

Kort en grappig, met personages die je al kent, en nooit een raid. Eén missie per gebied, met een wapen of geld als beloning. Uitzonderingen: het brandende dorp (gebied 5) is daar te serieus voor, Colonia (gebied 9) heeft de arenaquest en Vetera (gebied 10) is de eindslag.

| Gebied | Missie | Idee |
| --- | --- | --- |
| 1 | De tuniek van Hrodulf | Kale Hrodulf heeft het koud. Gaf je hem zijn lompen terug, dan wil hij een betere tuniek; liet je hem naakt lopen, dan wil hij wraak, en die is vooral sneu. |
| 2 | De gokschuld van Gaius | Schuldeisers zitten achter Gaius Ferox aan. Je vecht tegen twee knokploegen of betaalt zijn schuld af. |
| 3 | Het zwaard van Decimus | Het oude zwaard van Decimus ligt tussen de gestolen wapens. Je haalt het terug voordat iemand vragen stelt. |
| 4 | De koe van Hemmo | De koe van Oude Hemmo is het veen in gelopen, achter de dwaallichtjes aan. |
| 6 | Snoet is weg | Tjallings zeehond is ontsnapt en bijt nu Romeinse soldaten. |
| 7 | Licht in de mijn | Ruthard Steenhand durft zijn mijn niet meer in. Er zit iets in het donker. |
| 8 | Het drinkgelag | De Bructeren vertrouwen je pas als je een berserker onder tafel drinkt, en daarna verslaat. |

## Kampvuurgesprekken

- **Opbouw:** per gebied één gesprek, en jij kiest met welke makker.
- **Mening:** elke makker heeft een mening over jou van -3 tot +3. Elke makker let op iets anders:
  - **Titus (of Felix):** gaat omhoog bij Romeinse keuzes.
  - **Gerulf, Tammo of Ebbo:** gaat omhoog bij Germaanse keuzes.
  - **Decimus:** let niet op de kant, maar op eerlijkheid: doe je wat je zegt? Het zilver van Gaius weigeren en niemand voor jou laten opdraaien, telt bij hem.
- **Gevolgen:**
  - Op +3 krijgt een makker een kleine bonus in gevechten: Titus beschermt je met zijn schild, Decimus geeft raad, je Germaanse makker (Gerulf, Tammo of Ebbo) raakt in woede.
  - Op -3 zegt hij niets meer bij het kampvuur.

## Bijnamen en de meter

- **De meter:** een balk op je bord, met een wolfskop (Germaan) links en een adelaar (Romein) rechts.
- **Bijnamen volgens de meter:**

  | Meter | Bijnaam |
  | --- | --- |
  | -100 tot -60 | de Rode Bataaf |
  | -60 tot -20 | Wolfshart |
  | -20 tot +20 | de Bataaf |
  | +20 tot +60 | de Trouwe |
  | +60 tot +100 | de Romeinse Hond. Romeinen noemen je dan de Adelaar. |

- **Bijnamen voor daden** gaan voor de meter:
  - **de Genadige:** je spaarde Lucius, Gerulf en Brinno
  - **de Slachter:** je doodde Adalbert en maakte Gerulf af

  Zo blijft het aantal ingesproken bijnamen klein: acht in totaal.

## Besluiten

- **Het einde ligt vast:** je wordt hoe dan ook generaal van Rome. Je keuzes veranderen alleen hoe dat voelt: wie naast je staat, wie je vervloekt en hoe je volk je noemt.

* **Geheugenverlies:** je weet aan het begin niet wie je bent. Halverwege ontdek je dat je zelf in de opstand tegen Rome vocht.

- **Keerpunt in het brandende dorp:** je moet het dorp straffen, herkent het als je eigen dorp en je geheugen komt terug.

* **Geen droomflitsen.** In de Venen versla je een Germaanse kennis (geen familie) die zegt: “Ik ken jou ergens van.” Hij heet Brinno en stond in de opstand naast je. Hij ontsnapt altijd; jouw keuze (sparen of uitleveren) bepaalt alleen of hij je later dankbaar is of haat. In het brandende dorp roept hij je echte naam en komt je geheugen terug.

- **Brinno is de eerste van twee eindbazen (gebied 10).** Hij leidt het Germaanse leger in de laatste slag. Spaarde je hem in de Venen, dan biedt hij een eerlijk duel aan (“Jij liet mij gaan, nu laat ik jou kiezen”). Wilde je hem uitleveren, dan wil hij alleen jou, vecht hij vuil en sterft hij in het duel.

* **Kampvuurgesprekken tussen de gebieden.** Vanaf Castellum heb je makkers in je eenheid. ‘s Avonds praat je met een van hen; zo leer je ze kennen en hun mening over jou verschuift met je keuzes.

- **Elk gebied heeft een eigen verhaallijn en een eigen baas.** Het blijft een zwaarden-en-sandalengame: sterker worden staat centraal.
- **Brinno komt vanaf de Venen (gebied 4) in elk gebied één keer subtiel terug,** niet vaker.

* **Drie vaste makkers uit je legioen,** die je vanaf Castellum leert kennen. Met hen voer je de kampvuurgesprekken en zij vechten met je mee tegen Moerwortel:
  - Titus (of Felix), een Romeinse jongen, net als jij nieuw, die Germanen niet vertrouwt maar jou misschien wel;
  - Decimus (altijd dezelfde, de vaste rots in de groep), een oude veteraan die weinig zegt, maar als hij iets zegt, klopt het;
  - Gerulf Wolfshoofd (als je hem in het Woud spaarde, nu ook opgeroepen) of anders Tammo, een andere Germaan in Romeinse dienst die net als jij twijfelt en jouw keuzes spiegelt.

- **Keuzes: een meter plus een paar losse keuzes.**
  - De meter Germaan ↔ Romein (-100 tot +100) schuift bij elke keuze en bepaalt het algemene: stemregels, prijzen per plek, welke wapens je vrijspeelt, je bijnaam en hoe het einde voelt.
  - Voor een handvol belangrijke personen (Ansgar, Lucius, Gerulf, Titus, Marcus Varro, de dief en Odo in Castellum, Gnaeus Pullo en Brinno) onthoudt het spel apart wat je deed, zodat zij later terugkomen.
  - Geen goede of foute kant: beide kanten leveren iets op. Daarom heeft een Germaanse keuze ook een prijs die je later voelt (zie gebied 5, 7 en 8), en zijn er Germaanse schurken die echt pijn doen, zoals Okke Zoutbaard.
  - Veel kleine keuzes onderweg, zoals een Germaanse bedelaar geld geven of niet.
- **Gebied 10 heeft twee eindbazen: eerst Brinno, dan een Romeinse generaal.** Na de slag wil de generaal, Calvus, Brinno’s dorp uitroeien of jou ophangen omdat je in de opstand vocht. Titus (of Felix) vecht met je mee tegen hem, en Brinno ook als je hem in de Venen spaarde. Je verslaat de generaal en de stadhouder benoemt je in zijn plaats.

* **Je “echte naam” is “zoon van” je vader.** De speler kiest zelf een naam in de karaktermaker, maar die kan niet ingesproken worden. Daarom roept Brinno in het brandende dorp “Zoon van Hartwig!”. Je vader, Hartwig, was de smid van het dorp, geen bekende aanvoerder.

- **Magische winkels zijn zeldzaam.** Elk gebied heeft een eigen kamp, maar alleen een paar kampen hebben iemand die magische spullen verkoopt. Zo blijft dat bijzonder. Gebied 4: Moeder Wiske, de Veenheks (de eerste betoveringen). Gebied 7: de zieneres van de stam in het Hoogland (de tweede magische winkel).

## Open voorstellen

Toegevoegd op 21 december 2026. Niets hiervan is besloten. Per punt staan het probleem, de opties en een voorstel.

### 1. Hoe weet Calvus dat je in de opstand vocht?

**Probleem.** In gebied 10 wil Calvus je ophangen omdat je in de opstand vocht, maar nergens staat hoe hij dat weet.

**Opties.**

1. Brinno roept in gebied 5 je naam waar tribuun Saturninus bij is. Het komt in diens verslag, en Calvus vindt dat verslag in Colonia.
2. Calvus hoort het van iemand die je eerder tegenkwam: van Gerulf als je hem dekte, of van Lucius als je hem aangaf.
3. Brinno zegt het bij Vetera hardop, waar het hele leger bij is.

**Voorstel: 1.** Het verslag wordt in Colonia een van de buffs van Calvus: "Hij weet wie je bent." In Vetera gebruikt hij het tegen je.

### 2. Wie wil Calvus uitroeien?

**Probleem.** "Brinno's dorp" heeft geen duidelijke plek. Brinno komt van de kust (gebied 6), en je eigen dorp is in gebied 5 al gestraft.

**Opties.**

1. De gevangen opstandelingen na de slag: Calvus wil ze allemaal laten executeren.
2. Brinno's dorp aan de kust, dat ver van Vetera ligt.
3. De Bataafse hulptroepen in Vetera, jouw eigen mannen. Calvus wil ze decimeren, elke tiende man ter dood, omdat Bataven in opstand kwamen.

**Voorstel: 3.** Decimeren was een echte Romeinse straf, en het raakt precies het thema: een Germaan in Romeinse dienst die zijn eigen mannen moet beschermen. De tekst "Brinno's dorp" wordt dan "de Bataafse hulptroepen".

### 3. Je makkers aan het einde

**Probleem.** Alleen Titus (of Felix) vecht mee tegen Calvus. Decimus en je Germaanse makker komen in het einde niet voor, terwijl hun mening daar het mooist zou uitbetalen.

**Opties.**

1. Alle drie je makkers vechten altijd mee.
2. Titus vecht altijd mee. Decimus en je Germaanse makker vechten alleen mee als hun mening over jou 0 of hoger is.
3. Elke makker krijgt een eigen moment in de slag, bij een van de drie uitdagers.

**Voorstel: 2.** Zo tellen de kampvuurgesprekken echt mee voor het einde.

### 4. Gerulf in het Hoogland en daarna

**Probleem.** Gerulf (of zijn zoon) komt terug in het Hoogland, maar staat niet bij de uitdagers, en na gebied 7 staat nergens wat er met hem gebeurt.

**Opties.**

1. Als vijand (je verraadde Gerulf, of het is zijn zoon) neemt hij de plek in van uitdager 1, Ruthard Steenhand. Ruthard blijft in de zijmissie "Licht in de mijn". Na zijn nederlaag vlucht hij, en daarmee is zijn verhaal klaar. Als makker vecht Gerulf mee in het baasgevecht en blijft hij je makker tot het einde.
2. Als vijand is hij een extra gevecht vóór de baas.
3. Hij vecht niet, maar je hebt alleen een gesprek met hem.

**Voorstel: 1.** Het past in de vaste opbouw van 3 uitdagers en 1 baas, en Gerulfs verhaal krijgt een duidelijk einde.

### 5. Waarom word je na gebied 5 gepromoveerd?

**Probleem.** Je oefengevecht met tribuun Saturninus loopt uit de hand, en in gebied 6 ben je onderofficier. Waarom word je niet gestraft?

**Opties.**

1. Saturninus overleeft en dient een klacht in, maar Varro of Pullo dekt je.
2. Saturninus sterft in de chaos van het brandende dorp, en de opstandelingen krijgen de schuld.
3. Je wordt weggestuurd naar de kust, uit het zicht van de tribuun. Daar heeft Rome iemand nodig die de Friezen verstaat.

**Voorstel: 1 en 3, met droge humor.** Saturninus dient een klacht in, en Rome stuurt je zo ver mogelijk weg: naar de kust, als onderofficier. Hoe dat voelt, hangt af van je eerdere keuzes:

- Toonde je Varro respect of redde je Pullo: dan is het een eervolle promotie.
- Anders: dan is het een strafpost, die toevallig ook een promotie is.

### 6. De tijdlijn

**Probleem.** Het spel begint na de verloren opstand van het jaar 70. Maar Cerialis versloeg Civilis juist in 70 bij Vetera. Brinno's opstand speelt dus ná de echte slag.

**Opties.**

1. Het spel speelt in 70 en 71. Brinno's opstand is een laatste opflakkering na Civilis. Cerialis is "de stadhouder die het jaar ervoor Civilis bij Vetera versloeg".
2. Vervang Cerialis door een verzonnen stadhouder, en laat de echte jaartallen los.
3. De slag in gebied 10 ís de echte slag bij Vetera. Dan begint het spel eerder, in 69, maar dan klopt "de verloren opstand" aan het begin niet meer.

**Voorstel: 1.** De historische haak blijft, en alleen de jaartallen in de tekst veranderen.
