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
| 1 tot en met 8 | Uitgewerkt: verhaal, uitdagers, baas, keuzes en namen |
| 9, Colonia | Bijna: nog open zijn wie Lucius vervangt als je hem liet gaan (voorstel: een omgekochte gladiator), namen voor de senator en de praetoriaan (voorstel: senator Gaius Venenus, praetoriaan Severus Ferro) en wie in de arenaquest aan je twijfelt (voorstel: een jonge legionair die alleen verhalen over jou kent) |
| 10, Vetera | De kern ligt vast (twee eindbazen: eerst Brinno, dan de Romeinse generaal). Nog open: of de generaal Calvus is, de uitdagers en de namen |

**Nog te bespreken**

- Zijmissies. De huidige missies in `src/data/missies.js` ("Rovers in de nacht", "Twee tegen twee") wil de maker anders doen. Missies mogen geen raids zijn.
- De kampvuurgesprekken met de makkers: wat ze zeggen en hoe hun mening verschuift.
- De lijst met bijnamen en hoe de meter Germaan en Romein in beeld komt.
- Raid 4 (Nidhögg) is nog een "misschien".
- Vijf gaten in het verhaal, elk met opties en een voorstel: zie "Open voorstellen" onderaan.

**Wat dit betekent voor de code (later, nog niets gedaan)**

- De missie "De draak van de Veluwe" (Nidhögg) in `src/data/missies.js` gaat eruit; Nidhögg (`src/data/monsters.js`) komt alleen terug als raid 4.
- Raids verschijnen pas in het menu als ze zijn vrijgespeeld.
- Alle verteltekst staat in `src/data/verhaal.js` en is ingesproken. Een nieuwe of gewijzigde regel heeft een nieuwe opname nodig. Daarom roept Brinno "Zoon van Hartwig!" en niet de naam die de speler kiest in de karaktermaker (`src/schermen/maker.js`; je speelt altijd een man).
- De ronselaar heeft in de code nog geen naam; hier heet hij Aulus Crispus.
- Betoveringen bestaan al (`src/spel/mods.js`), net als gevechten met bondgenoten en de basis voor raids (`src/spel/naspel.js`). De publieksmeter (-100 tot +100) en `vlaggen.js` passen bij de meter Germaan en Romein en de losse keuzes.

## Kern en toon

Batavieren is een grotendeels lineair verhaal over een Bataaf die van naakte dorpsjongen opklimt tot generaal van Rome, en onderweg steeds moet kiezen: Germaan of Romein. De speler moet zich één voelen met zijn karakter. Dat komt niet uit grote vertakkingen, maar uit kleine keuzes die later terugkomen.

- **Toon:** zwaarden en sandalen met droge humor (de kale man in jouw kleren), af en toe serieus als het om je volk gaat.
- **Inspiratie:** Zwaarden en Sandalen (setting), Baldur’s Gate (keuzes en personages die terugkomen), Knights of Pen and Paper (luchtige gebieden met vaste opbouw), RuneScape (gebieden, wapens zoeken, raids met vrienden).
- **Structuur per gebied:** nieuw gebied, nieuwe mensen, nieuwe wapens, 3 uitdagers en 1 baas. Daarnaast heeft het hele spel maar 3 of 4 raids, die opengaan naarmate je verder komt in het verhaal.
- **Fantasy:** de wereld is historisch (Germania Inferior, jaar 70), met af en toe een fantasy-uitstapje zoals een draak.
- **Wat al in het spel zit:** de proloog (wakker worden zonder kleren), het woud met 4 vechters, de arena van Noviomagus met 4 vechters en de draak als missie (die missie gaat eruit, zie Raids). Dit document bouwt daarop voort; de code blijft voorlopig onaangeroerd.

## Hoofdpersoon en grote verhaalboog

Je speelt een Bataaf uit Noviomagus (Nijmegen) die na de verloren opstand van het jaar 70 naakt en zonder geheugen wakker wordt in een dorpje vlak bij de stad. Stap voor stap ontdek je wie je bent, en kies je wat voor man je wordt binnen het Romeinse leger.

1. **Wakker worden (gebied 1).** Naakt in het dorp naast Noviomagus. Je vecht je kleren terug en hoort de naam Wolfshoofd. Je weet nog niet wie je bent.
2. **Terug naar de stad (gebied 2).** In Noviomagus herkennen mensen je half. De arena geeft geld en een naam. Na je overwinning neemt de ronselaar je mee naar Marcus Varro: Bataven moeten weer dienen voor Rome.
3. **Opgeroepen (gebied 3 en 4).** In Castellum word je rekruut en leer je je drie vaste makkers kennen. In de Venen vecht je als hulptroeper (auxilia) tegen andere Germanen en ontmoet je Brinno. Hier beginnen de echte keuzes: spaar je de Germaan, of doe je wat de centurio zegt?
4. **Opklimmen.** Van soldaat naar onderofficier, dan aanvoerder van je eigen cohort. Elke rang is een gebied met een eigen baas.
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
| Wat zeg je? | Een korte reactie na een gevecht: genadig, trots of grappig | Bepaalt je bijnaam |

**De meter Germaan ↔ Romein.** Elke keuze schuift een meter van -100 (Germaan) tot +100 (Romein). Hij bepaalt stemregels, prijzen per plek, welke wapens je vrijspeelt, je bijnaam en hoe het einde voelt.

**Bijnamen.** Dorpelingen en tegenstanders noemen je naar wat je deed: de Genadige, de Slachter, de Rode Bataaf, de Romeinse Hond. Een bijnaam staat op je bord en wordt in teksten uitgesproken.

## Gebied 1: het dorp en het woud bij Noviomagus

Je wordt naakt wakker aan de rand van een dorpje, een halve dag lopen van Noviomagus. De vier vechters hieronder zitten al in het spel; nieuw is de keuze na elk gevecht. Elke keuze schuift de meter; alleen Lucius en Gerulf komen later terug.

| Personage | Rol | Wat hij wil | Keuze | Later |
| --- | --- | --- | --- | --- |
| Kale Hrodulf | Uitdager 1 | Vond je naakt en nam je kleren: “Wie niet waakt, verliest zijn tuniek.” | Laat je hem naakt lopen, of geef je hem zijn lompen terug? | Alleen de meter |
| Ansgar de Stroper | Uitdager 2 | Jaagt illegaal in het woud; Rome is voor hem gewoon de nieuwe landheer | Laat je hem de haas houden, of breng je hem bij de Romeinse wacht? | Alleen de meter |
| Lucius de Deserteur | Uitdager 3 | Romein die uit het leger vluchtte, moe van vechten | Geef je hem aan (Romein +) of laat je hem gaan (Germaan +)? | Komt terug in Colonia: als hulp als je hem liet gaan, als vijand als je hem aangaf |
| Gerulf Wolfshoofd | Baas | Liet je beroven omdat hij weet dat je een opstandeling bent met een prijs op je hoofd | Afmaken of laten gaan? | Gespaard: hij wordt in Castellum je makker (de twijfelende Germaan). In het Hoogland vecht hij naast je, of wacht hij je op als je hem verraadde. Afgemaakt: Hrolf neemt zijn plek als makker in, en in het Hoogland zweert Gerulfs zoon wraak |

**Einde van het gebied.** De Romeinse ronselaar, Aulus Crispus, heeft alles gezien. Hoe je met Lucius omging, bepaalt zijn eerste zin: “Een Bataaf die deserteurs aangeeft. Rome kan jou gebruiken.” of “Je liet een deserteur lopen. Gevaarlijk, Bataaf. Maar je kunt vechten.”

## De tien gebieden

De volgorde van de tien gebieden ligt vast. Gebied 1 tot en met 4 zijn uitgewerkt; voor 5 tot en met 10 staat de baas hieronder als voorstel. Tien gebieden van naakt wakker worden tot generaal, met de ontdekking van wie je bent precies halverwege (gebied 5). Gebied 1 en 2 zitten al in het spel; 3 tot en met 7 staan al op de kaart; 8 tot en met 10 zijn nieuw. Wat je onderweg meemaakt, werken we per gebied samen uit.

| # | Gebied | Wat er gebeurt | Baas | Jouw rang |
| --- | --- | --- | --- | --- |
| 1 | Het Woud, bij een dorp naast Noviomagus | Naakt wakker, kleren terugvechten, de struikrovers | Gerulf Wolfshoofd | Niemand |
| 2 | Noviomagus | De arena; daarna komt het bevel dat Bataven weer voor Rome moeten dienen | Ursus de Beer | Arenavechter |
| 3 | Castellum | Training bij het Tiende Legioen: de proef en de dief in het kamp. Je leert je drie vaste makkers kennen | Optio Rufus Tertius, de drilmeester | Rekruut |
| 4 | De Venen | Eerste opdracht: opstandelingen opjagen in de mist. De Veenheks, en je eerste ontmoeting met Brinno | Moerwortel | Hulptroeper |
| 5 | Het brandende dorp | Je moet het dorp straffen, maar herkent het: hier woonde je. Je geheugen komt terug: je vocht in de opstand | Tribuun Lucilius Saturninus | Hulptroeper |
| 6 | De Kust | Friese zeerovers, gevechten op schepen en in de duinen. Je voert voor het eerst mannen aan | Zeeroverskoning Wado Zoutbaard | Onderofficier |
| 7 | Het Hoogland | Een stam die nooit voor Rome boog. Gerulf Wolfshoofd (of zijn zoon) komt hier terug | Stamhoofd Hrodgar Rotsvast, of mijnopzichter Cornelius Vulpes (hangt af van je meter) | Onderofficier |
| 8 | Over de Rijn | Het land van de vrije Germanen en de zieneres Veleda, die de opstand voorspelde. Hier zit de meeste fantasy | Fafnar, de draak bij Veleda’s toren | Aanvoerder van een cohort |
| 9 | Colonia | De grote Romeinse stad: politiek, intriges en een Romein die jouw plek wil. Lucius komt terug, en een gedekte dief komt hier uit | Draco de Onverslagen, kampioen van tribuun Aemilius Calvus | Prefect |
| 10 | Vetera, het legerkamp aan de Rijn | Het laatste grote gevecht tegen een Germaans leger, aangevoerd door Brinno, je oude strijdmakker. Daarna keert de Romeinse generaal zich tegen je; je verslaat hem met Titus (of Felix) en neemt zijn plek in | Brinno, daarna de Romeinse generaal | Generaal |

## Gebied 2: Noviomagus

De arena zit al in het spel: Titus de Rekruut, Gaius Ferox, Centurio Marcus Varro en kampioen Ursus de Beer. Nieuw voor het verhaal:

- **Titus sparen of niet.** Na het gevecht kies je of je Titus spaart. Gespaard wordt hij later de Romeinse jongen onder je vaste makkers. Niet gespaard: dan is het een onbekende rekruut met hetzelfde karakter en een andere naam.
- **Gaius Ferox biedt je zilver** als je hem laat winnen. Aannemen levert geld op, maar het publiek merkt het.
- **Marcus Varro spuugt op je volk.** Na het gevecht verneder je hem voor het publiek (Germaan +) of toon je respect (Romein +). Dat bepaalt hoe hij je straks bij het leger ontvangt.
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
- **De dief in het kamp.** Er verdwijnen wapens en iedereen wijst naar de Germanen. Met je makkers zoek je uit wie het echt is. De dief blijkt de twijfelende Germaan uit je eigen makkers (Gerulf of Hrolf): hij geeft wapens aan zijn familie aan de overkant. Jij kiest of je hem verraadt (Romein +) of dekt (Germaan +); het spel onthoudt deze keuze apart. Verraad je hem, dan wordt hij gestraft en neemt Ebbo, een stillere Germaan, zijn plaats in. Dek je hem, dan komt het later uit: je rivaal in Colonia ontdekt het en gebruikt het tegen je.

Brinno komt hier niet voor; je ontmoet hem voor het eerst in de Venen. De gevechten: (1) een legionair die Germanen haat, (2) een Germaanse hulptroeper die jou te Romeins vindt, (3) een oefengevecht tegen je makker de veteraan, die je test. Baas: de drilmeester, als laatste proef voor je eed.

| Personage | Rol | Karakter |
| --- | --- | --- |
| Servius Bruto | Uitdager 1 | Legionair die Germanen haat; groot, luid, noemt je alleen “barbaar” |
| Wulfric | Uitdager 2 | Bataafse hulptroeper die alleen voor het geld dient, Rome haat en jou te Romeins vindt |
| Decimus | Uitdager 3, vaste makker | Veteraan die je test in een oefengevecht; zegt weinig, maar het klopt |
| Optio Rufus Tertius | Baas | Drilmeester; keihard maar eerlijk, heeft nog nooit een rekruut gespaard |
| Hrolf (of Gerulf Wolfshoofd) | Vaste makker, de dief | Twijfelende Germaan die tussen twee kanten in staat. Spaarde je Gerulf Wolfshoofd in het Woud, dan is hij het in plaats van Hrolf (hij geeft wapens door aan zijn oude struikrovers) |
| Ebbo | Vaste makker na het verraad | Stille Germaan die zijn mond houdt en zijn werk doet |
| Titus of Felix | Vaste makker | De Romeinse jongen uit de arena |

## Gebied 4: De Venen

Je eerste opdracht als hulptroeper: opstandelingen opjagen in het mistige veen. Ondertussen verdwijnen er reizigers. De mensen zeggen dat de dwaallichten ze meelokken; het blijkt de Veenheks, een oude vrouw die reizigers met lichtjes het veen in lokt en berooft. Half bijgeloof, half echt. Brinno kom je hier kort tegen in de mist: jullie vechten even, hij zegt “Ik ken jou ergens van” en is weg.

| Rol | Personage | Wat we weten |
| --- | --- | --- |
| Uitdager | Oude Hemmo, de veenboer | Volgens de centurio verstopt hij opstandelingen. Hij geeft niets toe en vecht alleen om zijn huis te beschermen, beleefd: “Sorry jongen, ik moet wel.” Hij kent je stiekem van vroeger maar zegt niets; pas in het brandende dorp snap je waarom hij je zo aankeek |
| Uitdager | Gnaeus Pullo, de verdwaalde Romeinse verkenner | Half gek van de dwaallichten; valt iedereen aan, ook jou. Na het gevecht mompelt hij over “de vrouw met de lichtjes”: de eerste keer dat je van de Veenheks hoort |
| Uitdager | Moeder Wiske, de Veenheks | Laatste uitdager. Lokt reizigers met lichtjes het veen in en berooft ze |
| Baas | Moerwortel | Een veenreus van modder en wortels: het eerste monster van het spel. Je verslaat hem samen met je drie kampvuurmakkers. Zijn klappen vergiftigen je. Bij de helft van zijn leven scheurt hij wortels uit de grond en wordt hij groter |

**Na Moerwortel.**

- Moerwortel is daarna raid 1: met vrienden doe je hem opnieuw, voor zeldzame drops (zie Raids).
- Moerwortel laat een gifbetovering vallen: de eerste betovering die je vindt.
- Terug in het kamp staat Moeder Wiske, de Veenheks, onder de pleisters en blauwe plekken van jouw gevecht. Zij zet de gifbetovering op je wapen en verkoopt een paar simpele betoveringen.

## Gebied 5 tot en met 10: hoofdverhaal

Gebied 5 tot en met 8 zijn uitgewerkt, gebied 9 bijna, gebied 10 alleen in grote lijnen (zie "Stand van zaken" bovenaan). Zijmissies komen later.

### 5. Het brandende dorp (hulptroeper)

- **Vast:** je moet het dorp straffen, herkent het als je eigen dorp, Brinno roept je echte naam en je geheugen komt terug.
- **Uitgewerkt:** Marcus Varro stuurt je eenheid om een dorp te straffen dat opstandelingen hielp. Uitdagers: een Romeinse plunderaar die te ver gaat; de dorpssmid, de oude leerling van je vader Hartwig, die het smeedwerk van Hartwig op je armband herkent en stopt met vechten; en een soldaat uit je eigen eenheid die je tegenhoudt als je dorpelingen laat ontsnappen (dit gevecht krijg je alleen bij die keuze). Voer je het bevel uit, dan is de derde uitdager een jonge dorpeling met een hooivork, en die moet je echt doden. Het moment dat Brinno je naam roept, staat hier los van: het gaat om het besef dat je uit dit dorp komt. Baas: de tribuun die het bevel geeft alles te verbranden; een oefengevecht met hem loopt uit de hand en wordt een serieus gevecht.
- **Keuze:** het bevel uitvoeren, of stiekem dorpelingen laten ontsnappen. Oude Hemmo staat tussen de vluchtelingen; nu snap je waarom hij je zo aankeek.

| Personage | Rol |
| --- | --- |
| Pomponius de Hyena | Uitdager 1: Romeinse plunderaar die te ver gaat |
| Wido | Uitdager 2: dorpssmid, oude leerling van Hartwig |
| Marcus Afer | Uitdager 3 als je dorpelingen laat ontsnappen: soldaat uit je eigen eenheid |
| Adalbert | Uitdager 3 als je het bevel uitvoert: jongen met een hooivork, die je moet doden |
| Tribuun Lucilius Saturninus | Baas: wil alles verbranden; het oefengevecht loopt uit de hand |

### 6. De Kust (onderofficier)

- **Vast:** Friese zeerovers, duinen en wadden.
- **Uitgewerkt:** je krijgt je eerste eigen groep (je makkers) en moet de graanschepen van Rome beschermen tegen Friese zeerovers. Gevechten in de duinen en op schepen. Uitdagers (besloten): een Romeinse scheepskapitein die zelf graan steelt en de zeerovers de schuld geeft, een Friese strandjutter die het wrak van een Romeins schip leegroofde, en een zeerover met een getemde zeehond. Baas: zeeroverskoning Wado Zoutbaard op zijn eigen schip. Daarnaast vecht je met je makkers tegen de Wadworm, een zeemonster uit de wadden dat de zeerovers vereren: daarna raid 2.
- **Brinno:** de echte Brinno kwam van deze kust. Je ziet hem wapens ruilen met de zeerovers.
- **Keuze:** de buit delen met je mannen, of afdragen aan Rome.

Gebied 6 is uitgewerkt.

| Personage | Rol |
| --- | --- |
| Sextus Navius | Uitdager 1: Romeinse scheepskapitein die zelf graan steelt en de zeerovers de schuld geeft |
| Ewout Wrakhout | Uitdager 2: Friese strandjutter die een Romeins wrak leegroofde |
| Tjalling en zeehond Snoet | Uitdager 3: zeerover met een getemde zeehond |
| Wado Zoutbaard | Baas: zeeroverskoning op zijn eigen schip |
| De Wadworm | Zeemonster uit de wadden dat de zeerovers vereren; daarna raid 2 |

### 7. Het Hoogland (onderofficier)

- **Vast:** een stam die nooit voor Rome boog. Gerulf vecht hier naast je, wacht je op na je verraad, of zijn zoon neemt wraak.
- **Uitgewerkt:** je moet de stam laten buigen vóór de winter. Gevechten in de mijnen en op de rotsen. Uitdagers (besloten): een mijnwerker met een houweel die in het donker van de mijn vecht, een zieneres van de stam die voorspelt dat jij hun ondergang bent (na het gevecht wordt zij de tweede magische winkel in het kamp), en een Romeinse mijnopzichter die de stam als slaven wil laten werken, eigenlijk de echte schurk. Baas: het stamhoofd, in een duel om de eer van de stam.
- **Brinno:** hij probeert de stam over te halen om mee te doen aan een nieuwe opstand.
- **Keuze:** de stam verslaan en ontwapenen, of een eerlijke vrede sluiten.

| Personage | Rol |
| --- | --- |
| Ruthard Steenhand | Uitdager 1: mijnwerker met een houweel, vecht in het donker van de mijn |
| Oude Gunna | Uitdager 2: zieneres van de stam; daarna de tweede magische winkel |
| Cornelius Vulpes | Uitdager 3: Romeinse mijnopzichter die de stam als slaven wil laten werken |
| Hrodgar Rotsvast | Baas: stamhoofd, in een duel om de eer van de stam |

**De baas hangt af van je meter.** Sta je aan de Romeinse kant, dan is het duel met Hrodgar het eindgevecht en is Cornelius gewoon uitdager 3. Sta je aan de Germaanse kant, dan blijkt na het duel dat Cornelius de stam als slaven wil inzetten: hij wordt de echte baas en Hrodgar vecht aan jouw kant.

### 8. Over de Rijn (aanvoerder van een cohort)

- **Vast:** de vrije Germanen en de zieneres Veleda; de meeste fantasy.
- **Uitgewerkt:** Rome stuurt je met je cohort over de Rijn om Veleda gevangen te nemen, voordat ze een nieuwe opstand voorspelt. Haar toren staat aan de Lippe. Uitdagers (besloten): een Bructerse berserker die geen pijn voelt, een schildmaagd die Veleda beschermt, en een overgelopen Romein die nu voor de Germanen vecht. Baas: de draak uit de oude verhalen, die Veleda’s toren bewaakt; daarna is hij raid 3.
- **Brinno:** Veleda voorspelt hem iets over jou, en jij hoort het.
- **Keuze:** Veleda uitleveren aan Rome, of haar laten gaan.

Gebied 8 is uitgewerkt.

| Personage | Rol |
| --- | --- |
| Ulfhednar | Uitdager 1: Bructerse berserker die geen pijn voelt |
| Sigrun | Uitdager 2: schildmaagd die Veleda beschermt |
| Quintus Rebilus | Uitdager 3: overgelopen Romein die nu voor de Germanen vecht |
| Fafnar | Baas: de draak bij Veleda’s toren; daarna raid 3 |

### 9. Colonia (prefect)

- **Vast:** de grote Romeinse stad, politiek en een rivaal die jouw plek wil. Dekte je Gerulf of Hrolf, dan ontdekt de rivaal dat hier. Lucius komt hier terug, als hulp of als vijand.
- **Uitgewerkt:** je wordt gehuldigd als held, maar je rivaal, tribuun Calvus, probeert je te laten vallen. Gevechten in de stad, de havens en een toernooi voor de stadhouder. Baas: de kampioen van Calvus in het toernooi.
- **Brinno:** een boodschap op je kamer: “We zien elkaar bij Vetera.”
- **Keuze:** Calvus terugpakken met zijn eigen geheimen, of eerlijk blijven.

**Het rivaalsysteem (besloten).** Je rivaal, tribuun Calvus, wil niet dat jij slaagt in het Romeinse leger. Hoe meer je de Germanen hebt geholpen, hoe sterker hij en de drie uitdagers van Colonia worden: hij gebruikt alles wat je deed tegen je, beledigt je ermee en geeft zijn vechters er buffs door. De speler ziet precies welke buff er is en waardoor. Speelde je juist Romeins, dan heeft Calvus weinig tegen je en zijn hij en zijn uitdagers zwakker; om dat te compenseren is de baas van Colonia dan moeilijker.

- **Buffs per keuze en via de meter.** Elke belangrijke keuze geeft een eigen, benoemde buff (bijvoorbeeld: je liet Brinno gaan, dus uitdager 1 doet meer schade). De meter bepaalt daarnaast hoe sterk het geheel is.
- **Eenmalige zijquest: terug in de arena.** In Colonia trekt iemand in twijfel of je echt zo goed bent als men zegt. Je kunt dat bewijzen door één keer als gladiator in de arena van Colonia te vechten, voor een leuke beloning. Het is optioneel en staat het hoofdverhaal niet in de weg: je verliest je rang niet.
- **Hoofdverhaal blijft:** je wordt als held binnengehaald, Calvus probeert je te laten vallen, en de baas is zijn kampioen in een toernooi.

| Personage | Rol |
| --- | --- |
| Tribuun Aemilius Calvus | Je rivaal; geeft zijn vechters buffs op basis van jouw keuzes |
| Een sluwe senator | Uitdager 1: vecht liever met gif dan met een zwaard |
| Lucius de Deserteur | Uitdager 2 als je hem in het Woud aangaf; liet je hem gaan, dan waarschuwt hij je juist voor Calvus en neemt een ander zijn plek in |
| Een praetoriaan | Uitdager 3: elitesoldaat van de lijfwacht |
| Draco de Onverslagen | Baas: de kampioen van Calvus in het toernooi |

### 10. Vetera (generaal)

- **Vast:** twee eindbazen. Eerst Brinno: een eerlijk duel als je hem spaarde, anders vecht hij vuil. Daarna keert de Romeinse generaal zich tegen je; Titus (of Felix) vecht mee, en Brinno ook als je hem ooit spaarde. Je verslaat de generaal en neemt zijn plek in.
- **Voorstel:** de generaal is Calvus, intussen legaat geworden. Je meter bepaalt wie er naast je staat bij je benoeming en hoe je volk je noemt.

## Raids

Het hele spel heeft maar 3 of 4 raids, verspreid over het verhaal. De meeste bazen zijn gewoon personages in het verhaal en komen niet terug als raid. Een raid gaat open zodra je zijn gebied hebt gehaald, zodat vrienden kunnen afspreken: “Jij zit in gebied 5? Dan kunnen we raid 1 en 2 doen.” De eerste keer is een raid een verhaalgevecht met je drie kampvuurmakkers, als een soort uitleg. Daarna kun je hem opnieuw doen, maar alleen met vrienden, niet meer met je makkers.

| Raid | Gaat open na | Baas |
| --- | --- | --- |
| 1 | Gebied 4, de Venen | Moerwortel, de veenreus |
| 2 | Gebied 6, de Kust | De Wadworm, een zeemonster uit de wadden |
| 3 | Gebied 8, over de Rijn | Fafnar, de draak bij Veleda’s toren |
| 4 (misschien) | Gebied 10, na het verhaal | Nidhögg in zijn eigen hol |

- **Minimaal 1 vriend.** Zonder een andere speler zegt het spel: “Te gevaarlijk.” Maximaal 4 spelers, net als in het verhaal; met minder spelers is het moeilijker maar niet onmogelijk.
- **Zeldzame drops.** Met een vriend kun je een zeldzaam wapen krijgen dat sterk is tegen die baas.
- **Voorbeeld, Moerwortel:** Moerkloof, een zeldzame bijl die extra schade doet tegen Moerwortel, omdat een bijl door wortels hakt. Er valt hooguit één bijl per raid, en het spel kiest willekeurig wie hem krijgt.

* **De baas is sterker als raid:** meer leven per extra speler, en een nieuwe fase die je in het verhaal niet zag. Bij Moerwortel: wortels die spelers vastgrijpen.

- **Pas zichtbaar als ze open zijn.** Een raid verschijnt pas in het menu op het moment dat je hem hebt vrijgespeeld; eerder zie je hem niet en kun je hem niet doen.
- **Geen missies die als raid werken.** De huidige missie “De draak van de Veluwe” (Nidhögg, in Noviomagus) gaat eruit; Nidhögg komt alleen terug als raid 4.

## Besluiten

- **Het einde ligt vast:** je wordt hoe dan ook generaal van Rome. Je keuzes veranderen alleen hoe dat voelt: wie naast je staat, wie je vervloekt en hoe je volk je noemt.

* **Geheugenverlies:** je weet aan het begin niet wie je bent. Halverwege ontdek je dat je zelf in de opstand tegen Rome vocht.

- **Keerpunt in het brandende dorp:** je moet het dorp straffen, herkent het als je eigen dorp en je geheugen komt terug.

* **Geen droomflitsen.** In de Venen versla je een Germaanse kennis (geen familie) die zegt: “Ik ken jou ergens van.” Hij heet Brinno en stond in de opstand naast je. Hij ontsnapt altijd; jouw keuze (sparen of uitleveren) bepaalt alleen of hij je later dankbaar is of haat. In het brandende dorp roept hij je echte naam en komt je geheugen terug.

- **Brinno is de eerste van twee eindbazen (gebied 10).** Hij leidt het Germaanse leger in de laatste slag. Spaarde je hem in de Venen, dan biedt hij een eerlijk duel aan (“Jij liet mij gaan, nu laat ik jou kiezen”). Wilde je hem uitleveren, dan wil hij alleen jou en vecht hij vuil.

* **Kampvuurgesprekken tussen de gebieden.** Vanaf Castellum heb je makkers in je eenheid. ‘s Avonds praat je met een van hen; zo leer je ze kennen en hun mening over jou verschuift met je keuzes.

- **Elk gebied heeft een eigen verhaallijn en een eigen baas.** Het blijft een zwaarden-en-sandalengame: sterker worden staat centraal.
- **Brinno komt vanaf de Venen (gebied 4) in elk gebied één keer subtiel terug,** niet vaker.

* **Drie vaste makkers uit je legioen,** die je vanaf Castellum leert kennen. Met hen voer je de kampvuurgesprekken en zij vechten met je mee tegen Moerwortel:
  - Titus (of Felix), een Romeinse jongen, net als jij nieuw, die Germanen niet vertrouwt maar jou misschien wel;
  - Decimus (altijd dezelfde, de vaste rots in de groep), een oude veteraan die weinig zegt, maar als hij iets zegt, klopt het;
  - Gerulf Wolfshoofd (als je hem in het Woud spaarde, nu ook opgeroepen) of anders Hrolf, een andere Germaan in Romeinse dienst die net als jij twijfelt en jouw keuzes spiegelt.

- **Keuzes: een meter plus een paar losse keuzes.**
  - De meter Germaan ↔ Romein (-100 tot +100) schuift bij elke keuze en bepaalt het algemene: stemregels, prijzen per plek, welke wapens je vrijspeelt, je bijnaam en hoe het einde voelt.
  - Voor een handvol belangrijke personen (Brinno, Titus, Lucius, Gerulf en de dief in Castellum) onthoudt het spel apart wat je deed, zodat zij later terugkomen.
  - Geen goede of foute kant: beide kanten leveren iets op.
  - Veel kleine keuzes onderweg, zoals een Germaanse bedelaar geld geven of niet.
- **Gebied 10 heeft twee eindbazen: eerst Brinno, dan een Romeinse generaal.** Na de slag wil de generaal (bijvoorbeeld je rivaal uit Colonia) Brinno’s dorp uitroeien of jou ophangen omdat je in de opstand vocht. Titus (of Felix) vecht met je mee tegen hem, en Brinno ook als je hem ooit spaarde. Je verslaat de generaal en neemt zijn plek in.

* **Je “echte naam” is “zoon van” je vader.** De speler kiest zelf een naam in de karaktermaker, maar die kan niet ingesproken worden. Daarom roept Brinno in het brandende dorp “Zoon van Hartwig!”. Je vader, Hartwig, was de smid van het dorp, geen bekende aanvoerder.

- **Magische winkels zijn zeldzaam.** Elk gebied heeft een eigen kamp, maar alleen een paar kampen hebben iemand die magische spullen verkoopt. Zo blijft dat bijzonder. Gebied 4: Moeder Wiske, de Veenheks (de eerste betoveringen). Gebied 7: de zieneres van de stam in het Hoogland (de tweede magische winkel).

## Open voorstellen

Toegevoegd op 19 december 2026. Niets hiervan is besloten. Per punt staan het probleem, de opties en een voorstel. Wat hierboven al besloten is, blijft staan tot de maker kiest.

### A. Waarom word je generaal, ook als Germaan?

**Probleem.** Je wordt altijd generaal van Rome, nadat je een Romeinse generaal hebt verslagen. Sta je sterk aan de Germaanse kant, dan is niet duidelijk wie jou benoemt.

**Opties.**

1. De stadhouder, voor wie je in Colonia het toernooi vocht, komt terug en benoemt je.
2. De generaal pleegt zelf verraad tegen Rome. Hij wil bijvoorbeeld de macht grijpen, zoals in het jaar van de vier keizers (69). Jij houdt hem tegen.
3. Je troepen roepen je uit tot generaal en Rome bevestigt dat achteraf, omdat het niet anders kan.

**Voorstel: 1 en 2 samen.** De generaal wil na de slag Brinno's dorp uitroeien, tegen het bevel van de stadhouder in. De stadhouder zag je in Colonia vechten en benoemt jou. De meter bepaalt hoe dat voelt:

- **Romeins:** het is een eer, met een triomftocht.
- **Germaans:** Rome benoemt je omdat alleen jij de Bataven rustig kunt houden, net als bij Julius Civilis: een Bataaf aan het hoofd van Romeinse troepen.

### B. Waarom zwijgt Gerulf?

**Probleem.** Gerulf weet in gebied 1 al dat je een opstandeling bent met een prijs op je hoofd. Spaar je hem, dan is hij vanaf Castellum je makker. Waarom haalde hij die prijs niet op, en waarom zegt hij tot gebied 5 niets?

**Opties.**

1. **Schuld:** hij vocht naast je in de opstand en liet je achter toen je gewond raakte.
2. **Angst:** als hij je aangeeft, komt uit dat hij zelf ook in de opstand vocht.
3. **Hebzucht:** hij wacht op een beter bod. Hoe hoger je komt, hoe meer je hoofd waard is.

**Voorstel: 2.** Gerulf kan je niet aangeven zonder zichzelf te verraden. Daarom liet hij je alleen beroven en liet hij je verder liggen. In Castellum zwijgt hij, omdat jullie elkaar nu allebei in de hand hebben. Als Brinno in het brandende dorp je naam roept, geeft Gerulf in een kampvuurgesprek toe dat hij het al die tijd wist.

Heb je Gerulf afgemaakt, dan verandert er niets: Hrolf wist het nooit.

### C. De keuze over Brinno in de Venen

**Probleem.** Volgens de besluiten ontsnapt Brinno altijd, en bepaalt sparen of uitleveren of hij je later dankbaar is of haat. Gebied 4 heeft voor die keuze nog geen scène. Gebied 10 zegt bovendien "als je hem ooit spaarde", alsof er meer dan één moment is.

**Opties.**

1. Na het korte gevecht in de mist ligt Brinno verslagen en je makkers komen eraan. Je laat hem gaan (Germaan +) of je roept ze (Romein +). Roep je ze, dan ontsnapt hij toch, maar hij heeft gezien wat je deed.
2. Brinno zakt weg in het veen. Je trekt hem eruit, of je laat hem zitten tot de patrouille komt.
3. De keuze komt later in het gebied: geef je Brinno's schuilplaats door aan de centurio of niet?

**Voorstel: 1.** Eén moment en één keuze, en het past bij "hij ontsnapt altijd". In gebied 10 wordt "ooit" dan "in de Venen".

### D. Hoe komt Lucius in Colonia terecht?

**Probleem.** Gaf je Lucius aan, dan zou hij als deserteur zijn terechtgesteld. Liet je hem gaan, dan kan hij niet zomaar rondlopen in een Romeinse stad.

**Opties.**

1. **Aangegeven:** Calvus kocht hem vrij van de doodstraf en sindsdien is Lucius zijn man.
2. **Aangegeven:** hij werd veroordeeld tot de arena. Dat was een echte Romeinse straf. Calvus kocht hem uit de gladiatorenschool van Colonia.
3. **Liet je hem gaan:** hij werkt onder een andere naam in de haven van Colonia en hoort daar de plannen van Calvus.

**Voorstel: 2 voor aangegeven, 3 voor laten gaan.** In beide gevallen hoort de arena van Colonia bij Lucius. Dat sluit aan op het open punt wie Lucius vervangt als je hem liet gaan (voorstel: een omgekochte gladiator). Het past ook bij de zijquest in de arena.

### E. Is Rome altijd de slechterik?

**Probleem.** De besluiten zeggen dat er geen goede of foute kant is. Toch is bij de grote keuzes de Romeinse optie vaak moreel fout: het dorp verbranden, of de stam als slaven laten werken. Ook veel Romeinse personages zijn schurken: Pomponius, Saturninus, Navius, Cornelius Vulpes en Calvus. Echte Germaanse schurken zijn er minder: Wulfric, Wado en de Veenheks.

**Opties.**

1. Geef de Germaanse keuze een prijs die de speler later voelt, zodat de Romeinse keuze verdedigbaar wordt.
2. Voeg Germaanse schurken toe die echt pijn doen, of maak bestaande schurken scherper.
3. Accepteer dat het spel bewust tegen Rome is, en haal "geen goede of foute kant" uit de besluiten.

**Voorstel: 1 en 2.** Een paar voorbeelden:

- **Brandend dorp:** laat je dorpelingen ontsnappen, dan krijgt een makker uit je eenheid de straf in jouw plaats.
- **Hoogland:** sluit je een eerlijke vrede, dan haalt Brinno de stam over voor de nieuwe opstand en staan ze in gebied 10 tegenover je. Ontwapenen voorkomt dat.
- **Over de Rijn:** laat je Veleda gaan, dan voorspelt ze de opstand die in gebied 10 veel doden kost. Lever je haar uit, dan redt dat levens, maar je volk vergeeft het je niet.
- **Kust:** Wado Zoutbaard plundert ook Bataafse vissersdorpen. Daar is Rome de beschermer.
