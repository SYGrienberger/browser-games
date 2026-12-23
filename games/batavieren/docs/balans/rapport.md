<!-- Gegenereerd door `npm run balans`. Niet met de hand aanpassen. -->

# Balansrapport, gebied 1 (Woud), level 5

Hoofdstuk 1 t/m 5 rekenen met het balansmodel (`src/spel/balans.js`), hoofdstuk 6 met de echte motor en de spullen die nu in het spel zitten. Ontwerp en grenzen: [balancing.md](balancing.md).

## 1. Een normale klap op de romp, per wapen en borststuk

Ruwe schade, hoeveel er door elk borststuk komt, en na hoeveel klappen het stuk eraf ligt.

| Wapen | Ruw | Leer: door · klappen | Metaal | Gewatteerd | Uithouding per klap |
|---|---|---|---|---|---|
| speer A | 8,2 | 5,2 · 9× | 4,9 · 15× | 6 · 9× | 14,6 |
| speer B | 9 | 5,6 · 7× | 5,1 · 11× | 6,4 · 7× | 16 |
| speer C | 7,7 | 5,6 · 10× | 5,3 · 16× | 6,1 · 10× | 14,6 |
| zwaard A | 8,3 | 4,5 · 12× | 3,8 · 19× | 6 · 12× | 14,6 |
| zwaard B | 8,7 | 4,6 · 10× | 3,7 · 16× | 6,2 · 10× | 16 |
| zwaard C | 7,8 | 5 · 15× | 4,5 · 24× | 6 · 15× | 14,6 |
| knots en hamer A | 8,7 | 6,8 · 4× | 6,5 · 6× | 5 · 4× | 18,2 |
| knots en hamer B | 9,4 | 7,3 · 4× | 6,8 · 5× | 5,1 · 3× | 20,4 |
| knots en hamer C | 8,2 | 6,8 · 4× | 6,5 · 6× | 5,4 · 4× | 18,2 |
| bijl A | 8,3 | 5,4 · 6× | 4,9 · 10× | 5,6 · 6× | 16,3 |
| bijl B | 9,5 | 6,3 · 5× | 5,6 · 8× | 6,4 · 5× | 18,5 |
| bijl C | 7,4 | 4,9 · 8× | 4,4 · 12× | 5 · 7× | 16,3 |
| boog | 10,3 | 6,6 · 12× | 6,1 · 19× | 7,5 · 11× | 14,6 |
| kruisboog | 13,9 | 10,3 · 6× | 9,9 · 10× | 11,2 · 6× | 14,6 |
| slinger | 9 | 7 · 9× | 6,6 · 13× | 5 · 8× | 14,6 |

## 2. Iedereen tegen iedereen, zelfde level en tier

45 uitrustingen (15 wapens × 3 pantsersets met schild als het wapen één hand vrij laat), elk paar 60 keer, beide spelen slim. Winst = gemiddelde winstkans tegen alle anderen.

| Wapen | Winst | tegen leer | tegen metaal | tegen gewatteerd |
|---|---|---|---|---|
| speer A | 53% | 55% | 50% | 53% |
| speer B | 55% | 59% | 53% | 54% |
| speer C | 52% | 54% | 51% | 50% |
| zwaard A | 49% | 51% | 42% | 54% |
| zwaard B | 49% | 50% | 45% | 53% |
| zwaard C | 49% | 52% | 43% | 53% |
| knots en hamer A | 51% | 54% | 54% | 43% |
| knots en hamer B | 51% | 54% | 55% | 43% |
| knots en hamer C | 48% | 51% | 53% | 40% |
| bijl A | 50% | 51% | 51% | 47% |
| bijl B | 49% | 51% | 51% | 47% |
| bijl C | 48% | 50% | 48% | 45% |
| boog | 55% | 56% | 50% | 58% |
| kruisboog | 51% | 50% | 50% | 53% |
| slinger | 53% | 57% | 55% | 46% |

| Pantserset | Winst |
|---|---|
| leer (A) | 49% |
| metaal (B) | 51% |
| gewatteerd (C) | 52% |

Counters: zwaard doet het 12% beter tegen gewatteerd dan tegen metaal, knots 11% beter tegen metaal dan tegen gewatteerd.

Grootste verschillen tussen twee uitrustingen:

| Uitrusting | tegen | Winstkans |
|---|---|---|
| boog + metaal (B) | bijl C + gewatteerd (C) | 77% |
| speer A + metaal (B) | zwaard A + leer (A) | 75% |
| speer B + leer (A) | zwaard C + leer (A) | 75% |
| speer B + gewatteerd (C) | knots en hamer C + leer (A) | 75% |
| boog + metaal (B) | bijl B + gewatteerd (C) | 75% |
| boog + metaal (B) | zwaard B + gewatteerd (C) | 73% |
| speer C + metaal (B) | zwaard A + leer (A) | 73% |
| knots en hamer A + gewatteerd (C) | knots en hamer C + leer (A) | 73% |

## 3. Tactiek: steeds hetzelfde of afwisselen

Twee keer hetzelfde zwaard en leer; alleen de tactiek verschilt. Rij tegen kolom = winstkans van de rij.

| Tactiek | snel | normaal | zwaar | afwisselen | slim |
|---|---|---|---|---|---|
| snel | 51% | 17% | 42% | 8% | 2% |
| normaal | 81% | 49% | 71% | 28% | 5% |
| zwaar | 54% | 32% | 51% | 17% | 0% |
| afwisselen | 94% | 66% | 83% | 45% | 10% |
| slim | 99% | 95% | 100% | 87% | 48% |

| Tactiek (tegen slim) | Trefkans | Treffers | Keer gerust | Beurten |
|---|---|---|---|---|
| snel | 70% | 9,6 | 2,9 | 34,6 |
| normaal | 68% | 7,8 | 4,5 | 33,5 |
| zwaar | 20% | 2,1 | 8 | 38,3 |
| afwisselen | 75% | 9,7 | 5,2 | 37,7 |
| slim | 75% | 7,9 | 3,2 | 28,6 |

## 4. Hoeveel uithouding heb je nodig?

Winstkans met meer of minder uithouding dan normaal voor je level, tegen dezelfde uitrusting met normale uithouding. Zwaar = hamer B + metaal (veel gewicht), licht = zwaard C + gewatteerd.

| Bouw | Uithouding | Kost normaal | ×0,6 | ×0,8 | ×1 | ×1,25 | ×1,5 |
|---|---|---|---|---|---|---|---|
| licht | 62,4 | 14,6 | 25% | 39% | 52% | 58% | 66% |
| zwaar | 62,4 | 21,8 | 26% | 36% | 53% | 61% | 65% |

Gemiddeld verbruik in een gevecht (slim tegen slim), en hoe vaak je moet rusten:

| Bouw | Verbruikt | Keer gerust |
|---|---|---|
| licht | 118,4 | 2,8 |
| zwaar | 172,2 | 5 |

## 5. Voorsprong door tier en level

Zwaard A + leer tegen hetzelfde, met een tier hoger (beter spul) of 10 levels hoger.

| Gebied | Level | Leven | Wapenschade | Treffers per gevecht | Tier hoger | 10 levels hoger |
|---|---|---|---|---|---|---|
| 1 | 5 | 69,6 | 8,3 | 8,1 | 63% | 84% |
| 2 | 15 | 93,6 | 10 | 8,9 | 62% | 81% |
| 3 | 25 | 117,6 | 12 | 9,4 | 62% | 78% |
| 4 | 35 | 141,6 | 14,3 | 9,4 | 62% | 75% |
| 5 | 45 | 165,6 | 17 | 9,4 | 62% | 76% |
| 6 | 55 | 189,6 | 20,2 | 9,2 | 62% | 74% |
| 7 | 65 | 213,6 | 23,9 | 9 | 63% | 71% |
| 8 | 75 | 237,6 | 28,2 | 8,7 | 62% | 68% |
| 9 | 85 | 261,6 | 33,1 | 8,7 | 66% | 68% |
| 10 | 95 | 285,6 | 38,9 | 8,3 | – | 66% |

## 6. Spullen in het spel (echte motor)

Elk item uit `data/items.js` op een strijder met 3 punten in elke stat in een leren basisuitrusting (leer, kap, armstukken, beenkappen); alleen dat ene slot verschilt. Winstkans tegen 4 vaste tegenstanders. Regels: duurder mag hooguit 5% zwakker zijn dan 20+ sestertii goedkoper in hetzelfde slot, en niets uit gebied 1 en 2 wint gemiddeld meer dan 62%. De tegenstanders dragen spullen uit gebied 1 en 2; wat later te koop is, mag per gebied 7% vaker winnen, en de wapens van een gebied winnen gemiddeld minstens 3% vaker dan die van het vorige (dicht bij de 100% telt een kleinere stap).

### Wapen

| Item | Prijs | seax + leer | knots + wambuis | hasta + maliën | spatha + lorica | Gemiddeld |
|---|---|---|---|---|---|---|
| Steenspeer | 0 | 65% | 60% | 37% | 26% | **47%** |
| Blote handen | 0 | 14% | 11% | 8% | 1% | **8%** |
| Knuppel | 15 | 52% | 46% | 35% | 18% | **38%** |
| Vuurstenen mes | 40 | 63% | 63% | 38% | 19% | **45%** |
| Everspies | 55 | 68% | 63% | 43% | 28% | **50%** |
| Steenknots | 70 | 60% | 51% | 34% | 25% | **42%** |
| Koperen pugio | 80 | 63% | 64% | 45% | 22% | **48%** |
| Keihamer | 95 | 59% | 59% | 40% | 33% | **47%** |
| Koperen hasta | 110 | 73% | 62% | 46% | 31% | **53%** |
| Stenen bijl | 120 | 68% | 59% | 44% | 31% | **50%** |
| Bronzen gladius | 130 | 75% | 64% | 50% | 26% | **54%** |
| Koperen dolabra | 160 | 69% | 59% | 57% | 35% | **55%** |
| Bronzen pilum | 190 | 75% | 65% | 55% | 40% | **59%** |
| Bronzen vleugelknots | 210 | 69% | 59% | 57% | 48% | **58%** |
| Bronzen spatha | 230 | 75% | 71% | 61% | 41% | **62%** |
| Zwaar pilum | 245 | 73% | 81% | 57% | 50% | **65%** |
| Soldatendolk | 245 | 74% | 65% | 51% | 34% | **56%** |
| Spijkerknots | 245 | 72% | 62% | 60% | 51% | **61%** |
| Werpbijl | 245 | 73% | 67% | 63% | 39% | **61%** |
| Legioenshasta | 260 | 75% | 84% | 56% | 51% | **66%** |
| Legioensgladius | 260 | 73% | 68% | 53% | 39% | **58%** |
| IJzeren knots | 260 | 72% | 62% | 62% | 52% | **62%** |
| Pioniersbijl | 260 | 72% | 66% | 63% | 35% | **59%** |
| Hulpspeer | 300 | 76% | 83% | 62% | 53% | **68%** |
| Cavaleriespatha | 300 | 76% | 72% | 59% | 44% | **63%** |
| Belegeringshamer | 300 | 74% | 69% | 68% | 54% | **66%** |
| Legioensdolabra | 300 | 74% | 72% | 66% | 47% | **64%** |
| Aalspeer | 360 | 75% | 84% | 62% | 54% | **68%** |
| Rietmes | 360 | 79% | 74% | 61% | 45% | **64%** |
| Moerasvleugel | 360 | 75% | 69% | 68% | 54% | **67%** |
| Moerasbijltje | 360 | 75% | 73% | 69% | 47% | **66%** |
| Veenpiek | 380 | 77% | 85% | 63% | 53% | **69%** |
| Veenzwaard | 380 | 79% | 76% | 60% | 45% | **65%** |
| Veenknots | 380 | 76% | 69% | 68% | 53% | **66%** |
| Veenbijl | 380 | 75% | 72% | 67% | 48% | **65%** |
| Moerasspriet | 435 | 80% | 86% | 69% | 56% | **72%** |
| Moerasslagzwaard | 435 | 82% | 77% | 61% | 48% | **67%** |
| Wortelhamer | 435 | 77% | 72% | 72% | 56% | **69%** |
| Turfbijl | 435 | 79% | 75% | 71% | 53% | **69%** |
| Gloeiende priem | 525 | 80% | 86% | 68% | 59% | **73%** |
| Smidsdolk | 525 | 81% | 76% | 67% | 49% | **68%** |
| Brandknots | 525 | 78% | 74% | 74% | 61% | **71%** |
| Smidsbijltje | 525 | 80% | 78% | 73% | 52% | **70%** |
| Hartwigs speer | 550 | 80% | 87% | 69% | 60% | **74%** |
| Hartwigs zwaard | 550 | 85% | 79% | 66% | 55% | **71%** |
| Hartwigs hamer | 550 | 80% | 76% | 79% | 65% | **75%** |
| Hartwigs bijl | 550 | 80% | 76% | 72% | 53% | **70%** |
| Rookspies | 635 | 85% | 87% | 74% | 63% | **77%** |
| Brandzwaard | 635 | 86% | 81% | 64% | 57% | **72%** |
| Aambeeldhamer | 635 | 82% | 76% | 81% | 65% | **76%** |
| Brandbijl | 635 | 86% | 80% | 77% | 59% | **75%** |
| Zeespies | 750 | 85% | 89% | 74% | 67% | **78%** |
| Kromdolk | 750 | 86% | 80% | 72% | 59% | **74%** |
| Kielhamer | 750 | 83% | 77% | 81% | 64% | **76%** |
| Strandbijltje | 750 | 87% | 82% | 76% | 58% | **76%** |
| Harpoen | 790 | 85% | 88% | 72% | 64% | **77%** |
| Kustzwaard | 790 | 88% | 82% | 68% | 57% | **74%** |
| Ankerknots | 790 | 86% | 79% | 83% | 64% | **78%** |
| Enterbijl | 790 | 86% | 80% | 77% | 58% | **75%** |
| Walvisspeer | 910 | 86% | 89% | 76% | 67% | **79%** |
| Zeeroverszwaard | 910 | 89% | 87% | 71% | 61% | **77%** |
| Scheepshamer | 910 | 88% | 82% | 85% | 68% | **81%** |
| Scheepsbijl | 910 | 86% | 84% | 79% | 60% | **77%** |
| Gemsspies | 1095 | 86% | 89% | 78% | 71% | **81%** |
| Jachtmes | 1095 | 88% | 84% | 73% | 65% | **77%** |
| Mijnwerkershamer | 1095 | 90% | 83% | 87% | 69% | **82%** |
| IJsbijl | 1095 | 87% | 85% | 80% | 61% | **78%** |
| Bergspeer | 1150 | 87% | 90% | 81% | 70% | **82%** |
| Bergzwaard | 1150 | 90% | 88% | 78% | 65% | **80%** |
| Rotsknots | 1150 | 90% | 84% | 89% | 69% | **83%** |
| Bergbijl | 1150 | 85% | 86% | 83% | 66% | **80%** |
| Berenspriet | 1325 | 88% | 91% | 82% | 70% | **83%** |
| Norisch langzwaard | 1325 | 91% | 90% | 79% | 63% | **81%** |
| Berghamer | 1325 | 92% | 86% | 88% | 72% | **84%** |
| Dubbelbijl | 1325 | 87% | 86% | 85% | 69% | **82%** |
| Woudspeer | 1570 | 88% | 92% | 85% | 74% | **85%** |
| Woudseax | 1570 | 89% | 90% | 82% | 71% | **83%** |
| Eikenknots | 1570 | 90% | 84% | 89% | 69% | **83%** |
| Woudbijltje | 1570 | 88% | 88% | 88% | 69% | **83%** |
| Runenframea | 1650 | 88% | 91% | 84% | 72% | **84%** |
| Runenzwaard | 1650 | 91% | 90% | 80% | 68% | **82%** |
| Runenknots | 1650 | 90% | 84% | 90% | 72% | **84%** |
| Runenbijl | 1650 | 88% | 88% | 86% | 67% | **82%** |
| Speer van Wodan | 1895 | 91% | 91% | 89% | 79% | **87%** |
| Zwaard van Arminius | 1895 | 94% | 91% | 84% | 70% | **85%** |
| Donderhamer | 1895 | 93% | 86% | 89% | 75% | **86%** |
| Bijl van Donar | 1895 | 92% | 90% | 87% | 72% | **85%** |
| Contus | 2280 | 89% | 90% | 88% | 78% | **86%** |
| Zilveren pugio | 2280 | 92% | 91% | 89% | 74% | **86%** |
| Zilveren vleugelknots | 2280 | 92% | 87% | 92% | 76% | **87%** |
| Zilveren werpbijl | 2280 | 92% | 90% | 87% | 74% | **86%** |
| Zilveren hasta | 2400 | 91% | 90% | 88% | 80% | **87%** |
| Zilveren gladius | 2400 | 94% | 92% | 87% | 73% | **86%** |
| Zilveren knots | 2400 | 94% | 88% | 90% | 77% | **87%** |
| Zilveren dolabra | 2400 | 91% | 90% | 86% | 74% | **85%** |
| Ruiterlans | 2760 | 93% | 92% | 88% | 82% | **89%** |
| Praetoriaanse spatha | 2760 | 94% | 92% | 87% | 74% | **87%** |
| Gladiatorenhamer | 2760 | 96% | 91% | 92% | 82% | **90%** |
| Beulsbijl | 2760 | 93% | 90% | 88% | 79% | **87%** |
| Pilum van Mars | 3325 | 91% | 92% | 91% | 85% | **90%** |
| Dolk van Brutus | 3325 | 94% | 93% | 93% | 79% | **90%** |
| Hamer van Vulcanus | 3325 | 95% | 92% | 92% | 80% | **90%** |
| Keizersbijl | 3325 | 92% | 90% | 88% | 81% | **88%** |
| Gouden hasta | 3500 | 93% | 93% | 90% | 83% | **90%** |
| Gouden gladius | 3500 | 94% | 94% | 91% | 76% | **89%** |
| Gouden knots | 3500 | 95% | 92% | 92% | 80% | **90%** |
| Bijl van de lictor | 3500 | 92% | 90% | 88% | 80% | **87%** |
| Legaatslancea | 4025 | 93% | 92% | 91% | 83% | **90%** |
| Generaalsspatha | 4025 | 93% | 95% | 92% | 76% | **89%** |
| Keizersmoker | 4025 | 95% | 93% | 92% | 81% | **90%** |
| Labrys | 4025 | 94% | 93% | 92% | 83% | **90%** |

### Pantser

| Item | Prijs | seax + leer | knots + wambuis | hasta + maliën | spatha + lorica | Gemiddeld |
|---|---|---|---|---|---|---|
| Geen pantser | 0 | 47% | 55% | 31% | 17% | **37%** |
| Leren borststuk | 60 | 65% | 60% | 37% | 26% | **47%** |
| Gewatteerd wambuis | 70 | 58% | 62% | 33% | 21% | **43%** |
| Bronzen maliën | 160 | 70% | 56% | 40% | 25% | **48%** |
| Schubbenpantser | 210 | 68% | 57% | 45% | 21% | **48%** |
| Bronzen lorica | 260 | 66% | 57% | 50% | 25% | **49%** |
| Thoracomachus | 295 | 69% | 71% | 52% | 33% | **56%** |
| Hulpmaliën | 310 | 78% | 62% | 49% | 33% | **55%** |
| IJzeren lorica | 360 | 74% | 63% | 51% | 34% | **55%** |
| Vilten jak | 435 | 69% | 74% | 55% | 36% | **58%** |
| Veenmaliën | 455 | 79% | 66% | 54% | 37% | **59%** |
| Moeraslorica | 525 | 82% | 73% | 62% | 44% | **65%** |
| Smidsschort | 625 | 70% | 76% | 59% | 39% | **61%** |
| Hartwigs maliën | 660 | 80% | 71% | 57% | 41% | **62%** |
| Smidsplaten | 760 | 84% | 74% | 67% | 45% | **67%** |
| Robbenwambuis | 900 | 72% | 78% | 64% | 39% | **63%** |
| Schubben van de kust | 950 | 83% | 73% | 63% | 44% | **65%** |
| Zeelorica | 1090 | 85% | 77% | 67% | 43% | **68%** |
| Bontwambuis | 1310 | 74% | 79% | 65% | 44% | **65%** |
| Bergmaliën | 1380 | 85% | 74% | 64% | 46% | **67%** |
| Bergplaten | 1585 | 87% | 80% | 69% | 46% | **70%** |
| Woudwambuis | 1880 | 77% | 83% | 69% | 47% | **69%** |
| Runenmaliën | 1980 | 85% | 75% | 65% | 47% | **68%** |
| Arminius' kuras | 2275 | 89% | 83% | 72% | 48% | **73%** |
| Linothorax | 2735 | 78% | 85% | 70% | 48% | **70%** |
| Zilveren schubben | 2880 | 87% | 77% | 70% | 49% | **71%** |
| Praetoriaans kuras | 3310 | 89% | 82% | 75% | 50% | **74%** |
| Gouden subarmalis | 3990 | 80% | 84% | 71% | 48% | **70%** |
| Gouden schubben | 4200 | 89% | 80% | 72% | 50% | **72%** |
| Musculata | 4830 | 91% | 84% | 80% | 53% | **77%** |

### Helm

| Item | Prijs | seax + leer | knots + wambuis | hasta + maliën | spatha + lorica | Gemiddeld |
|---|---|---|---|---|---|---|
| Geen helm | 0 | 45% | 55% | 32% | 19% | **38%** |
| Leren kap | 35 | 65% | 60% | 37% | 26% | **47%** |
| Koperen helm | 90 | 65% | 59% | 38% | 26% | **47%** |
| Wolfskop | 120 | 65% | 58% | 40% | 24% | **47%** |
| Bronzen galea | 150 | 69% | 60% | 40% | 28% | **49%** |
| Gevoerde kap | 175 | 69% | 63% | 39% | 30% | **50%** |
| Hulpshelm | 180 | 69% | 61% | 39% | 30% | **50%** |
| Legioensgalea | 210 | 72% | 63% | 44% | 31% | **52%** |
| Mosmuts | 255 | 71% | 63% | 40% | 30% | **51%** |
| Veenhelm | 265 | 71% | 62% | 42% | 31% | **52%** |
| Moerasgalea | 305 | 74% | 64% | 46% | 33% | **54%** |
| Smidskap | 365 | 71% | 66% | 46% | 32% | **54%** |
| Hartwigs helm | 385 | 72% | 66% | 46% | 32% | **54%** |
| Ketelhelm | 445 | 75% | 67% | 45% | 34% | **55%** |
| Zeildoekkap | 525 | 75% | 68% | 46% | 34% | **56%** |
| Zeehelm | 555 | 75% | 67% | 46% | 33% | **55%** |
| Hoornhelm | 635 | 76% | 70% | 47% | 36% | **57%** |
| Bontmuts | 765 | 74% | 70% | 48% | 34% | **56%** |
| Berghelm | 805 | 75% | 69% | 49% | 35% | **56%** |
| Berenkop | 925 | 76% | 75% | 50% | 38% | **60%** |
| Berenvelkap | 1095 | 74% | 73% | 52% | 35% | **58%** |
| Runenhelm | 1155 | 75% | 72% | 52% | 35% | **58%** |
| Kalkriese-masker | 1330 | 78% | 76% | 52% | 37% | **61%** |
| Linnen kap | 1595 | 75% | 74% | 54% | 36% | **60%** |
| Zilveren ruiterhelm | 1680 | 76% | 74% | 55% | 37% | **60%** |
| Praetoriaanse helm | 1930 | 78% | 76% | 52% | 38% | **61%** |
| Keizerlijke vilthelm | 2330 | 78% | 75% | 53% | 39% | **61%** |
| Gouden galea | 2450 | 78% | 75% | 54% | 39% | **61%** |
| Generaalshelm | 2820 | 78% | 77% | 53% | 39% | **62%** |

### Armen

| Item | Prijs | seax + leer | knots + wambuis | hasta + maliën | spatha + lorica | Gemiddeld |
|---|---|---|---|---|---|---|
| Blote armen | 0 | 53% | 68% | 46% | 26% | **48%** |
| Leren armstukken | 30 | 65% | 60% | 37% | 26% | **47%** |
| Koperen manica | 95 | 68% | 60% | 38% | 27% | **48%** |
| Gevoerde mouwen | 125 | 66% | 60% | 37% | 26% | **47%** |
| Leren manica | 130 | 67% | 59% | 37% | 26% | **47%** |
| Legioensmanica | 150 | 69% | 60% | 38% | 27% | **48%** |
| Vilten mouwen | 180 | 65% | 60% | 37% | 26% | **47%** |
| Veenarmstukken | 190 | 68% | 60% | 38% | 26% | **48%** |
| Veenmanica | 220 | 69% | 61% | 38% | 27% | **48%** |
| Wollen windsels | 260 | 65% | 60% | 38% | 26% | **47%** |
| Smidshandschoenen | 275 | 67% | 60% | 38% | 27% | **48%** |
| Ketelarmen | 315 | 69% | 61% | 38% | 27% | **48%** |
| Zeildoekmouwen | 375 | 65% | 60% | 38% | 26% | **47%** |
| Schubarmen | 395 | 68% | 60% | 38% | 27% | **48%** |
| Zeemanica | 455 | 69% | 61% | 38% | 27% | **48%** |
| Bontmouwen | 545 | 65% | 60% | 38% | 27% | **47%** |
| Bergarmstukken | 575 | 68% | 60% | 38% | 27% | **48%** |
| Bergmanica | 660 | 70% | 61% | 38% | 27% | **49%** |
| Woudmouwen | 785 | 66% | 61% | 38% | 27% | **48%** |
| Runenarmringen | 825 | 68% | 60% | 38% | 27% | **48%** |
| Wodans armen | 950 | 70% | 61% | 38% | 27% | **49%** |
| Linnen manica | 1140 | 67% | 61% | 38% | 27% | **48%** |
| Zilveren armstukken | 1200 | 69% | 61% | 38% | 27% | **48%** |
| Gladiatorenmanica | 1380 | 70% | 61% | 38% | 27% | **49%** |
| Keizerlijke mouwen | 1665 | 67% | 61% | 38% | 26% | **48%** |
| Gouden armstukken | 1750 | 69% | 61% | 38% | 27% | **48%** |
| Gouden manica | 2010 | 70% | 61% | 38% | 27% | **49%** |

### Benen

| Item | Prijs | seax + leer | knots + wambuis | hasta + maliën | spatha + lorica | Gemiddeld |
|---|---|---|---|---|---|---|
| Blote schenen | 0 | 55% | 63% | 41% | 25% | **46%** |
| Leren beenkappen | 30 | 65% | 60% | 37% | 26% | **47%** |
| Bronzen ocreae | 100 | 67% | 59% | 37% | 34% | **49%** |
| Gevoerde broek | 125 | 63% | 63% | 37% | 31% | **48%** |
| Leren ocreae | 130 | 65% | 61% | 37% | 33% | **49%** |
| Legioensocreae | 150 | 69% | 63% | 37% | 33% | **50%** |
| Vilten beenkappen | 180 | 64% | 63% | 37% | 31% | **48%** |
| Veenlaarzen | 190 | 66% | 61% | 37% | 32% | **49%** |
| Moerasocreae | 220 | 69% | 63% | 37% | 35% | **51%** |
| Wollen beenwindsels | 260 | 64% | 64% | 37% | 30% | **49%** |
| Smidslaarzen | 275 | 67% | 61% | 37% | 34% | **50%** |
| Ketelschenen | 315 | 69% | 63% | 37% | 36% | **51%** |
| Zeildoekbroek | 375 | 64% | 64% | 37% | 30% | **49%** |
| Schubbenbroek | 395 | 67% | 61% | 37% | 34% | **50%** |
| Zeeocreae | 455 | 69% | 63% | 37% | 37% | **51%** |
| Bontbroek | 545 | 65% | 64% | 37% | 30% | **49%** |
| Berglaarzen | 575 | 67% | 63% | 37% | 34% | **50%** |
| Bergocreae | 660 | 70% | 63% | 37% | 36% | **52%** |
| Woudwindsels | 785 | 65% | 64% | 37% | 30% | **49%** |
| Runenlaarzen | 825 | 67% | 62% | 37% | 35% | **50%** |
| Donars schenen | 950 | 70% | 64% | 37% | 36% | **52%** |
| Linnen broek | 1140 | 67% | 65% | 37% | 31% | **50%** |
| Zilveren scheenplaten | 1200 | 68% | 63% | 37% | 34% | **50%** |
| Ruiterocreae | 1380 | 70% | 65% | 37% | 36% | **52%** |
| Keizerlijke windsels | 1665 | 67% | 65% | 37% | 31% | **50%** |
| Gouden scheenplaten | 1750 | 69% | 63% | 37% | 34% | **51%** |
| Generaalsocreae | 2010 | 71% | 65% | 37% | 36% | **52%** |

### Schild

| Item | Prijs | seax + leer | knots + wambuis | hasta + maliën | spatha + lorica | Gemiddeld |
|---|---|---|---|---|---|---|
| Geen schild | 0 | 66% | 60% | 38% | 23% | **46%** |
| Rond schild | 0 | 65% | 60% | 37% | 26% | **47%** |
| Parma | 70 | 62% | 65% | 49% | 32% | **52%** |
| Scutum | 120 | 70% | 70% | 53% | 38% | **58%** |
| Ruiterparma | 175 | 71% | 66% | 45% | 37% | **55%** |
| Hulpclipeus | 180 | 67% | 67% | 49% | 33% | **54%** |
| Legioensscutum | 210 | 73% | 71% | 56% | 40% | **60%** |
| Moerasbeukelaar | 255 | 72% | 70% | 47% | 37% | **56%** |
| Veenschild | 265 | 70% | 72% | 52% | 40% | **58%** |
| Veenscutum | 305 | 72% | 74% | 49% | 48% | **61%** |
| Smidsbeukelaar | 365 | 75% | 71% | 48% | 43% | **59%** |
| Hartwigs schild | 385 | 72% | 75% | 53% | 43% | **60%** |
| Staldeurschild | 445 | 76% | 77% | 56% | 48% | **64%** |
| Kustbeukelaar | 525 | 75% | 75% | 54% | 43% | **62%** |
| Scheepsschild | 555 | 74% | 78% | 54% | 47% | **63%** |
| Zeescutum | 635 | 80% | 79% | 59% | 49% | **67%** |
| Steenbokbeukelaar | 765 | 83% | 78% | 55% | 46% | **65%** |
| Bergschild | 805 | 74% | 76% | 56% | 48% | **63%** |
| Bergscutum | 925 | 83% | 80% | 64% | 47% | **68%** |
| Woudbeukelaar | 1095 | 82% | 79% | 53% | 43% | **64%** |
| Runenschild | 1155 | 78% | 74% | 59% | 50% | **65%** |
| Arminius' schild | 1330 | 84% | 80% | 66% | 46% | **69%** |
| Zilveren parma | 1595 | 83% | 80% | 55% | 47% | **66%** |
| Zilveren schild | 1680 | 81% | 79% | 63% | 50% | **68%** |
| Praetoriaans scutum | 1930 | 83% | 80% | 67% | 48% | **69%** |
| Gouden parma | 2330 | 83% | 81% | 57% | 51% | **68%** |
| Gouden schild | 2450 | 84% | 80% | 63% | 50% | **69%** |
| Keizerlijk scutum | 2820 | 84% | 80% | 68% | 50% | **70%** |

### Pantser tegen zwaard of knots

Een strijder met hasta en een volle pantserset tegen een tegenstander zonder pantser met alleen een zwaard (seax, gladius) of alleen een knots (knots, hamer). Voordeel = winstkans min die zonder pantser (48% tegen zwaard, 60% tegen knots). Eisen: elke set gemiddeld ≥ 8% voordeel; metaal ≥ 10% meer voordeel tegen zwaarden dan tegen knotsen; gewatteerd tegenover leer samen ≥ 5% beter tegen knotsen dan tegen zwaarden.

| Set | Stukken | tegen zwaard | tegen knots | Gemiddeld | Zwaard − knots |
|---|---|---|---|---|---|
| Leer | leer, kap, armstukken, beenkappen | +20% | +7% | **+13%** | +13% |
| Gewatteerd | wambuis, kap, armstukken, beenkappen | +16% | +12% | **+14%** | +4% |
| Maliën | malien, brons, manica, ocreae | +26% | +3% | **+15%** | +23% |
| Schubben | schubben, brons, manica, ocreae | +24% | +5% | **+14%** | +19% |
| Lorica | lorica, galea, manica, ocreae | +30% | +8% | **+19%** | +22% |

## 7. Afstandswapens in elk gebied (echte motor)

Twee gelijke strijders met het level en de spullen van het gebied; de een heeft er een afstandswapen bij, de ander niet. Winst = hoe vaak de schutter wint (50% = je hebt er niets aan). Regels: tussen 55% en 68%, en de drie van een gebied hoogstens 10% uit elkaar. Laatste kolom: een speler die alleen maar wegloopt en schiet; dat wint hoogstens 74%.

| Gebied | Wapen | Schade | Schoten | Winst | Geschoten per gevecht | Deel van de schade | Beurten | Weglopen en schieten |
|---|---|---|---|---|---|---|---|---|
| 1 · Woud | Korte boog | 4–6 | 10 | **58%** | 4,2 | 24% | 15,9 | 31% (9,8 schoten) |
| 1 · Woud | Stokslinger | 4–9 | 6 | **65%** | 3,9 | 25% | 15,3 | 50% (6 schoten) |
| 1 · Woud | Slinger | 4–7 | 8 | **57%** | 3,5 | 22% | 15,6 | 39% (7,9 schoten) |
| 2 · Noviomagus | Hoornboog | 4–7 | 10 | **55%** | 4,1 | 23% | 15,7 | 30% (9,8 schoten) |
| 2 · Noviomagus | Manuballista | 8–11 | 6 | **62%** | 2,1 | 20% | 15,2 | 59% (5,7 schoten) |
| 2 · Noviomagus | Plumbatae | 6–10 | 5 | **59%** | 2,8 | 23% | 15,1 | 49% (5 schoten) |
| 3 · Castellum | Composietboog | 6–8 | 10 | **62%** | 4 | 23% | 15,5 | 28% (9,7 schoten) |
| 3 · Castellum | Arcuballista | 10–14 | 6 | **66%** | 2,1 | 20% | 14,9 | 58% (5,7 schoten) |
| 3 · Castellum | Balearische slinger | 6–10 | 8 | **60%** | 3,4 | 23% | 15,5 | 38% (7,9 schoten) |
| 4 · De Venen | Rietboog | 6–9 | 10 | **59%** | 4 | 24% | 15,2 | 28% (9,6 schoten) |
| 4 · De Venen | Veenkruisboog | 11–16 | 6 | **62%** | 2,1 | 21% | 14,7 | 70% (5,6 schoten) |
| 4 · De Venen | Werpspiesen | 8–14 | 5 | **59%** | 2,9 | 24% | 15 | 55% (5 schoten) |
| 5 · Brandend dorp | Jachtboog | 7–11 | 10 | **58%** | 4,2 | 22% | 17 | 31% (9,6 schoten) |
| 5 · Brandend dorp | Smidskruisboog | 12–18 | 6 | **66%** | 2,4 | 21% | 16,2 | 60% (5,8 schoten) |
| 5 · Brandend dorp | Brandpotten | 9–16 | 5 | **64%** | 3 | 26% | 16,1 | 59% (5 schoten) |
| 6 · De Kust | Zeeboog | 8–12 | 10 | **61%** | 4,2 | 22% | 16,7 | 25% (9,6 schoten) |
| 6 · De Kust | Scheepskruisboog | 14–20 | 6 | **64%** | 2,3 | 21% | 16,1 | 63% (5,7 schoten) |
| 6 · De Kust | Harpoenwerper | 12–20 | 4 | **64%** | 2,7 | 23% | 16,1 | 62% (4 schoten) |
| 7 · Het Hoogland | Bergboog | 9–13 | 10 | **58%** | 4,2 | 23% | 16,5 | 32% (9,6 schoten) |
| 7 · Het Hoogland | Gemskruisboog | 15–22 | 6 | **65%** | 2,3 | 20% | 15,9 | 60% (5,6 schoten) |
| 7 · Het Hoogland | Werpstenen | 11–20 | 5 | **63%** | 2,9 | 23% | 15,6 | 53% (5 schoten) |
| 8 · Over de Rijn | Taxusboog | 10–15 | 10 | **61%** | 4,2 | 24% | 15,8 | 30% (9,6 schoten) |
| 8 · Over de Rijn | Runenkruisboog | 17–25 | 6 | **63%** | 2,2 | 22% | 15,6 | 62% (5,7 schoten) |
| 8 · Over de Rijn | Woudspiesen | 12–22 | 5 | **60%** | 2,8 | 22% | 15,5 | 54% (5 schoten) |
| 9 · Colonia | Syrische boog | 11–17 | 10 | **61%** | 4,1 | 24% | 15,5 | 31% (9,5 schoten) |
| 9 · Colonia | Gastraphetes | 19–28 | 6 | **64%** | 2,2 | 22% | 15 | 60% (5,6 schoten) |
| 9 · Colonia | Loden kogels | 11–19 | 8 | **62%** | 3,4 | 23% | 15,2 | 35% (7,8 schoten) |
| 10 · Vetera | Parthische boog | 12–19 | 10 | **60%** | 4 | 23% | 15,9 | 31% (9,5 schoten) |
| 10 · Vetera | Handscorpio | 22–31 | 6 | **66%** | 2,2 | 21% | 15,3 | 70% (5,5 schoten) |
| 10 · Vetera | Gouden slinger | 12–22 | 8 | **58%** | 3,4 | 23% | 15,9 | 39% (7,8 schoten) |

## 8. Epische sets en legendarische stukken (echte motor)

Winstkans van wie het draagt tegen een gelijke strijder met winkelspul uit hetzelfde gebied (50% = even goed). Regels: vier stukken van een set 53% tot 74%, de hele set 62% tot 86%, een los episch stuk 47% tot 66%, een legendarisch stuk 52% tot 72%.

| Gebied | Set | Vier stukken | Alle acht |
|---|---|---|---|
| 1 · Woud | De Roedel | 61% | **83%** |
| 2 · Noviomagus | Lieveling van de Arena | 65% | **77%** |
| 3 · Castellum | Het Verloren Legioen | 70% | **86%** |
| 4 · De Venen | Wat het Veen Bewaart | 74% | **85%** |
| 5 · Brandend dorp | As en Aambeeld | 66% | **82%** |
| 6 · De Kust | De Zeewolven | 70% | **82%** |
| 7 · Het Hoogland | Kinderen van de Berg | 74% | **86%** |
| 8 · Over de Rijn | De Runenzang | 72% | **86%** |
| 9 · Colonia | De Stille Lijfwacht | 64% | **84%** |
| 10 · Vetera | De Zegetocht | 69% | **81%** |

| Gebied | Stuk | Rang | Winst |
|---|---|---|---|
| 1 · Woud | Uilenroep | episch | **55%** |
| 1 · Woud | Donderkei | episch | **64%** |
| 1 · Woud | Sluipschoenen | episch | **57%** |
| 1 · Woud | Fenrirs Keten | legendarisch | **66%** |
| 2 · Noviomagus | Mes van de Marktmeester | episch | **56%** |
| 2 · Noviomagus | De Volle Tribune | episch | **53%** |
| 2 · Noviomagus | Zandlopers | episch | **56%** |
| 2 · Noviomagus | De Duim van de Keizer | legendarisch | **60%** |
| 3 · Castellum | Speer van de Nachtwacht | episch | **56%** |
| 3 · Castellum | Torenboog | episch | **55%** |
| 3 · Castellum | Stormbijl | episch | **65%** |
| 3 · Castellum | De Adelaar van Varus | legendarisch | **64%** |
| 4 · De Venen | Heksenkies | episch | **64%** |
| 4 · De Venen | Fluisterriet | episch | **55%** |
| 4 · De Venen | Kikkerleren Laarzen | episch | **57%** |
| 4 · De Venen | Het Hart van het Veen | legendarisch | **64%** |
| 5 · Brandend dorp | Ovenstaaf | episch | **59%** |
| 5 · Brandend dorp | Fakkelregen | episch | **61%** |
| 5 · Brandend dorp | Schort van de Bakker | episch | **51%** |
| 5 · Brandend dorp | Hartwigs Belofte | legendarisch | **66%** |
| 6 · De Kust | Meeuwenschrik | episch | **53%** |
| 6 · De Kust | De Scheepsbel | episch | **58%** |
| 6 · De Kust | Laarzen van de Strandjutter | episch | **52%** |
| 6 · De Kust | Schild van Nehalennia | legendarisch | **65%** |
| 7 · Het Hoogland | Gemsoog | episch | **51%** |
| 7 · Het Hoogland | Mijnlicht | episch | **56%** |
| 7 · Het Hoogland | Bergkruipers | episch | **55%** |
| 7 · Het Hoogland | Het Oog van Donar | legendarisch | **69%** |
| 8 · Over de Rijn | Wolvenmaan | episch | **60%** |
| 8 · Over de Rijn | Boog van de Oude Taxus | episch | **51%** |
| 8 · Over de Rijn | Broek van de Boswachter | episch | **57%** |
| 8 · Over de Rijn | Wodans Oog | legendarisch | **68%** |
| 9 · Colonia | Drieëntwintigste Steek | episch | **52%** |
| 9 · Colonia | Ruiterstorm | episch | **52%** |
| 9 · Colonia | Toga van een Dode Senator | episch | **53%** |
| 9 · Colonia | Caesars Laatste Woord | legendarisch | **68%** |
| 10 · Vetera | Bijl uit de Bundel | episch | **63%** |
| 10 · Vetera | Scorpioensteek | episch | **50%** |
| 10 · Vetera | Laarzen van de Ereronde | episch | **53%** |
| 10 · Vetera | De Fluisteraar | legendarisch | **69%** |

## 9. Verbeteren bij de smid (echte motor)

Twee gelijke strijders; de een heeft winkelspul van het gebied op +5. Winst = hoe vaak die wint. Regels: alleen het wapen verbeterd 50% tot 64%, alles verbeterd 66% tot 90%, alles verbeterd tegen een hele epische set 28% tot 62%, tegen het winkelspul van het volgende gebied 45% tot 82%. Prijs: wat acht stukken kopen en helemaal verbeteren kost.

| Gebied | Wapen +5 | Alles +5 | tegen epische set | tegen volgend gebied | Kopen | Helemaal verbeteren |
|---|---|---|---|---|---|---|
| 1 · Woud | 60% | 71% | 29% | – | 380 | 1825 |
| 2 · Noviomagus | 59% | 70% | 48% | – | 900 | 4055 |
| 3 · Castellum | 61% | 78% | 39% | 65% | 1540 | 6930 |
| 4 · De Venen | 58% | 80% | 38% | 67% | 2240 | 10090 |
| 5 · Brandend dorp | 57% | 74% | 41% | 66% | 3245 | 14625 |
| 6 · De Kust | 58% | 79% | 41% | 62% | 4670 | 21035 |
| 7 · Het Hoogland | 60% | 75% | 34% | 66% | 6785 | 30555 |
| 8 · Over de Rijn | 59% | 83% | 41% | 71% | 9735 | 43830 |
| 9 · Colonia | 61% | 86% | 51% | 75% | 14160 | 63720 |
| 10 · Vetera | 62% | 85% | 52% | – | 20650 | 92925 |

## 10. Moves (echte motor)

Winstkans van wie de move meeneemt tegen precies dezelfde strijder zonder (50% = de move doet niets). Regels: één move gemiddeld 52% tot 64%, tussen de sterkste en de zwakste hoogstens 10%, drie samen 55% tot 80%.

| Move | Set | Vraagt | Gebied 1 (Woud) | Gebied 5 (Brandend dorp) | Gebied 10 (Vetera) | Gemiddeld |
|---|---|---|---|---|---|---|
| Speerdans | Wapenkunsten | met een speer | 57% | 58% | 57% | **57%** |
| Bloedhaal | Wapenkunsten | met een zwaard of dolk | 55% | 54% | 58% | **56%** |
| Aardbeving | Wapenkunsten | met een knots of hamer | 55% | 58% | 59% | **57%** |
| Bijlworp | Wapenkunsten | met een bijl | 60% | 57% | 61% | **59%** |
| Schildstoot | Krijgslisten | met schild | 56% | 60% | 61% | **59%** |
| Stormram | Krijgslisten | met twee zware stukken pantser | 55% | 57% | 56% | **56%** |
| Schaduwsprong | Krijgslisten | zonder schild | 54% | 55% | 58% | **56%** |
| Regen uit de lucht | Krijgslisten | met een afstandswapen | 56% | 57% | 56% | **56%** |
| Berserkergang | Krijgslisten | zonder zwaar pantser | 62% | 59% | 54% | **58%** |
| Vuurbal | Spreuken | met een sieraad om | 55% | 58% | 60% | **57%** |
| Bliksemschicht | Spreuken | met een sieraad om | 55% | 54% | 58% | **56%** |
| Zielendief | Spreuken | met een sieraad om | 50% | 55% | 56% | **54%** |
| Wintergreep | Spreuken | met een mantel om | 54% | 55% | 57% | **55%** |
| Ravenzwerm | Spreuken | met een mantel om | 57% | 55% | 60% | **57%** |
| Levenslied | Spreuken | met een mantel om | 53% | 56% | 59% | **56%** |
| Wortelstrik | Spreuken | zonder zwaar pantser | 53% | 54% | 56% | **54%** |
| Wolvenbeet | Spreuken | met een mantel om | 55% | 57% | 59% | **57%** |
| Berenklauw | Spreuken | zonder schild | 54% | 60% | 64% | **59%** |
| Uilenblik | Spreuken | zonder helm | 52% | 59% | 61% | **57%** |
| Hertensprong | Spreuken | zonder zwaar pantser | 50% | 58% | 59% | **56%** |
| Zwijnenstorm | Spreuken | met twee zware stukken pantser | 56% | 53% | 59% | **56%** |
| Doornhaag | Spreuken | met schild | 54% | 60% | 60% | **58%** |
| Spinnenweb | Spreuken | met een mantel om | 54% | 57% | 62% | **58%** |
| Bijenzwerm | Spreuken | met een sieraad om | 56% | 61% | 58% | **58%** |
| Eikenhuid | Spreuken | zonder zwaar pantser | 58% | 59% | 58% | **58%** |
| Vossenlist | Spreuken | zonder schild | 50% | 59% | 59% | **56%** |
| Vlammentong | Spreuken | met een sieraad om | 56% | 62% | 60% | **59%** |
| Vuurregen | Spreuken | met een mantel om | 56% | 59% | 60% | **59%** |
| Gloeiend blad | Spreuken | met een zwaard of dolk | 53% | 56% | 58% | **56%** |
| Asregen | Spreuken | met een mantel om | 58% | 55% | 59% | **58%** |
| Vuurwals | Spreuken | met twee zware stukken pantser | 53% | 54% | 59% | **55%** |
| Aanwakkeren | Spreuken | met een sieraad om | 54% | 54% | 61% | **56%** |
| Drakenhart | Spreuken | zonder zwaar pantser | 55% | 58% | 54% | **56%** |
| Vallende ster | Spreuken | zonder helm | 54% | 60% | 62% | **59%** |
| Offervuur | Spreuken | met een sieraad om | 58% | 59% | 60% | **59%** |
| Magneetsteen | Spreuken | met twee zware stukken pantser | 58% | 60% | 60% | **59%** |
| Roestvloek | Spreuken | met een sieraad om | 54% | 57% | 60% | **57%** |
| Zwaardendans | Spreuken | met een zwaard of dolk | 54% | 56% | 61% | **57%** |
| IJzeren muur | Spreuken | met schild | 54% | 56% | 52% | **54%** |
| Speerregen | Spreuken | met een speer | 57% | 57% | 58% | **57%** |
| Bronzen klok | Spreuken | met een helm op | 59% | 58% | 65% | **61%** |
| Smidshamer | Spreuken | met een knots of hamer | 56% | 55% | 62% | **57%** |
| Kettingen | Spreuken | zonder schild | 57% | 62% | 62% | **60%** |
| IJzersplinters | Spreuken | met een bijl | 56% | 57% | 59% | **57%** |
| Geest van het legioen | Spreuken | met twee zware stukken pantser | 59% | 60% | 57% | **59%** |
| Dwaallicht | Spreuken | zonder helm | 55% | 60% | 59% | **58%** |
| Paddenkus | Spreuken | met een sieraad om | 54% | 59% | 63% | **59%** |
| Moerasdamp | Spreuken | met een mantel om | 57% | 56% | 54% | **56%** |
| Drijfzand | Spreuken | zonder zwaar pantser | 55% | 59% | 56% | **57%** |
| Bloedzuigers | Spreuken | met een mantel om | 56% | 60% | 61% | **59%** |
| Vuist van Moerwortel | Spreuken | met twee zware stukken pantser | 56% | 56% | 60% | **58%** |
| Rotte wond | Spreuken | met een zwaard of dolk | 53% | 57% | 63% | **58%** |
| Heksensoep | Spreuken | met een sieraad om | 60% | 60% | 59% | **60%** |
| Schimmenhand | Spreuken | met een mantel om | 54% | 58% | 60% | **57%** |
| Klaagzang | Spreuken | zonder helm | 56% | 57% | 58% | **57%** |
| Bloedpact | Spreuken | zonder zwaar pantser | 57% | 58% | 53% | **56%** |
| Hond van de put | Spreuken | met een sieraad om | 56% | 58% | 63% | **59%** |
| Dodendans | Spreuken | zonder schild | 54% | 59% | 56% | **57%** |
| Bloedbron | Spreuken | met een sieraad om | 55% | 56% | 60% | **57%** |
| Wraakgeest | Spreuken | met een zwaard of dolk | 55% | 59% | 59% | **58%** |
| Grafkou | Spreuken | met een mantel om | 54% | 62% | 56% | **57%** |
| Voorouders | Spreuken | met een helm op | 54% | 59% | 62% | **58%** |
| Springvloed | Spreuken | met een mantel om | 57% | 53% | 60% | **57%** |
| Harpoen | Spreuken | met een speer | 57% | 56% | 55% | **56%** |
| Wervelwind | Spreuken | zonder schild | 58% | 58% | 56% | **57%** |
| Zout in de wonden | Spreuken | met een sieraad om | 63% | 61% | 62% | **62%** |
| Zeemansgeluk | Spreuken | zonder zwaar pantser | 55% | 59% | 61% | **59%** |
| Donderklap | Spreuken | met een knots of hamer | 57% | 62% | 58% | **59%** |
| Muil van de Wadworm | Spreuken | met twee zware stukken pantser | 51% | 57% | 54% | **54%** |
| Kettingbliksem | Spreuken | met een helm op | 54% | 53% | 57% | **55%** |
| Oog van de storm | Spreuken | met een mantel om | 57% | 62% | 61% | **60%** |
| IJspegel | Spreuken | met een sieraad om | 56% | 57% | 63% | **59%** |
| Sneeuwstorm | Spreuken | met een mantel om | 59% | 57% | 60% | **59%** |
| Rotsblok | Spreuken | met een knots of hamer | 56% | 61% | 63% | **60%** |
| Splijtend ijs | Spreuken | met een bijl | 52% | 56% | 60% | **56%** |
| Bergbron | Spreuken | met een sieraad om | 54% | 61% | 58% | **58%** |
| Lawine | Spreuken | met twee zware stukken pantser | 58% | 60% | 61% | **60%** |
| Trollenhuid | Spreuken | met schild | 55% | 58% | 58% | **57%** |
| IJskooi | Spreuken | zonder helm | 52% | 57% | 58% | **56%** |
| Noordenwind | Spreuken | zonder zwaar pantser | 53% | 60% | 59% | **57%** |
| Rune van kracht | Spreuken | met een speer | 63% | 60% | 53% | **59%** |
| Rune van het lot | Spreuken | met een sieraad om | 55% | 55% | 56% | **55%** |
| Speer van Wodan | Spreuken | met een speer | 55% | 56% | 58% | **57%** |
| Galgenstrop | Spreuken | zonder zwaar pantser | 56% | 56% | 60% | **57%** |
| Dichtersmede | Spreuken | met een helm op | 58% | 61% | 55% | **58%** |
| Sleipnir | Spreuken | met twee zware stukken pantser | 59% | 58% | 59% | **59%** |
| Adem van Nidhögg | Spreuken | met een sieraad om | 52% | 58% | 61% | **57%** |
| Berserkerrune | Spreuken | zonder schild | 55% | 59% | 60% | **58%** |
| Runenband | Spreuken | met een mantel om | 56% | 61% | 59% | **59%** |
| Zonnestraal | Spreuken | zonder helm | 54% | 58% | 60% | **57%** |
| Vuist van Jupiter | Spreuken | met een helm op | 56% | 56% | 63% | **58%** |
| Zegen van Mars | Spreuken | met een zwaard of dolk | 55% | 56% | 57% | **56%** |
| Adelaar van het legioen | Spreuken | met een helm op | 58% | 57% | 58% | **58%** |
| Keizerlijk zegel | Spreuken | met een sieraad om | 51% | 61% | 61% | **57%** |
| Kus van Venus | Spreuken | zonder zwaar pantser | 55% | 59% | 58% | **57%** |
| Sterrenregen | Spreuken | met een mantel om | 56% | 55% | 55% | **56%** |
| Schild van Minerva | Spreuken | met schild | 53% | 62% | 56% | **57%** |
| Morgenrood | Spreuken | met een sieraad om | 57% | 61% | 55% | **58%** |
| Smidse van Vulcanus | Spreuken | met een bijl | 59% | 55% | 59% | **58%** |
| Nachtmes | Spreuken | zonder schild | 57% | 56% | 61% | **58%** |
| Schaduwbeeld | Spreuken | zonder zwaar pantser | 55% | 60% | 59% | **58%** |
| Noodlot | Spreuken | met een sieraad om | 54% | 57% | 60% | **57%** |
| Tempelvloek | Spreuken | met een mantel om | 61% | 61% | 63% | **62%** |
| Zwart gat | Spreuken | zonder helm | 57% | 55% | 59% | **57%** |
| Schaduwslang | Spreuken | met een sieraad om | 56% | 56% | 59% | **57%** |
| Ommekeer | Spreuken | met een helm op | 59% | 57% | 58% | **58%** |
| Hamer van Magusanus | Spreuken | met een knots of hamer | 58% | 59% | 65% | **61%** |
| Zand van de tijd | Spreuken | met een mantel om | 60% | 60% | 63% | **61%** |
| Laatste woord | Spreuken | met een zwaard of dolk | 53% | 53% | 60% | **55%** |
| Handpalmstoot | De open hand | zonder zwaar pantser | 59% | 65% | 65% | **63%** |
| Wervelschop | De open hand | zonder zwaar pantser | 59% | 62% | 65% | **62%** |
| Drukpunt | De open hand | zonder zwaar pantser | 54% | 58% | 60% | **57%** |
| Vuistenregen | De open hand | zonder zwaar pantser | 55% | 62% | 68% | **61%** |
| IJzeren adem | De open hand | zonder zwaar pantser | 56% | 60% | 53% | **56%** |

| Drie samen | Moves | Gebied 1 (Woud) | Gebied 5 (Brandend dorp) | Gebied 10 (Vetera) | Gemiddeld |
|---|---|---|---|---|---|
| Lijfwacht (speer, schild) | Speerdans, Schildstoot, Levenslied | 57% | 64% | 64% | **62%** |
| Legionair (zwaard, zwaar pantser) | Bloedhaal, Schildstoot, Stormram | 72% | 72% | 77% | **74%** |
| Berserker (bijl, geen schild) | Bijlworp, Berserkergang, Schaduwsprong | 70% | 70% | 69% | **69%** |
| Reus (knots, zwaar pantser) | Aardbeving, Stormram, Wintergreep | 63% | 62% | 67% | **64%** |
| Ziener (sieraad) | Vuurbal, Bliksemschicht, Zielendief | 57% | 60% | 67% | **62%** |
| Druïde (mantel, licht) | Wortelstrik, Ravenzwerm, Levenslied | 60% | 63% | 69% | **64%** |
| Jager (boog) | Regen uit de lucht, Wortelstrik, Ravenzwerm | 64% | 67% | 71% | **67%** |
| Vuurtovenaar (sieraad) | Offervuur, Aanwakkeren, Vuurbal | 65% | 68% | 73% | **69%** |
| IJsheks (bijl, mantel) | IJspegel, Splijtend ijs, Sneeuwstorm | 67% | 65% | 70% | **67%** |
| Gifmenger (sieraad, mantel) | Paddenkus, Moerasdamp, Heksensoep | 66% | 69% | 75% | **70%** |
| Bergreus (zwaar pantser) | Lawine, Muil van de Wadworm, Vuurwals | 58% | 62% | 71% | **64%** |
| Schaduw (zwaard, geen schild) | Nachtmes, Tempelvloek, Laatste woord | 65% | 67% | 74% | **69%** |
| Runenspeer (speer, licht) | Rune van kracht, Speer van Wodan, Galgenstrop | 66% | 68% | 70% | **68%** |
| Stille broeder (licht) | Handpalmstoot, Vuistenregen, Drukpunt | 63% | 75% | 81% | **73%** |

OK: de balans klopt binnen de grenzen.
