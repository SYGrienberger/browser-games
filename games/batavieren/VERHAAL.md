# Batavieren: verhaallijn en script

Laatst bijgewerkt: 22 december 2026. Dit is een ontwerpdocument: van de code in `src/` volgen gebied 1, 2 en 3 het al (zie [hoofdstuk 9](#9-gevolgen-voor-de-code)).

**Inhoud**

1. [Over dit document](#1-over-dit-document)
2. [Het verhaal in het kort](#2-het-verhaal-in-het-kort)
3. [Vaste regels](#3-vaste-regels)
4. [Keuzes, meter en bijnamen](#4-keuzes-meter-en-bijnamen)
5. [Makkers en kampvuur](#5-makkers-en-kampvuur)
6. [De tien gebieden](#6-de-tien-gebieden)
7. [Raids](#7-raids)
8. [Zijmissies](#8-zijmissies)
9. [Gevolgen voor de code](#9-gevolgen-voor-de-code)

## 1. Over dit document

Het verhaalontwerp is samen bedacht in gesprekken met de maker van het spel. Wie hier verder aan werkt (mens of Claude), leest eerst dit stuk.

**Hoe we samenwerken**

- Itereren in gesprek: stel korte vragen met 2 tot 4 concrete opties om op te schieten, en geef een voorstel. Bedenk niet alles zelf en schrijf niet eerst alles uit.
- Leg alleen vast wat besloten is. Een voorstel staat er duidelijk als voorstel.
- Na een wijziging: zeg precies wat er is weggehaald of veranderd.
- Simpel houden. Het blijft een zwaarden-en-sandalengame waarin sterker worden centraal staat; het verhaal is grotendeels lineair.
- Eerst het hoofdverhaal vastleggen, daarna pas de zijmissies.
- Eén feit, één plek. Details van een gebied staan in hoofdstuk 6; andere hoofdstukken verwijzen ernaar.

**Stand:** gebied 1 tot en met 10, de raids, zijmissies, kampvuurgesprekken en bijnamen zijn uitgewerkt.

**Nog te bespreken** (staat zo in het spel, maar is een voorstel):

- Hoeveel een keuze schuift: 5 bij Hrodulf, 10 bij Ansgar, Lucius en Gerulf.
- Welke kant Ansgar en Gerulf op schuiven: laten gaan is Germaan, naar de wacht of afmaken is Romein.
- Welke kant Titus op schuift: sparen is Romein +10, het publiek zijn bloed geven is Germaan +10. Marcus Varro schuift ook 10.
- Gaius biedt 40 sestertii. Zijn keuze gaat niet over je volk en schuift de meter dus niet.
- Dat Bataven na de opstand geen ijzer mogen kopen. Dat is verzonnen: zo krijgt elk gebied nieuwe wapens (zie [Per gebied](#per-gebied)). Echte Bataven hadden in het jaar 70 allang ijzer.

## 2. Het verhaal in het kort

Batavieren is een grotendeels lineair verhaal over een Bataaf die van naakte dorpsjongen opklimt tot generaal van Rome, en onderweg steeds moet kiezen: Germaan of Romein. De speler moet zich één voelen met zijn karakter. Dat komt niet uit grote vertakkingen, maar uit kleine keuzes die later terugkomen.

Je speelt een Bataaf uit Noviomagus (Nijmegen). Na de verloren opstand van Julius Civilis in het jaar 70 word je naakt en zonder geheugen wakker aan de bosrand, een halve dag lopen van de stad. Stap voor stap ontdek je wie je bent, en kies je wat voor man je wordt binnen het Romeinse leger. Het verhaal speelt in 70 en 71; de opstand van Brinno in gebied 10 is een laatste opflakkering na Civilis.

### Toon en inspiratie

- **Toon:** zwaarden en sandalen met droge humor (de kale man in jouw kleren), af en toe serieus als het om je volk gaat.
- **Wereld:** historisch (Germania Inferior, de jaren 70 en 71), met af en toe een fantasy-uitstapje zoals een draak.
- **Historische haak:** Julius Civilis, de leider van de Bataafse opstand, was zelf een Bataaf die officier was in het Romeinse leger. Jouw verhaal kan dat spiegelen.
- **Inspiratie:** Zwaarden en Sandalen (setting), Baldur’s Gate (keuzes en personages die terugkomen), Knights of Pen and Paper (luchtige gebieden met vaste opbouw), RuneScape (gebieden, wapens zoeken, raids met vrienden).

### De verhaalboog

1. **Wakker worden (gebied 1).** Je vecht je kleren terug en hoort de naam Wolfshoofd. Je weet nog niet wie je bent.
2. **Terug naar de stad (gebied 2).** In Noviomagus herkennen mensen je half. De arena geeft geld en een naam. Daarna moeten Bataven weer dienen voor Rome.
3. **Opgeroepen (gebied 3 en 4).** Je wordt rekruut, leert je makkers kennen en vecht als hulptroeper (auxilia) tegen andere Germanen. Hier beginnen de echte keuzes: spaar je de Germaan, of doe je wat de centurio zegt?
4. **Wie ben je echt? (gebied 5).** Brinno roept je echte naam. Je ontdekt dat je zelf in de opstand vocht, aan de kant van de Germanen. Daarom werd je beroofd en voor dood achtergelaten.
5. **Opklimmen (gebied 6 tot en met 9).** Van onderofficier naar aanvoerder van je eigen cohort en prefect van een ruiterafdeling.
6. **Generaal (gebied 10).** Eerst versla je Brinno, dan keert de Romeinse generaal zich tegen je. Je verslaat hem en neemt zijn plek in. Hoe je volk, je oude vijanden en je bondgenoten reageren, hangt af van wie je hebt gespaard en verslagen.

### Per gebied

| # | Gebied | Jouw rang | Kort | Baas |
| --- | --- | --- | --- | --- |
| 1 | [Het Woud](#gebied-1-het-woud) | Niemand | Naakt wakker worden en je kleren terugvechten | Gerulf Wolfshoofd |
| 2 | [Noviomagus](#gebied-2-noviomagus) | Arenavechter | De arena, en daarna de oproep voor het leger | Ursus de Beer |
| 3 | [Castellum](#gebied-3-castellum) | Rekruut | Training tot je eed; een wapendief onder je eigen makkers | Optio Rufus Tertius |
| 4 | [De Venen](#gebied-4-de-venen) | Hulptroeper | Opstandelingen opjagen in de mist; je eerste ontmoeting met Brinno | Moerwortel (raid 1) |
| 5 | [Het brandende dorp](#gebied-5-het-brandende-dorp) | Hulptroeper | Je moet je eigen dorp straffen; je geheugen komt terug | Tribuun Septimius Saturninus |
| 6 | [De Kust](#gebied-6-de-kust) | Onderofficier | Met je eerste eigen groep tegen Friese zeerovers | Okke Zoutbaard; daarnaast de Wadworm (raid 2) |
| 7 | [Het Hoogland](#gebied-7-het-hoogland) | Onderofficier | Een stam die nooit boog, moet buigen vóór de winter | Adelmar Rotsvast of Cornelius Vulpes |
| 8 | [Over de Rijn](#gebied-8-over-de-rijn) | Aanvoerder van een cohort | Zieneres Veleda gevangennemen; de meeste fantasy | Nidhögg (raid 3) |
| 9 | [Colonia](#gebied-9-colonia) | Prefect van een ruiterafdeling | Als held gehuldigd, terwijl rivaal Calvus je keuzes tegen je uitspeelt | Draco de Onverslagen |
| 10 | [Vetera](#gebied-10-vetera) | Wordt generaal | De laatste slag, en daarna het verraad van je eigen generaal | Brinno, daarna legaat Calvus |

**Wapens en pantser** volgen je rang, elk gebied een stap beter:

| # | Gemaakt van | Waarom je het hier pas krijgt |
| --- | --- | --- |
| 1 | Hout, steen en leer | De Romeinen namen na de opstand al het ijzer mee |
| 2 | Koper en brons | Je hebt geld, maar ijzer mag een Bataaf niet kopen |
| 3 | Legerijzer | Je bent rekruut: Rome geeft het je zelf |
| 4 | Moerasijzer | Uit het veen, en het neemt gif goed op |
| 5 | Smeedwerk van Hartwig | Uit de smidse van je vader |
| 6 | Zeeroversijzer | Buit van Friese schepen |
| 7 | Bergstaal | Het eerste echte staal, uit de mijnen |
| 8 | Staal met runen | Van de vrije Germanen over de Rijn |
| 9 | Staal met zilver | Je bent prefect |
| 10 | Verguld staal | Je wordt generaal |

Een Romein draagt vanaf het begin ijzer, zoals Lucius en Varro. Hoe het in het spel zit: [uitrusting](docs/uitrusting.md#de-trap-waar-spullen-van-gemaakt-zijn).

Na het verhaal volgt [raid 4](#raid-4-magusanus): de Bataafse god Magusanus, alleen met vrienden.

## 3. Vaste regels

**Verhaal**

- **Het einde ligt vast.** Je wordt hoe dan ook generaal van Rome. Je keuzes veranderen hoe dat voelt: waar je het viert, wie naast je staat, wie je vervloekt en hoe je volk je noemt. Drie eindes, elk met een eigen scène (gebied 10).
- **Geheugenverlies, zonder droomflitsen.** Je weet aan het begin niet wie je bent. Precies halverwege, in gebied 5, komt je geheugen terug doordat Brinno je naam roept.
- **Je “echte naam” is “Zoon van Hartwig”.** De naam die de speler kiest, kan niet ingesproken worden. Je vader, Hartwig, was de smid van het dorp, geen bekende aanvoerder.
- **Brinno is een oude strijdmakker, geen familie.** Hij stond in de opstand naast je. Vanaf de Venen (gebied 4) komt hij in elk gebied één keer subtiel terug, niet vaker. In gebied 1 tot en met 3 komt hij niet voor.

**Opbouw**

- **Elk gebied** heeft een eigen verhaallijn, nieuwe mensen, nieuwe wapens, 3 uitdagers en 1 baas. De volgorde van de gebieden ligt vast.
- **Het hele spel heeft 4 raids,** die opengaan naarmate je verder komt in het verhaal.
- **Magische winkels zijn zeldzaam.** Elk gebied heeft een eigen kamp, maar alleen in gebied 4 (Moeder Wiske) en gebied 7 (Oude Gunna) verkoopt iemand magische spullen.

## 4. Keuzes, meter en bijnamen

Keuzes veranderen het pad niet, wel wie je later tegenkomt en hoe mensen je noemen. Er is geen goede of foute kant: beide kanten leveren iets op. Daarom heeft ook een Germaanse keuze een prijs die je later voelt (zie gebied 5, 7 en 8), en zijn er Germaanse schurken die echt pijn doen, zoals Okke Zoutbaard.

### Soorten keuzes

| Soort | Voorbeeld | Wat het later doet |
| --- | --- | --- |
| Sparen of afmaken | Na de winst: laat je hem gaan of lever je hem uit? | Belangrijke personen komen terug als makker, bondgenoot of wraakzuchtige vijand |
| Germaan of Romein | Een gevangen Germaan smeekt om genade; de centurio kijkt toe | Schuift je meter |
| Kleine keuzes, veel onderweg | Een Germaanse bedelaar geld geven of niet | Schuift je meter |
| Wat zeg je? | Een korte reactie na een gevecht: genadig, trots of grappig | Schuift je meter |

### De meter Germaan ↔ Romein

- Elke keuze schuift de meter, van -100 (Germaan) tot +100 (Romein).
- Hij bepaalt stemregels, prijzen per plek, welke wapens je vrijspeelt, je bijnaam, wie je onderweg overvalt en welk van de drie eindes je krijgt.
- In beeld is het een balk op je bord, met een wolfskop (Germaan) links en een adelaar (Romein) rechts.

### Keuzes die het spel apart onthoudt

Naast de meter onthoudt het spel bij deze personen wat je deed. De details staan bij het gebied zelf.

| Keuze | Gebied | Komt terug in |
| --- | --- | --- |
| Ansgar: laten gaan of naar de wacht | 1 | 4 |
| Lucius: laten gaan of aangeven | 1 | 9 |
| Gerulf: sparen of afmaken | 1 | 3, 5, 7 en 10 |
| Titus: sparen of niet | 2 | 3 en 10 |
| Marcus Varro: respect of vernedering | 2 | 3 en 5 |
| De dief: verraden of dekken | 3 | 4, 7 en 9 |
| Odo: melden of helpen vluchten | 3 | 5 en 9 |
| Gnaeus Pullo: terugdragen of laten liggen | 4 | 5 |
| Brinno: laten gaan of uitleveren | 4 | 9 en 10 |
| De dorpelingen: straffen of laten ontsnappen | 5 | 5 |
| De stam: ontwapenen of vrede | 7 | 10 |
| Veleda: uitleveren of laten gaan | 8 | 10 |

### Bijnamen

Dorpelingen en tegenstanders noemen je bij je bijnaam. Hij staat op je bord en wordt in teksten uitgesproken. Een bijnaam voor een daad gaat vóór een bijnaam volgens de meter.

| Waardoor | Bijnaam |
| --- | --- |
| Daad: je spaarde Lucius, Gerulf en Brinno | de Genadige |
| Daad: je doodde Adalbert en maakte Gerulf af | de Slachter |
| Meter -100 tot -60 | de Rode Bataaf |
| Meter -60 tot -20 | Wolfshart |
| Meter -20 tot +20 | de Bataaf |
| Meter +20 tot +60 | de Trouwe |
| Meter +60 tot +100 | de Romeinse Hond; Romeinen noemen je de Adelaar |

Zo blijft het aantal ingesproken bijnamen klein: acht in totaal.

## 5. Makkers en kampvuur

Vanaf Castellum (gebied 3) heb je drie vaste makkers. Zij vechten met je mee tegen Moerwortel en in de andere verhaalgevechten die later een raid worden.

| Plek | Wie | Karakter | Zijn mening stijgt bij |
| --- | --- | --- | --- |
| De Romeinse jongen | Titus, of Felix als je Titus niet spaarde | Net als jij nieuw; vertrouwt Germanen niet, maar jou misschien wel | Romeinse keuzes |
| De veteraan | Decimus, altijd dezelfde | De vaste rots in de groep; zegt weinig, maar als hij iets zegt, klopt het | Eerlijkheid: doen wat je zegt, het zilver van Gaius weigeren, niemand voor jou laten opdraaien |
| De twijfelende Germaan | Gerulf als je hem spaarde, anders Tammo; Ebbo als je de dief verraadde | Twijfelt net als jij en spiegelt jouw keuzes; Ebbo is stiller, houdt zijn mond en doet zijn werk | Germaanse keuzes |

**Kampvuurgesprekken**

- ’s Avonds praat je met je makkers. Per gebied stelt elk van hen je één vraag, en later komt hij op je antwoord terug. Soms praten er twee met elkaar, en kies jij wie gelijk heeft.
- Elke makker heeft een mening over jou van -3 tot +3, die verschuift met je keuzes. Daar komt bij wat jullie samen meemaken: samen is dat jullie band.

**Wat een mening doet**

- **Vanaf 0** kan hij met je meelopen. Dan helpt hij je één keer per gevecht: Titus gooit brood, Felix leidt af, Decimus houdt zijn schild voor je, Gerulf rolt zakken, Tammo laat struikelen, Ebbo gooit zijn bijl.
- **Op +3, +6 en +9** vraagt hij je mee voor zijn eigen verhaal.
- **Op -3** zegt hij niets meer bij het kampvuur.
- **In Vetera** vechten Felix, Decimus en je Germaanse makker alleen mee tegen Calvus als jullie band 0 of hoger is. Titus vecht uit dankbaarheid altijd mee.

**Hun eigen verhaal** (drie missies elk, daarna een aandenken)

| Wie | Waar het over gaat | Aandenken |
| --- | --- | --- |
| Titus | Zijn moeder schrijft niet meer. Ze blijkt onderweg te zijn, met een kar vol meel, en wil één keer de zee zien | Een potje zee |
| Felix | Zijn ouders zouden hem hebben verkocht voor een ezel. De werver loog, en dertig brieven bleven liggen | De eenendertigste brief |
| Decimus | Cassius stal ooit een beurs, en Decimus kreeg de slagen. Na dertig jaar vindt hij hem, tussen elf weeskinderen | Een stukje zweep |
| Gerulf | Hij brengt de gestolen bel terug naar een dorp dat hem haat | De beste hoed |
| Tammo | Een smokkelaar wil zwaarden, en zijn zusje Femke is meegenomen. Ze bijt | Het belletje van de geit |
| Ebbo | Vroeger was hij de Zanger. Toen hij zong, keek niemand naar zee | Een snaar |

## 6. De tien gebieden

Alle tien gebieden zitten in het spel.

Elk gebied heeft dezelfde opbouw: verhaal, vechters, keuzes, en wat er terugkomt uit eerdere gebieden. Achter een keuze staat naar welke kant de meter schuift: (Germaan +) of (Romein +).

### Gebied 1: Het Woud

**Rang:** niemand. **Baas:** Gerulf Wolfshoofd.

**Verhaal.** Je wordt naakt wakker aan de bosrand, vlak bij een dorpje aan de rivier, een halve dag lopen van Noviomagus, en vecht je kleren terug. Dat dorpje is het kamp van dit gebied. De vier vechters zitten al in het spel; nieuw is de keuze na elk gevecht.

| Rol | Personage | Wie is het |
| --- | --- | --- |
| Uitdager 1 | Kale Hrodulf | Vond je naakt en nam je kleren: “Wie niet waakt, verliest zijn tuniek.” |
| Uitdager 2 | Ansgar de Stroper | Jaagt illegaal in het woud; Rome is voor hem gewoon de nieuwe landheer |
| Uitdager 3 | Lucius de Deserteur | Romein die uit het leger vluchtte, moe van vechten |
| Baas | Gerulf Wolfshoofd | Leider van de struikrovers. Liet je beroven omdat hij weet dat je een opstandeling bent met een prijs op je hoofd. Aangeven kan hij niet: dan komt uit dat hij zelf in de opstand vocht |

**Keuzes**

- **Hrodulf:** laat je hem naakt lopen (Romein +), of geef je hem zijn lompen terug (Germaan +)? Dit schuift alleen de meter.
- **Ansgar:** laat je hem de haas houden, of breng je hem bij de Romeinse wacht?
  - *Laten gaan:* hij lokt in de Venen voor geld reizigers naar Moeder Wiske, en jij bent er een van.
  - *Naar de wacht:* hij zit vast, er verdwijnen in de Venen minder reizigers en de veenboeren bedanken je. De Romeinse keuze beschermt hier je eigen volk.
- **Lucius:** laat je hem gaan (Germaan +) of geef je hem aan (Romein +)?
  - *Laten gaan:* hij werkt in Colonia onder een andere naam in de haven en helpt je.
  - *Aangeven:* hij wordt veroordeeld tot de arena en is in Colonia je vijand.
- **Gerulf:** laat je hem gaan of maak je hem af?
  - *Laten gaan:* hij wordt in Castellum je makker.
  - *Afmaken:* Tammo neemt zijn plek als makker in, en in het Hoogland zweert Gerulfs zoon wraak.

**Einde van het gebied.** De Romeinse ronselaar, Aulus Crispus, heeft alles gezien. Hoe je met Lucius omging, bepaalt zijn eerste zin:

- *Aangegeven:* “Een Bataaf die deserteurs aangeeft. Rome kan jou gebruiken.”
- *Laten gaan:* “Je liet een deserteur lopen. Gevaarlijk, Bataaf. Maar je kunt vechten.”

### Gebied 2: Noviomagus

**Rang:** arenavechter. **Baas:** Ursus de Beer.

**Verhaal.** Je vecht je omhoog in de arena, die al in het spel zit. Na je eerste gevecht mompelt iemand uit het publiek dat hij jouw gezicht kent uit het afgelopen jaar, maar hij kan er niet opkomen waarvan. Zo blijft het mysterie rond je geheugenverlies levend. Het is Wulfric, maar zijn naam hoor je pas in Castellum.

| Rol | Personage | Wie is het |
| --- | --- | --- |
| Uitdager 1 | Titus de Rekruut | Nieuw, bang en eerlijk |
| Uitdager 2 | Gaius Ferox | Galliër die meer verdient aan weddenschappen dan aan winnen |
| Uitdager 3 | Centurio Marcus Varro | Veteraan die tegen jouw volk vocht |
| Baas | Ursus de Beer | Kampioen van Noviomagus; bij hem hoort geen keuze |
| Ronselaar | Aulus Crispus | Gladde praatjesmaker die aan elke vechter geld verdient |

**Keuzes**

- **Titus:** het publiek wil bloed. Spaar je hem (Romein +) of niet (Germaan +)?
  - *Gespaard:* hij wordt in Castellum je Romeinse makker en blijft je uit dankbaarheid tot in Vetera altijd trouw.
  - *Niet gespaard:* Felix, een onbekende rekruut met hetzelfde karakter, neemt zijn plek in. Hij mist de blinde trouw van Titus.
- **Gaius Ferox** ligt verslagen in het zand en biedt je zilver als jij zegt dat hij won. Aannemen levert geld op, maar het publiek merkt het. Dit schuift de meter niet.
- **Marcus Varro** spuugt op je volk. Verneder je hem na het gevecht voor het publiek (Germaan +) of toon je respect (Romein +)? Dat bepaalt hoe hij je bij het leger ontvangt.
  - *Respect:* hij vertrouwt je in het brandende dorp. Een vroege Romeinse keuze maakt daar een Germaanse keuze makkelijker.

**Einde van het gebied.** Bataven moeten weer dienen voor Rome. Na Ursus komt Marcus Varro het zand in, de centurio van wie jij in de arena won. Wat hij zegt, hangt af van je keuze bij hem. Hij roept je op voor het leger: in Castellum draag je ijzer, en dat betaal je zelf.

### Gebied 3: Castellum

**Rang:** rekruut. **Baas:** Optio Rufus Tertius, de drilmeester.

**Verhaal.** Je komt als Bataafse rekruut in het legerkamp van het Tiende Legioen en leert je [drie vaste makkers](#5-makkers-en-kampvuur) kennen. Twee verhaallijnen lopen door elkaar:

- **De proef.** De Romeinen geloven niet dat een Germaan een echte soldaat kan worden. Je bewijst je tot je de eed aflegt aan Rome.
- **De dief in het kamp.** Er verdwijnen wapens en iedereen wijst naar de Germanen. Met je makkers zoek je uit wie het echt is. Het blijkt je eigen Germaanse makker: Tammo geeft de wapens door aan zijn familie aan de overkant, Gerulf aan zijn oude struikrovers. Via hen komen ze bij de opstandelingen in de Venen terecht.

| Rol | Personage | Wie is het |
| --- | --- | --- |
| Uitdager 1 | Servius Bruto | Legionair die Germanen haat; groot, luid, noemt je alleen “barbaar” |
| Uitdager 2 | Wulfric | Bataafse hulptroeper die alleen voor het geld dient, Rome haat en jou te Romeins vindt. Je herkent hem: hij is de man uit het publiek in Noviomagus |
| Uitdager 3 | Decimus | Je makker de veteraan, die je test in een oefengevecht |
| Baas | Optio Rufus Tertius | Keihard maar eerlijk, heeft nog nooit een rekruut gespaard; de laatste proef voor je eed |

**Keuzes**

- **De dief:** dek je hem (Germaan +) of verraad je hem (Romein +)?
  - *Dekken:* Gnaeus Pullo zegt in de Venen: “Mijn mannen vielen door zwaarden met het stempel van jouw kamp.” In Colonia ontdekt je rivaal het en gebruikt het tegen je.
  - *Verraden:* hij wordt gestraft en Ebbo neemt zijn plaats in. Was het Gerulf, dan wordt hij veroordeeld tot de mijnen in het Hoogland.
- **Odo, de vluchtende rekruut:** de nacht voor de eed wil deze jonge Bataaf weglopen. Help je hem (Germaan +) of meld je het bij de drilmeester (Romein +)?
  - *Helpen:* hij sluit zich aan bij de opstandelingen, en daar staat de doodstraf op. In het brandende dorp wordt hij opgepakt.
  - *Melden:* hij krijgt latrinedienst en legt de eed alsnog af, want vóór de eed is weglopen geen desertie. In het brandende dorp staat hij als dankbare hulptroeper naast je.

### Gebied 4: De Venen

**Rang:** hulptroeper. **Baas:** Moerwortel, daarna raid 1.

**Verhaal.** Je eerste opdracht: opstandelingen opjagen in het mistige veen. Ondertussen verdwijnen er reizigers. De mensen zeggen dat de dwaallichten ze meelokken; het blijkt de Veenheks, een oude vrouw die reizigers met lichtjes het veen in lokt en berooft. Half bijgeloof, half echt.

| Rol | Personage | Wie is het |
| --- | --- | --- |
| Uitdager 1 | Oude Hemmo, de veenboer | Verstopt volgens de centurio opstandelingen. Geeft niets toe en vecht alleen om zijn huis te beschermen: “Sorry jongen, ik moet wel.” Hij kent je van vroeger, maar zegt niets |
| Uitdager 2 | Gnaeus Pullo, de verdwaalde Romeinse verkenner | Half gek van de dwaallichten; valt iedereen aan, ook jou. Mompelt na het gevecht over “de vrouw met de lichtjes”: de eerste keer dat je van de Veenheks hoort |
| Uitdager 3 | Moeder Wiske, de Veenheks | Lokt reizigers met lichtjes het veen in en berooft ze |
| Baas | Moerwortel | Een veenreus van modder en wortels: het eerste monster van het spel. Zijn klappen vergiftigen je. Op de helft van zijn leven scheurt hij wortels uit de grond en wordt hij groter. Je verslaat hem samen met je makkers |

**Brinno.** Je komt hem kort tegen in de mist. Jullie vechten even en hij zegt: “Ik ken jou ergens van.”

**Keuzes**

- **Brinno:** na het gevecht ligt hij verslagen en je makkers komen eraan. Laat je hem gaan (Germaan +) of roep je ze (Romein +)? Hij ontsnapt hoe dan ook, maar hij heeft gezien wat je deed. Dit is het enige moment waarop je Brinno spaart of uitlevert.
- **Gnaeus Pullo:** laat je hem in het veen liggen (Germaan +) of draag je hem terug naar het kamp (Romein +)?
  - *Terugdragen:* hij vertelt in het brandende dorp aan de tribuun dat jij hem redde. Dat maakt het gevecht tegen de tribuun eerlijker.

**Komt terug**

- **Ansgar** is de lokvogel van Moeder Wiske als je hem in het Woud liet gaan.
- **De gestolen wapens:** dekte je de dief, dan hoor je dat van Pullo.

**Na de baas**

- Moerwortel laat een gifbetovering vallen: de eerste betovering die je vindt.
- Terug in het kamp staat Moeder Wiske, onder de pleisters en blauwe plekken van jouw gevecht. Zij wordt de eerste magische winkel: ze zet de gifbetovering op je wapen en verkoopt een paar simpele betoveringen.

### Gebied 5: Het brandende dorp

**Rang:** hulptroeper. **Baas:** tribuun Septimius Saturninus.

**Verhaal.** Marcus Varro stuurt je eenheid om een dorp te straffen dat opstandelingen hielp. Je herkent het: hier woonde je. Brinno roept “Zoon van Hartwig!” en je geheugen komt terug. Dat moment staat los van de gevechten: het gaat om het besef dat je uit dit dorp komt. Tribuun Saturninus is erbij, en het komt in zijn verslag.

| Rol | Personage | Wie is het |
| --- | --- | --- |
| Uitdager 1 | Pomponius de Hyena | Romeinse plunderaar die te ver gaat |
| Uitdager 2 | Wido | Dorpssmid en oude leerling van je vader. Herkent het smeedwerk van Hartwig op je armband en stopt met vechten |
| Uitdager 3, als je dorpelingen laat ontsnappen | Flavius Afer | Soldaat uit je eigen eenheid die je tegenhoudt |
| Uitdager 3, als je het bevel uitvoert | Adalbert | Jonge dorpeling met een hooivork |
| Baas | Tribuun Septimius Saturninus | Geeft het bevel alles te verbranden. Hij wil je een lesje discipline leren, maar dat loopt uit de hand in een serieus gevecht |

**Keuzes**

- **Het dorp:** voer je het bevel uit, of laat je stiekem dorpelingen ontsnappen?
  - *Ontsnappen:* Decimus neemt de straf op zich: “Ik stond op wacht.” Hij wordt gegeseld en zegt er nooit iets over, behalve bij het kampvuur: “Eén keer. Niet nog een keer.”
  - *Ontsnappen, en je toonde Varro respect:* je staat zelf op wacht bij de vluchtelingen. Flavius Afer houdt je nog steeds tegen, maar Varro gelooft jou en niet hem. Niemand wordt gestraft.
- **Adalbert** (alleen als je het bevel uitvoert): na het gevecht beveelt de tribuun je hem te doden.
  - *Gehoorzamen* (Romein +): hij sterft. Daarna volgt de smidseproef.
  - *Weigeren* (Germaan +): het baasgevecht begint meteen, zonder smidseproef.

**De smidseproef.** Deze volgt als je dorpelingen liet ontsnappen, of als je Adalbert doodde. De tribuun hoorde Brinno “Zoon van Hartwig!” roepen en wil dat je je trouw bewijst: steek zelf de smidse van je vader in brand. Je aarzelt, en dat is voor hem genoeg om je een lesje discipline te leren. Zo begint het baasgevecht.

**Komt terug**

- **Oude Hemmo** staat tussen de vluchtelingen. Nu snap je waarom hij je in de Venen zo aankeek.
- **Odo** wordt opgepakt tussen de opstandelingen als je hem hielp vluchten. Er komt geen keuze bij; Decimus zegt er die avond bij het kampvuur één zin over. Meldde je hem, dan staat hij als hulptroeper naast je.
- **Gerulf** geeft als makker die avond bij het kampvuur toe dat hij al die tijd wist wie je bent. Hij zweeg omdat jullie elkaar in de hand hadden: wie de ander aangeeft, verraadt zichzelf. Tammo wist het nooit.

**Na de baas.** Saturninus overleeft en dient een klacht in. Rome stuurt je zo ver mogelijk weg: naar de kust, als onderofficier. Toonde je Varro respect of redde je Pullo, dan is het een eervolle promotie. Anders is het een strafpost die toevallig ook een promotie is.

### Gebied 6: De Kust

**Rang:** onderofficier. **Baas:** Okke Zoutbaard. **Monster:** de Wadworm, daarna raid 2.

**Verhaal.** Je krijgt je eerste eigen groep, je makkers, en moet de graanschepen van Rome beschermen tegen Friese zeerovers. Je vecht in de duinen, op de wadden en op schepen.

| Rol | Personage | Wie is het |
| --- | --- | --- |
| Uitdager 1 | Sextus Navius | Romeinse scheepskapitein die zelf graan steelt en de zeerovers de schuld geeft |
| Uitdager 2 | Ewout Wrakhout | Friese strandjutter die het wrak van een Romeins schip leegroofde |
| Uitdager 3 | Tjalling en zeehond Snoet | Zeerover met een getemde zeehond |
| Baas | Okke Zoutbaard | Zeeroverskoning, op zijn eigen schip. Plundert ook Bataafse vissersdorpen, en daar is Rome de beschermer |
| Monster | De Wadworm | Zeemonster uit de wadden dat de zeerovers vereren. Je vecht ertegen samen met je makkers |

**Brinno.** Je ziet hem wapens ruilen met de zeerovers. De echte Brinno kwam van deze kust.

**Keuzes**

- **De buit:** deel je hem met je mannen, of draag je hem af aan Rome?

### Gebied 7: Het Hoogland

**Rang:** onderofficier. **Baas:** Adelmar Rotsvast of Cornelius Vulpes, afhankelijk van je meter.

**Verhaal.** Een stam die nooit voor Rome boog, moet buigen vóór de winter. Je vecht in de mijnen en op de rotsen.

| Rol | Personage | Wie is het |
| --- | --- | --- |
| Uitdager 1 | Ruthard Steenhand | Mijnwerker met een houweel, vecht in het donker van de mijn |
| Uitdager 1, als hij je vijand is | Gerulf of zijn zoon | Neemt de plek van Ruthard in (zie “Komt terug”) |
| Uitdager 2 | Oude Gunna | Zieneres van de stam die voorspelt dat jij hun ondergang bent |
| Uitdager 3 | Cornelius Vulpes | Romeinse mijnopzichter die de stam als slaven wil laten werken; eigenlijk de echte schurk |
| Baas | Adelmar Rotsvast | Stamhoofd, in een duel om de eer van de stam |

**De baas hangt af van je meter**

- **Romeinse kant:** het duel met Adelmar is het eindgevecht, en Cornelius is gewoon uitdager 3.
- **Germaanse kant:** na het duel blijkt dat Cornelius de stam als slaven wil inzetten. Hij wordt de echte baas en Adelmar vecht aan jouw kant.

**Brinno.** Hij probeert de stam over te halen om mee te doen aan een nieuwe opstand.

**Keuzes**

- **De stam:** versla en ontwapen je hem, of sluit je een eerlijke vrede?
  - *Vrede:* Brinno haalt de stam toch over voor de nieuwe opstand, en in Vetera staan ze tegenover je.
  - *Ontwapenen:* dat voorkomt dit.

**Komt terug**

- **Gerulf als makker** vecht mee in het baasgevecht en blijft je makker tot het einde.
- **Gerulf als vijand:** verraadde je hem in Castellum, dan ontsnapte hij uit de mijnen van Cornelius naar de stam en wacht hij je op. Maakte je hem af in het Woud, dan neemt zijn zoon wraak. Na zijn nederlaag weigert hij genade en sterft hij in het gevecht, met een laatste vloek op zijn lippen; daarmee is zijn verhaal definitief klaar. Ruthard vecht dan niet, maar blijft in de zijmissie “Licht in de mijn”.

**Na het gevecht met Oude Gunna** wordt zij de tweede magische winkel, in je kamp.

### Gebied 8: Over de Rijn

**Rang:** aanvoerder van een cohort. **Baas:** Nidhögg, daarna raid 3.

**Verhaal.** Rome stuurt je met je cohort naar het land van de vrije Germanen. Je moet de zieneres Veleda gevangennemen, die de opstand voorspelde, voordat ze een nieuwe voorspelt. Haar toren staat aan de Lippe. Hier zit de meeste fantasy.

| Rol | Personage | Wie is het |
| --- | --- | --- |
| Uitdager 1 | Ulfhednar | Bructerse berserker die geen pijn voelt |
| Uitdager 2 | Sigrun | Schildmaagd die Veleda beschermt |
| Uitdager 3 | Quintus Rebilus | Overgelopen Romein die nu voor de Germanen vecht |
| Baas | Nidhögg | De draak uit de oude verhalen, die Veleda’s toren bewaakt. De oude draak van de Veluwe (gebied 2) heet Smeul en is veel kleiner |

**Brinno.** Veleda voorspelt hem iets over jou, en jij hoort het.

**Keuzes**

- **Veleda:** lever je haar uit aan Rome, of laat je haar gaan?
  - *Laten gaan:* ze voorspelt de opstand die in Vetera veel doden kost.
  - *Uitleveren:* dat redt levens, maar je volk vergeeft het je niet.

### Gebied 9: Colonia

**Rang:** prefect van een ruiterafdeling (*ala*), de echte stap na aanvoerder van een cohort. Het past bij je volk: de Bataven stonden bekend om hun ruiters, die met paard en al de Rijn overzwommen. **Baas:** Draco de Onverslagen.

**Verhaal.** In de grote Romeinse stad word je gehuldigd als held. Maar je rivaal, tribuun Aemilius Calvus, wil jouw plek en probeert je te laten vallen. Je vecht in de stad, in de havens en in een toernooi voor de stadhouder.

| Rol | Personage | Wie is het |
| --- | --- | --- |
| Rivaal | Tribuun Aemilius Calvus | Geeft zijn vechters buffs op basis van jouw keuzes |
| Uitdager 1 | Senator Publius Venenus | Sluwe senator die liever met gif vecht dan met een zwaard |
| Uitdager 2, als je Lucius aangaf | Lucius de Deserteur | Werd veroordeeld tot de arena; Calvus kocht hem uit de gladiatorenschool van Colonia |
| Uitdager 2, als je Lucius liet gaan | Spiculus | Gladiator die Calvus heeft omgekocht; vecht zonder buff, dankzij Lucius |
| Uitdager 3 | Praetoriaan Severus Ferro | Elitesoldaat van de lijfwacht |
| Baas | Draco de Onverslagen | De kampioen van Calvus in het toernooi |

**Het rivaalsysteem.** Calvus gebruikt alles wat je deed tegen je, beledigt je ermee en geeft zijn vechters er buffs door. De speler ziet precies welke buff er is en waardoor.

- **Per keuze:** elke belangrijke keuze geeft een eigen, benoemde buff. Bijvoorbeeld: je liet Brinno gaan, dus uitdager 1 doet meer schade.
- **Via de meter:** hoe meer je de Germanen hebt geholpen, hoe sterker Calvus en zijn drie uitdagers. Speelde je juist Romeins, dan zijn zij zwakker, maar is de baas moeilijker.
- **Altijd:** “Hij weet wie je bent”. Calvus vindt het verslag van Saturninus uit het brandende dorp, waarin staat dat Brinno je naam riep. In Vetera gebruikt hij het opnieuw.

**Brinno.** Er ligt een boodschap op je kamer: “We zien elkaar bij Vetera.”

**Keuzes**

- **Calvus:** pak je hem terug met zijn eigen geheimen, of blijf je eerlijk?

**Komt terug**

- **Lucius** werkt onder een andere naam in de haven als je hem liet gaan. Hij hoort de plannen van Calvus, waarschuwt je en schakelt de buff van Spiculus uit: hij kent hem uit de haven en weet waarmee hij is omgekocht.
- **De dief:** dekte je hem in Castellum, dan ontdekt Calvus dat hier.

**Zijquest: terug in de arena.** Iemand trekt in twijfel of je echt zo goed bent als men zegt. Je kunt het bewijzen door één keer als gladiator te vechten, voor een leuke beloning. Het is optioneel, en je verliest je rang niet. Meldde je Odo in Castellum, dan is hij de twijfelaar: nu legionair, hij kent alleen verhalen over jou en wil zien of ze kloppen. Anders is het een onbekende jonge legionair.

### Gebied 10: Vetera

**Rang:** prefect; aan het einde generaal. **Bazen:** eerst Brinno, daarna legaat Aemilius Calvus.

**Verhaal.** Bij het legerkamp aan de Rijn komt het laatste grote gevecht tegen het Germaanse leger van Brinno. Zijn drie aanvoerders zijn allemaal oude bekenden.

| Rol | Personage | Wie is het |
| --- | --- | --- |
| Uitdager 1 | Wulfric | Uit Castellum; vond je altijd al te Romeins. Nu zegt hij waarvan hij je kende: hij zag je in de opstand vechten |
| Uitdager 2, als je vrede sloot | Adelmar Rotsvast | Zijn stam uit het Hoogland vecht mee met Brinno |
| Uitdager 2, als je de stam ontwapende | Ulfhednar | De berserker van over de Rijn |
| Uitdager 3 | Sigrun | Wil wraak als je Veleda uitleverde; anders vecht ze voor de opstand die Veleda voorspelde |
| Eindbaas 1 | Brinno | Je oude strijdmakker, leider van het Germaanse leger |
| Eindbaas 2 | Legaat Aemilius Calvus | Je rivaal uit Colonia, intussen legaat en jouw generaal |
| Stadhouder | Petillius Cerialis | De echte Romeinse bevelhebber die het jaar ervoor (70) Civilis bij Vetera versloeg. Calvus is zijn legaat |

**Eindbaas 1: Brinno**

- *Laten gaan in de Venen:* hij biedt een eerlijk duel aan: “Jij liet mij gaan, nu laat ik jou kiezen.” Hij overleeft het.
- *Uitgeleverd:* hij wil alleen jou en vecht vuil. Hij sterft in het duel; zijn laatste woorden zijn “Zoon van Hartwig”.

**Eindbaas 2: Calvus**

- **Waarom:** na de slag wil hij de Bataafse hulptroepen decimeren, je eigen mannen: elke tiende man ter dood, omdat Bataven in opstand kwamen. Jou wil hij ophangen, met het verslag van Saturninus als bewijs. Dat gaat tegen het bevel van de stadhouder in.
- **Wie met je meevecht:**
  - Titus altijd;
  - Felix, Decimus en je Germaanse makker als hun mening over jou 0 of hoger is;
  - Brinno als je hem in de Venen liet gaan;
  - vecht niemand van hen mee, dan springen twee van je Bataafse ruiters bij. Calvus wil ook hen laten decimeren. Ze zijn zwakker dan je makkers, zodat je het gemis voelt.

**Einde van het verhaal.** Je verslaat Calvus, en stadhouder Cerialis, die je in Colonia zag vechten, benoemt jou tot generaal. Je meter bepaalt waar je dat viert, wie er naast je staat en wat je meekrijgt (`src/data/verhaal/eindes.js`):

| Meter | Einde | Waar | Legendarisch sieraad |
|---|---|---|---|
| Germaan 20 of meer | **Op het schild getild** | Het herbouwde dorp aan de rivier. Je slaat de optocht over; Cerialis komt het je thuis vertellen. Rome benoemt je omdat alleen jij de Bataven rustig kunt houden, net als Julius Civilis. | De Ring van Hartwig, die je vader voor je smeedde |
| Er tussenin | **Generaal van de Bataven** | De ereplaats bij Vetera, met links de adelaars en rechts het witte paard | Ring en Banden, van allebei één |
| Meer dan Romein 20 | **Held van Rome** | De optocht in Rome zelf. De rij die voor jouw volk is vrijgehouden, blijft leeg. | De Banden van de Keizer |

Liet je Brinno gaan, dan staat ook hij bij je benoeming aan je zijde.

## 7. Raids

| Raid | Gaat open na | Baas |
| --- | --- | --- |
| 1 | Gebied 4, de Venen | Moerwortel, de veenreus |
| 2 | Gebied 6, de Kust | De Wadworm, een zeemonster uit de wadden |
| 3 | Gebied 8, over de Rijn | Nidhögg, de draak bij Veleda’s toren |
| 4 | Gebied 10, na het verhaal | Magusanus, de hoofdgod van de Bataven |

### Hoe raids werken

- **Alleen monsters.** De meeste bazen zijn gewoon personages in het verhaal en komen niet terug als raid.
- **Eerst in het verhaal.** De eerste keer is een raid een verhaalgevecht met je drie makkers, als een soort uitleg. Daarna kun je hem opnieuw doen, maar alleen met vrienden.
- **Pas zichtbaar als ze open zijn.** Een raid verschijnt in het menu zodra je zijn gebied hebt gehaald. Zo kunnen vrienden afspreken: “Jij zit in gebied 7? Dan kunnen we raid 1 en 2 doen.”
- **Minimaal 1 vriend, maximaal 4 spelers.** Alleen zegt het spel: “Te gevaarlijk.” Met minder spelers is het moeilijker, maar niet onmogelijk.
- **De baas is sterker dan in het verhaal:** meer leven per extra speler, en een nieuwe fase. Bij Moerwortel: wortels die spelers vastgrijpen.
- **Zeldzame drops.** Je kunt een zeldzaam wapen krijgen dat sterk is tegen die baas. Bij Moerwortel is dat Moerkloof, een bijl die extra schade doet omdat een bijl door wortels hakt. Er valt hooguit één bijl per raid, en het spel kiest willekeurig wie hem krijgt.
- **Missies zijn nooit raids.**

### Raid 4: Magusanus

De hoofdgod van de Bataven; zijn tempel stond bij Empel en is echt opgegraven. De Romeinen vereerden hem als Hercules Magusanus, dus hij is Germaans en Romeins tegelijk.

- **Waarom:** jouw benoeming, een Bataaf aan het hoofd van Rome, wekt hem in zijn tempel. Hij wil weten aan welke kant je staat.
- **Twee fasen:** eerst Magusanus met knots en donder (Germaans); op de helft van zijn leven wordt hij Hercules, met leeuwenhuid en Romeinse discipline. Je meter bepaalt met welke fase hij begint.
- **Zeldzame drop:** de knots van Magusanus.

## 8. Zijmissies

Kort en grappig, met personages die je al kent. Eén of twee missies per gebied, met een wapen of geld als beloning. In sommige gebieden ligt een legendarisch wapen verstopt achter een missie die je pas ziet als je een andere hebt gedaan.

| Gebied | Missie | Idee |
| --- | --- | --- |
| 1 | Rovers in de nacht | Bestond al: rovers en hun beer overvallen reizigers |
| 1 | De tuniek van Hrodulf | Kale Hrodulf heeft het koud. Gaf je hem zijn lompen terug, dan wil hij een betere tuniek; liet je hem naakt lopen, dan wil hij wraak, en die is vooral sneu |
| 2 | De gokschuld van Gaius | Schuldeisers zitten achter Gaius Ferox aan. Je vecht naast hem tegen twee knokploegen |
| 2 | De draak van de Veluwe | Bestond al, met de draak zoals hij was. Hij heet Smeul; Nidhögg in gebied 8 is een andere, veel grotere draak |
| 3 | Het zwaard van Decimus | Het oude zwaard van Decimus ligt tussen de gestolen wapens. Je haalt het terug voordat iemand vragen stelt. Het spoor leidt naar Servius Bruto, maar dat is een vals spoor: je vindt het zwaard, niet wie het daar neerlegde. Het zwaard ligt bij de stal, met een oud wachtrooster in de schede |
| 3 | De laatste wacht (verstopt) | Eén naam op dat rooster is nooit afgestreept. Vergeten Vitus staat al een jaar op wacht bij een afgebrande toren. Los hem af en je krijgt zijn legendarische zwaard |
| 4 | De koe van Hemmo | De koe van Oude Hemmo is het veen in gelopen, achter de dwaallichtjes aan |
| 4 | Het laatste lichtje (verstopt) | Wiske telt één lampje te veel. Wie het volgt, vindt een man met een groen licht en twee rechterlaarzen |
| 5 | Wat er in de put ligt | Op de bodem van de put verstopte je vader zijn laatste werk. Mannen van Pomponius zijn er net iets eerder. Een ernstige missie, geen grap |
| 6 | Snoet is weg | Tjallings zeehond is ontsnapt en bijt nu Romeinse soldaten |
| 6 | De kaart in de fles (verstopt) | Een kruis precies onder het wrak, en een kapitein met mosselen op zijn helm |
| 7 | Licht in de mijn | Ruthard Steenhand durft zijn mijn niet meer in. Er zit iets in het donker |
| 7 | De smid achter het water (verstopt) | Achter de waterval klinkt een hamer, en daar woont al honderd jaar niemand |
| 8 | Het drinkgelag | De Bructeren vertrouwen je pas als je een berserker onder tafel drinkt, en daarna verslaat |
| 8 | De held op de heuvel (verstopt) | Een begraven held met een bijl die bijt. Hij slaapt licht |
| 9 | Terug in de arena | Zie [gebied 9](#gebied-9-colonia) |
| 9 | Het schip van Calvus (verstopt) | In de haven ligt iets wat van Rome is, en niet van Calvus. De bewaker heeft een gezicht van goud |
| 10 | De leeuw van Magusanus | In de tempel van de Bataven bewaakt iemand de huid van een leeuw. Al heel lang |

**Legendarisch.** Elk gebied vanaf 3 verstopt er één achter een missie (`src/data/items/legendes.js`). De vier raids hebben er elk ook één, die je nergens anders kunt krijgen: Moerkloof, de Wadtand, de Wereldschub en de Knots van Magusanus.

## 9. Gevolgen voor de code

**Gebouwd:** alle tien gebieden met hun vechters, bazen, keuzes en gevolgen (`src/data/verhaal/`, `src/data/gebied/`), de makkers en hun mening (`makkers.js`, `mening.js`), het kampvuur vanaf gebied 4 (`kampvuur.js`), hun vragen en eigen verhalen ([makkers](docs/makkers.md)), de bijnamen voor een daad (`src/spel/keuzes.js`), wat Calvus van je weet (`calvus.js`), de vier raids, de zijmissies en de legendarische wapens, uitrusting voor elk gebied, en de magiewinkels van Wiske en Gunna.

**Anders dan hierboven, en waarom**

- In Vetera heeft Calvus twee lijfwachten bij zich. Met drie makkers aan jouw kant was hij anders verslagen voordat hij iets kon zeggen.
- Rebilus woont in een eigen tent, niet in de grote hal: daar vindt het drinkgelag plaats.
- Het kampvuur begint in gebied 4: in Castellum leer je je makkers net kennen.
- Een gebied heeft vier of vijf verhaalgevechten, niet altijd vier.

**Hoe je door het verhaal reist.** Elk gebied heeft een eigen kaart; je loopt van plek naar plek en leest daar het verhaal voordat je kiest: vechten of weglopen. Een nieuw verhaalgevecht heeft dus ook een plek nodig (`src/data/plaatsen.js`). Zie [de tocht](docs/tocht.md).

**Waar je rekening mee houdt**

- **Stemopnames.** Alle verteltekst staat in `src/data/verhaal.js` en `src/data/verhaal/` en is ingesproken. Een nieuwe of gewijzigde regel heeft een nieuwe opname nodig. Daarom roept Brinno “Zoon van Hartwig!” en niet de naam die de speler kiest in de karaktermaker (`src/schermen/maker.js`; je speelt altijd een man).
- **Wat je kunt hergebruiken.** Betoveringen (`src/spel/mods.js`), gevechten met bondgenoten en de basis voor raids (`src/spel/naspel.js`) bestaan al. De publieksmeter (-100 tot +100) en `vlaggen.js` passen bij de meter Germaan en Romein en de losse keuzes.
