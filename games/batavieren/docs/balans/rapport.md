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
| Steenspeer | 0 | 59% | 59% | 39% | 30% | **47%** |
| Blote handen | 0 | 14% | 11% | 5% | 1% | **8%** |
| Knuppel | 15 | 51% | 45% | 38% | 25% | **39%** |
| Vuurstenen mes | 40 | 59% | 63% | 42% | 17% | **45%** |
| Everspies | 55 | 67% | 64% | 47% | 32% | **52%** |
| Steenknots | 70 | 55% | 48% | 40% | 25% | **42%** |
| Koperen pugio | 80 | 63% | 65% | 44% | 22% | **48%** |
| Keihamer | 95 | 56% | 56% | 47% | 32% | **48%** |
| Koperen hasta | 110 | 69% | 61% | 46% | 36% | **53%** |
| Stenen bijl | 120 | 66% | 64% | 44% | 31% | **51%** |
| Bronzen gladius | 130 | 70% | 64% | 47% | 27% | **52%** |
| Koperen dolabra | 160 | 68% | 62% | 56% | 32% | **54%** |
| Bronzen pilum | 190 | 71% | 64% | 54% | 42% | **57%** |
| Bronzen vleugelknots | 210 | 69% | 65% | 59% | 48% | **60%** |
| Bronzen spatha | 230 | 78% | 73% | 56% | 39% | **61%** |
| Zwaar pilum | 245 | 76% | 83% | 59% | 49% | **66%** |
| Soldatendolk | 245 | 74% | 69% | 51% | 32% | **56%** |
| Spijkerknots | 245 | 74% | 67% | 60% | 49% | **62%** |
| Werpbijl | 245 | 69% | 67% | 61% | 35% | **58%** |
| Legioenshasta | 260 | 76% | 86% | 59% | 46% | **67%** |
| Legioensgladius | 260 | 75% | 69% | 57% | 36% | **59%** |
| IJzeren knots | 260 | 73% | 65% | 62% | 50% | **63%** |
| Pioniersbijl | 260 | 71% | 69% | 54% | 35% | **57%** |
| Hulpspeer | 300 | 78% | 79% | 65% | 50% | **68%** |
| Cavaleriespatha | 300 | 77% | 71% | 61% | 44% | **63%** |
| Belegeringshamer | 300 | 75% | 69% | 67% | 57% | **67%** |
| Legioensdolabra | 300 | 72% | 71% | 66% | 39% | **62%** |
| Aalspeer | 360 | 76% | 78% | 66% | 51% | **68%** |
| Rietmes | 360 | 79% | 73% | 62% | 47% | **65%** |
| Moerasvleugel | 360 | 75% | 69% | 66% | 54% | **66%** |
| Moerasbijltje | 360 | 77% | 75% | 64% | 46% | **65%** |
| Veenpiek | 380 | 78% | 85% | 62% | 56% | **70%** |
| Veenzwaard | 380 | 80% | 76% | 60% | 45% | **65%** |
| Veenknots | 380 | 76% | 69% | 66% | 54% | **66%** |
| Veenbijl | 380 | 76% | 74% | 63% | 46% | **65%** |
| Moerasspriet | 435 | 81% | 82% | 71% | 54% | **72%** |
| Moerasslagzwaard | 435 | 82% | 76% | 62% | 47% | **66%** |
| Wortelhamer | 435 | 77% | 72% | 70% | 60% | **70%** |
| Turfbijl | 435 | 79% | 74% | 73% | 49% | **69%** |
| Gloeiende priem | 525 | 80% | 80% | 71% | 56% | **72%** |
| Smidsdolk | 525 | 83% | 76% | 67% | 52% | **69%** |
| Brandknots | 525 | 79% | 73% | 70% | 60% | **70%** |
| Smidsbijltje | 525 | 79% | 76% | 72% | 49% | **69%** |
| Hartwigs speer | 550 | 81% | 87% | 69% | 62% | **75%** |
| Hartwigs zwaard | 550 | 83% | 78% | 68% | 53% | **70%** |
| Hartwigs hamer | 550 | 83% | 75% | 75% | 62% | **74%** |
| Hartwigs bijl | 550 | 80% | 78% | 69% | 53% | **70%** |
| Rookspies | 635 | 83% | 84% | 76% | 60% | **76%** |
| Brandzwaard | 635 | 84% | 81% | 67% | 56% | **72%** |
| Aambeeldhamer | 635 | 82% | 76% | 77% | 65% | **75%** |
| Brandbijl | 635 | 87% | 79% | 76% | 56% | **74%** |
| Zeespies | 750 | 83% | 84% | 77% | 62% | **77%** |
| Kromdolk | 750 | 84% | 80% | 73% | 58% | **74%** |
| Kielhamer | 750 | 85% | 77% | 78% | 65% | **76%** |
| Strandbijltje | 750 | 87% | 80% | 76% | 57% | **75%** |
| Harpoen | 790 | 86% | 88% | 70% | 67% | **77%** |
| Kustzwaard | 790 | 86% | 84% | 70% | 53% | **73%** |
| Ankerknots | 790 | 86% | 79% | 81% | 63% | **77%** |
| Enterbijl | 790 | 87% | 79% | 76% | 56% | **74%** |
| Walvisspeer | 910 | 86% | 90% | 75% | 73% | **81%** |
| Zeeroverszwaard | 910 | 87% | 86% | 72% | 59% | **76%** |
| Scheepshamer | 910 | 88% | 79% | 83% | 68% | **79%** |
| Scheepsbijl | 910 | 87% | 83% | 80% | 61% | **77%** |
| Gemsspies | 1095 | 87% | 90% | 77% | 73% | **82%** |
| Jachtmes | 1095 | 84% | 85% | 74% | 64% | **76%** |
| Mijnwerkershamer | 1095 | 90% | 81% | 85% | 68% | **81%** |
| IJsbijl | 1095 | 87% | 84% | 79% | 63% | **78%** |
| Bergspeer | 1150 | 88% | 90% | 79% | 74% | **83%** |
| Bergzwaard | 1150 | 89% | 89% | 77% | 64% | **79%** |
| Rotsknots | 1150 | 91% | 82% | 85% | 70% | **82%** |
| Bergbijl | 1150 | 87% | 87% | 82% | 67% | **80%** |
| Berenspriet | 1325 | 89% | 91% | 81% | 76% | **84%** |
| Norisch langzwaard | 1325 | 89% | 89% | 77% | 62% | **79%** |
| Berghamer | 1325 | 92% | 86% | 87% | 72% | **84%** |
| Dubbelbijl | 1325 | 87% | 87% | 83% | 67% | **81%** |
| Woudspeer | 1570 | 89% | 91% | 84% | 79% | **85%** |
| Woudseax | 1570 | 87% | 90% | 81% | 66% | **81%** |
| Eikenknots | 1570 | 91% | 85% | 87% | 69% | **83%** |
| Woudbijltje | 1570 | 88% | 88% | 87% | 68% | **83%** |
| Runenframea | 1650 | 90% | 90% | 82% | 75% | **84%** |
| Runenzwaard | 1650 | 90% | 89% | 77% | 66% | **81%** |
| Runenknots | 1650 | 91% | 85% | 88% | 73% | **84%** |
| Runenbijl | 1650 | 88% | 87% | 85% | 64% | **81%** |
| Speer van Wodan | 1895 | 93% | 91% | 86% | 80% | **87%** |
| Zwaard van Arminius | 1895 | 92% | 91% | 82% | 68% | **83%** |
| Donderhamer | 1895 | 93% | 86% | 89% | 76% | **86%** |
| Bijl van Donar | 1895 | 90% | 88% | 88% | 70% | **84%** |
| Contus | 2280 | 92% | 90% | 87% | 79% | **87%** |
| Zilveren pugio | 2280 | 91% | 90% | 86% | 70% | **84%** |
| Zilveren vleugelknots | 2280 | 91% | 86% | 93% | 76% | **86%** |
| Zilveren werpbijl | 2280 | 90% | 88% | 89% | 72% | **85%** |
| Zilveren hasta | 2400 | 93% | 91% | 87% | 81% | **88%** |
| Zilveren gladius | 2400 | 93% | 93% | 84% | 72% | **85%** |
| Zilveren knots | 2400 | 93% | 89% | 90% | 76% | **87%** |
| Zilveren dolabra | 2400 | 89% | 88% | 88% | 73% | **84%** |
| Ruiterlans | 2760 | 95% | 93% | 89% | 83% | **90%** |
| Praetoriaanse spatha | 2760 | 93% | 94% | 85% | 72% | **86%** |
| Gladiatorenhamer | 2760 | 95% | 90% | 93% | 80% | **89%** |
| Beulsbijl | 2760 | 91% | 91% | 89% | 77% | **87%** |
| Pilum van Mars | 3325 | 94% | 93% | 89% | 85% | **90%** |
| Dolk van Brutus | 3325 | 94% | 94% | 90% | 78% | **89%** |
| Hamer van Vulcanus | 3325 | 94% | 91% | 93% | 79% | **89%** |
| Keizersbijl | 3325 | 91% | 90% | 90% | 78% | **87%** |
| Gouden hasta | 3500 | 95% | 93% | 89% | 85% | **90%** |
| Gouden gladius | 3500 | 93% | 95% | 87% | 75% | **87%** |
| Gouden knots | 3500 | 94% | 92% | 93% | 80% | **89%** |
| Bijl van de lictor | 3500 | 91% | 90% | 89% | 77% | **87%** |
| Legaatslancea | 4025 | 94% | 92% | 92% | 87% | **91%** |
| Generaalsspatha | 4025 | 93% | 96% | 91% | 74% | **88%** |
| Keizersmoker | 4025 | 94% | 92% | 92% | 81% | **90%** |
| Labrys | 4025 | 94% | 92% | 90% | 81% | **89%** |

### Pantser

| Item | Prijs | seax + leer | knots + wambuis | hasta + maliën | spatha + lorica | Gemiddeld |
|---|---|---|---|---|---|---|
| Geen pantser | 0 | 48% | 59% | 28% | 18% | **38%** |
| Leren borststuk | 60 | 59% | 59% | 39% | 30% | **47%** |
| Gewatteerd wambuis | 70 | 55% | 64% | 36% | 24% | **45%** |
| Bronzen maliën | 160 | 71% | 54% | 36% | 28% | **47%** |
| Schubbenpantser | 210 | 65% | 52% | 41% | 24% | **45%** |
| Bronzen lorica | 260 | 68% | 57% | 48% | 24% | **49%** |
| Thoracomachus | 295 | 69% | 69% | 47% | 34% | **55%** |
| Hulpmaliën | 310 | 74% | 67% | 51% | 33% | **56%** |
| IJzeren lorica | 360 | 70% | 66% | 45% | 36% | **54%** |
| Vilten jak | 435 | 72% | 72% | 47% | 39% | **57%** |
| Veenmaliën | 455 | 77% | 71% | 50% | 36% | **58%** |
| Moeraslorica | 525 | 80% | 74% | 58% | 39% | **63%** |
| Smidsschort | 625 | 74% | 75% | 52% | 41% | **60%** |
| Hartwigs maliën | 660 | 79% | 74% | 57% | 40% | **62%** |
| Smidsplaten | 760 | 81% | 77% | 64% | 42% | **66%** |
| Robbenwambuis | 900 | 75% | 75% | 59% | 40% | **62%** |
| Schubben van de kust | 950 | 82% | 74% | 61% | 44% | **65%** |
| Zeelorica | 1090 | 83% | 77% | 68% | 45% | **68%** |
| Bontwambuis | 1310 | 77% | 76% | 60% | 44% | **64%** |
| Bergmaliën | 1380 | 82% | 75% | 65% | 44% | **66%** |
| Bergplaten | 1585 | 85% | 82% | 69% | 45% | **70%** |
| Woudwambuis | 1880 | 80% | 80% | 68% | 45% | **68%** |
| Runenmaliën | 1980 | 82% | 77% | 65% | 47% | **67%** |
| Arminius' kuras | 2275 | 87% | 80% | 70% | 46% | **71%** |
| Linothorax | 2735 | 82% | 82% | 67% | 48% | **69%** |
| Zilveren schubben | 2880 | 85% | 79% | 68% | 46% | **70%** |
| Praetoriaans kuras | 3310 | 90% | 81% | 74% | 53% | **74%** |
| Gouden subarmalis | 3990 | 82% | 83% | 71% | 49% | **71%** |
| Gouden schubben | 4200 | 89% | 80% | 72% | 47% | **72%** |
| Musculata | 4830 | 90% | 84% | 76% | 52% | **75%** |

### Helm

| Item | Prijs | seax + leer | knots + wambuis | hasta + maliën | spatha + lorica | Gemiddeld |
|---|---|---|---|---|---|---|
| Geen helm | 0 | 47% | 55% | 36% | 21% | **39%** |
| Leren kap | 35 | 59% | 59% | 39% | 30% | **47%** |
| Koperen helm | 90 | 59% | 57% | 40% | 28% | **46%** |
| Wolfskop | 120 | 61% | 59% | 38% | 26% | **46%** |
| Bronzen galea | 150 | 61% | 61% | 43% | 32% | **49%** |
| Gevoerde kap | 175 | 63% | 63% | 41% | 33% | **50%** |
| Hulpshelm | 180 | 63% | 60% | 40% | 33% | **49%** |
| Legioensgalea | 210 | 64% | 64% | 42% | 36% | **51%** |
| Mosmuts | 255 | 64% | 63% | 41% | 35% | **50%** |
| Veenhelm | 265 | 65% | 63% | 43% | 35% | **51%** |
| Moerasgalea | 305 | 66% | 65% | 46% | 36% | **53%** |
| Smidskap | 365 | 66% | 66% | 44% | 36% | **53%** |
| Hartwigs helm | 385 | 66% | 67% | 44% | 35% | **53%** |
| Ketelhelm | 445 | 67% | 68% | 48% | 37% | **55%** |
| Zeildoekkap | 525 | 68% | 69% | 47% | 37% | **55%** |
| Zeehelm | 555 | 68% | 69% | 47% | 36% | **55%** |
| Hoornhelm | 635 | 70% | 71% | 46% | 40% | **57%** |
| Bontmuts | 765 | 70% | 71% | 47% | 38% | **56%** |
| Berghelm | 805 | 70% | 71% | 48% | 38% | **56%** |
| Berenkop | 925 | 71% | 75% | 53% | 39% | **59%** |
| Berenvelkap | 1095 | 70% | 74% | 52% | 39% | **59%** |
| Runenhelm | 1155 | 71% | 74% | 52% | 40% | **59%** |
| Kalkriese-masker | 1330 | 73% | 78% | 53% | 41% | **61%** |
| Linnen kap | 1595 | 72% | 75% | 53% | 40% | **60%** |
| Zilveren ruiterhelm | 1680 | 74% | 75% | 53% | 41% | **60%** |
| Praetoriaanse helm | 1930 | 73% | 78% | 53% | 43% | **62%** |
| Keizerlijke vilthelm | 2330 | 74% | 77% | 51% | 42% | **61%** |
| Gouden galea | 2450 | 74% | 78% | 51% | 42% | **61%** |
| Generaalshelm | 2820 | 73% | 79% | 54% | 44% | **62%** |

### Armen

| Item | Prijs | seax + leer | knots + wambuis | hasta + maliën | spatha + lorica | Gemiddeld |
|---|---|---|---|---|---|---|
| Blote armen | 0 | 56% | 64% | 42% | 24% | **47%** |
| Leren armstukken | 30 | 59% | 59% | 39% | 30% | **47%** |
| Koperen manica | 95 | 63% | 59% | 39% | 30% | **48%** |
| Gevoerde mouwen | 125 | 60% | 59% | 36% | 30% | **46%** |
| Leren manica | 130 | 61% | 59% | 36% | 30% | **46%** |
| Legioensmanica | 150 | 62% | 59% | 39% | 31% | **48%** |
| Vilten mouwen | 180 | 60% | 60% | 36% | 30% | **46%** |
| Veenarmstukken | 190 | 62% | 59% | 37% | 30% | **47%** |
| Veenmanica | 220 | 62% | 60% | 39% | 31% | **48%** |
| Wollen windsels | 260 | 60% | 59% | 37% | 30% | **47%** |
| Smidshandschoenen | 275 | 62% | 59% | 38% | 30% | **47%** |
| Ketelarmen | 315 | 62% | 60% | 39% | 31% | **48%** |
| Zeildoekmouwen | 375 | 60% | 59% | 38% | 30% | **47%** |
| Schubarmen | 395 | 62% | 59% | 38% | 30% | **47%** |
| Zeemanica | 455 | 62% | 60% | 39% | 31% | **48%** |
| Bontmouwen | 545 | 60% | 59% | 38% | 30% | **47%** |
| Bergarmstukken | 575 | 62% | 59% | 38% | 30% | **47%** |
| Bergmanica | 660 | 63% | 60% | 39% | 31% | **48%** |
| Woudmouwen | 785 | 60% | 60% | 38% | 30% | **47%** |
| Runenarmringen | 825 | 62% | 59% | 38% | 30% | **47%** |
| Wodans armen | 950 | 63% | 60% | 40% | 31% | **48%** |
| Linnen manica | 1140 | 61% | 60% | 38% | 30% | **47%** |
| Zilveren armstukken | 1200 | 62% | 60% | 39% | 30% | **48%** |
| Gladiatorenmanica | 1380 | 63% | 60% | 40% | 31% | **48%** |
| Keizerlijke mouwen | 1665 | 61% | 60% | 39% | 30% | **47%** |
| Gouden armstukken | 1750 | 62% | 60% | 39% | 30% | **48%** |
| Gouden manica | 2010 | 63% | 60% | 40% | 31% | **48%** |

### Benen

| Item | Prijs | seax + leer | knots + wambuis | hasta + maliën | spatha + lorica | Gemiddeld |
|---|---|---|---|---|---|---|
| Blote schenen | 0 | 54% | 59% | 39% | 30% | **45%** |
| Leren beenkappen | 30 | 59% | 59% | 39% | 30% | **47%** |
| Bronzen ocreae | 100 | 63% | 64% | 40% | 37% | **51%** |
| Gevoerde broek | 125 | 57% | 65% | 39% | 33% | **49%** |
| Leren ocreae | 130 | 60% | 64% | 39% | 35% | **49%** |
| Legioensocreae | 150 | 62% | 65% | 40% | 37% | **51%** |
| Vilten beenkappen | 180 | 57% | 65% | 39% | 34% | **49%** |
| Veenlaarzen | 190 | 60% | 64% | 39% | 35% | **49%** |
| Moerasocreae | 220 | 62% | 66% | 40% | 37% | **51%** |
| Wollen beenwindsels | 260 | 59% | 66% | 40% | 33% | **49%** |
| Smidslaarzen | 275 | 60% | 64% | 40% | 35% | **50%** |
| Ketelschenen | 315 | 63% | 65% | 40% | 37% | **51%** |
| Zeildoekbroek | 375 | 60% | 66% | 40% | 33% | **50%** |
| Schubbenbroek | 395 | 61% | 64% | 40% | 35% | **50%** |
| Zeeocreae | 455 | 64% | 66% | 40% | 37% | **51%** |
| Bontbroek | 545 | 60% | 67% | 40% | 35% | **50%** |
| Berglaarzen | 575 | 61% | 66% | 40% | 35% | **50%** |
| Bergocreae | 660 | 64% | 66% | 40% | 38% | **52%** |
| Woudwindsels | 785 | 60% | 66% | 40% | 34% | **50%** |
| Runenlaarzen | 825 | 61% | 65% | 40% | 37% | **51%** |
| Donars schenen | 950 | 65% | 66% | 40% | 37% | **52%** |
| Linnen broek | 1140 | 61% | 67% | 40% | 34% | **50%** |
| Zilveren scheenplaten | 1200 | 62% | 65% | 40% | 37% | **51%** |
| Ruiterocreae | 1380 | 65% | 67% | 40% | 38% | **52%** |
| Keizerlijke windsels | 1665 | 61% | 66% | 40% | 34% | **50%** |
| Gouden scheenplaten | 1750 | 63% | 66% | 40% | 37% | **51%** |
| Generaalsocreae | 2010 | 66% | 67% | 40% | 38% | **53%** |

### Schild

| Item | Prijs | seax + leer | knots + wambuis | hasta + maliën | spatha + lorica | Gemiddeld |
|---|---|---|---|---|---|---|
| Geen schild | 0 | 67% | 65% | 40% | 21% | **48%** |
| Rond schild | 0 | 59% | 59% | 39% | 30% | **47%** |
| Parma | 70 | 62% | 62% | 47% | 35% | **51%** |
| Scutum | 120 | 65% | 71% | 48% | 37% | **55%** |
| Ruiterparma | 175 | 71% | 70% | 46% | 41% | **57%** |
| Hulpclipeus | 180 | 69% | 63% | 49% | 33% | **53%** |
| Legioensscutum | 210 | 71% | 71% | 50% | 39% | **57%** |
| Moerasbeukelaar | 255 | 68% | 74% | 49% | 42% | **58%** |
| Veenschild | 265 | 69% | 69% | 52% | 38% | **57%** |
| Veenscutum | 305 | 73% | 74% | 50% | 44% | **60%** |
| Smidsbeukelaar | 365 | 69% | 74% | 54% | 43% | **60%** |
| Hartwigs schild | 385 | 72% | 74% | 54% | 41% | **60%** |
| Staldeurschild | 445 | 76% | 75% | 56% | 42% | **62%** |
| Kustbeukelaar | 525 | 73% | 78% | 56% | 44% | **63%** |
| Scheepsschild | 555 | 74% | 77% | 52% | 45% | **62%** |
| Zeescutum | 635 | 79% | 78% | 61% | 44% | **65%** |
| Steenbokbeukelaar | 765 | 77% | 79% | 56% | 47% | **65%** |
| Bergschild | 805 | 74% | 78% | 55% | 48% | **63%** |
| Bergscutum | 925 | 82% | 80% | 64% | 48% | **68%** |
| Woudbeukelaar | 1095 | 78% | 81% | 54% | 46% | **65%** |
| Runenschild | 1155 | 78% | 79% | 60% | 51% | **67%** |
| Arminius' schild | 1330 | 85% | 79% | 67% | 53% | **71%** |
| Zilveren parma | 1595 | 79% | 79% | 60% | 47% | **66%** |
| Zilveren schild | 1680 | 80% | 81% | 60% | 53% | **68%** |
| Praetoriaans scutum | 1930 | 85% | 81% | 68% | 55% | **72%** |
| Gouden parma | 2330 | 81% | 80% | 64% | 50% | **68%** |
| Gouden schild | 2450 | 81% | 81% | 59% | 57% | **69%** |
| Keizerlijk scutum | 2820 | 87% | 82% | 70% | 56% | **73%** |

### Pantser tegen zwaard of knots

Een strijder met hasta en een volle pantserset tegen een tegenstander zonder pantser met alleen een zwaard (seax, gladius) of alleen een knots (knots, hamer). Voordeel = winstkans min die zonder pantser (48% tegen zwaard, 61% tegen knots). Eisen: elke set gemiddeld ≥ 8% voordeel; metaal ≥ 10% meer voordeel tegen zwaarden dan tegen knotsen; gewatteerd tegenover leer samen ≥ 5% beter tegen knotsen dan tegen zwaarden.

| Set | Stukken | tegen zwaard | tegen knots | Gemiddeld | Zwaard − knots |
|---|---|---|---|---|---|
| Leer | leer, kap, armstukken, beenkappen | +20% | +7% | **+13%** | +13% |
| Gewatteerd | wambuis, kap, armstukken, beenkappen | +16% | +12% | **+14%** | +4% |
| Maliën | malien, brons, manica, ocreae | +26% | +3% | **+14%** | +23% |
| Schubben | schubben, brons, manica, ocreae | +24% | +3% | **+14%** | +20% |
| Lorica | lorica, galea, manica, ocreae | +29% | +8% | **+18%** | +22% |

## 7. Afstandswapens in elk gebied (echte motor)

Twee gelijke strijders met het level en de spullen van het gebied; de een heeft er een afstandswapen bij, de ander niet. Winst = hoe vaak de schutter wint (50% = je hebt er niets aan). Regels: tussen 55% en 68%, en de drie van een gebied hoogstens 10% uit elkaar. Laatste kolom: een speler die alleen maar wegloopt en schiet; dat wint hoogstens 74%.

| Gebied | Wapen | Schade | Schoten | Winst | Geschoten per gevecht | Deel van de schade | Beurten | Weglopen en schieten |
|---|---|---|---|---|---|---|---|---|
| 1 · Woud | Korte boog | 4–6 | 10 | **59%** | 4,2 | 24% | 16 | 30% (9,8 schoten) |
| 1 · Woud | Stokslinger | 4–9 | 6 | **64%** | 3,9 | 25% | 15,3 | 51% (6 schoten) |
| 1 · Woud | Slinger | 4–7 | 8 | **60%** | 3,5 | 22% | 15,9 | 36% (7,9 schoten) |
| 2 · Noviomagus | Hoornboog | 4–7 | 10 | **58%** | 4,1 | 23% | 15,8 | 30% (9,8 schoten) |
| 2 · Noviomagus | Manuballista | 8–11 | 6 | **61%** | 2,1 | 20% | 15,3 | 58% (5,8 schoten) |
| 2 · Noviomagus | Plumbatae | 6–10 | 5 | **59%** | 2,8 | 23% | 15,1 | 51% (5 schoten) |
| 3 · Castellum | Composietboog | 6–8 | 10 | **62%** | 4 | 24% | 15,6 | 28% (9,7 schoten) |
| 3 · Castellum | Arcuballista | 10–14 | 6 | **65%** | 2,2 | 20% | 15,1 | 57% (5,7 schoten) |
| 3 · Castellum | Balearische slinger | 6–10 | 8 | **58%** | 3,5 | 24% | 15,7 | 39% (7,9 schoten) |
| 4 · De Venen | Rietboog | 6–9 | 10 | **59%** | 4,1 | 24% | 15,5 | 28% (9,6 schoten) |
| 4 · De Venen | Veenkruisboog | 11–16 | 6 | **63%** | 2,2 | 22% | 14,8 | 68% (5,6 schoten) |
| 4 · De Venen | Werpspiesen | 8–14 | 5 | **62%** | 2,9 | 24% | 15,2 | 54% (5 schoten) |
| 5 · Brandend dorp | Jachtboog | 7–11 | 10 | **58%** | 4,3 | 22% | 17,1 | 28% (9,6 schoten) |
| 5 · Brandend dorp | Smidskruisboog | 12–18 | 6 | **66%** | 2,4 | 21% | 16,4 | 60% (5,8 schoten) |
| 5 · Brandend dorp | Brandpotten | 9–16 | 5 | **63%** | 3 | 26% | 16,2 | 59% (5 schoten) |
| 6 · De Kust | Zeeboog | 8–12 | 10 | **61%** | 4,3 | 22% | 16,9 | 28% (9,6 schoten) |
| 6 · De Kust | Scheepskruisboog | 14–20 | 6 | **62%** | 2,3 | 21% | 16,3 | 63% (5,7 schoten) |
| 6 · De Kust | Harpoenwerper | 12–20 | 4 | **62%** | 2,7 | 23% | 16,3 | 62% (4 schoten) |
| 7 · Het Hoogland | Bergboog | 9–13 | 10 | **58%** | 4,2 | 23% | 16,6 | 32% (9,6 schoten) |
| 7 · Het Hoogland | Gemskruisboog | 15–22 | 6 | **66%** | 2,3 | 20% | 16 | 58% (5,6 schoten) |
| 7 · Het Hoogland | Werpstenen | 11–20 | 5 | **63%** | 2,9 | 23% | 15,6 | 54% (5 schoten) |
| 8 · Over de Rijn | Taxusboog | 10–15 | 10 | **62%** | 4,2 | 24% | 15,8 | 30% (9,6 schoten) |
| 8 · Over de Rijn | Runenkruisboog | 17–25 | 6 | **63%** | 2,2 | 22% | 15,6 | 63% (5,7 schoten) |
| 8 · Over de Rijn | Woudspiesen | 12–22 | 5 | **60%** | 2,9 | 23% | 15,5 | 54% (5 schoten) |
| 9 · Colonia | Syrische boog | 11–17 | 10 | **61%** | 4,1 | 24% | 15,8 | 30% (9,5 schoten) |
| 9 · Colonia | Gastraphetes | 19–28 | 6 | **64%** | 2,3 | 22% | 15,1 | 60% (5,6 schoten) |
| 9 · Colonia | Loden kogels | 11–19 | 8 | **62%** | 3,4 | 23% | 15,3 | 38% (7,8 schoten) |
| 10 · Vetera | Parthische boog | 12–19 | 10 | **61%** | 4,1 | 23% | 16,2 | 31% (9,5 schoten) |
| 10 · Vetera | Handscorpio | 22–31 | 6 | **66%** | 2,2 | 22% | 15,3 | 67% (5,6 schoten) |
| 10 · Vetera | Gouden slinger | 12–22 | 8 | **60%** | 3,5 | 23% | 16 | 38% (7,8 schoten) |

## 8. Epische sets en legendarische stukken (echte motor)

Winstkans van wie het draagt tegen een gelijke strijder met winkelspul uit hetzelfde gebied (50% = even goed). Regels: vier stukken van een set 53% tot 74%, de hele set 62% tot 86%, een los episch stuk 47% tot 66%, een legendarisch stuk 52% tot 72%.

| Gebied | Set | Vier stukken | Alle acht |
|---|---|---|---|
| 1 · Woud | De Roedel | 62% | **84%** |
| 2 · Noviomagus | Lieveling van de Arena | 67% | **80%** |
| 3 · Castellum | Het Verloren Legioen | 72% | **86%** |
| 4 · De Venen | Wat het Veen Bewaart | 74% | **84%** |
| 5 · Brandend dorp | As en Aambeeld | 66% | **82%** |
| 6 · De Kust | De Zeewolven | 68% | **82%** |
| 7 · Het Hoogland | Kinderen van de Berg | 74% | **85%** |
| 8 · Over de Rijn | De Runenzang | 70% | **85%** |
| 9 · Colonia | De Stille Lijfwacht | 64% | **86%** |
| 10 · Vetera | De Zegetocht | 67% | **83%** |

| Gebied | Stuk | Rang | Winst |
|---|---|---|---|
| 1 · Woud | Uilenroep | episch | **56%** |
| 1 · Woud | Donderkei | episch | **64%** |
| 1 · Woud | Sluipschoenen | episch | **57%** |
| 1 · Woud | Fenrirs Keten | legendarisch | **64%** |
| 2 · Noviomagus | Mes van de Marktmeester | episch | **59%** |
| 2 · Noviomagus | De Volle Tribune | episch | **53%** |
| 2 · Noviomagus | Zandlopers | episch | **57%** |
| 2 · Noviomagus | De Duim van de Keizer | legendarisch | **61%** |
| 3 · Castellum | Speer van de Nachtwacht | episch | **58%** |
| 3 · Castellum | Torenboog | episch | **56%** |
| 3 · Castellum | Stormbijl | episch | **63%** |
| 3 · Castellum | De Adelaar van Varus | legendarisch | **65%** |
| 4 · De Venen | Heksenkies | episch | **62%** |
| 4 · De Venen | Fluisterriet | episch | **56%** |
| 4 · De Venen | Kikkerleren Laarzen | episch | **54%** |
| 4 · De Venen | Het Hart van het Veen | legendarisch | **64%** |
| 5 · Brandend dorp | Ovenstaaf | episch | **60%** |
| 5 · Brandend dorp | Fakkelregen | episch | **60%** |
| 5 · Brandend dorp | Schort van de Bakker | episch | **50%** |
| 5 · Brandend dorp | Hartwigs Belofte | legendarisch | **65%** |
| 6 · De Kust | Meeuwenschrik | episch | **53%** |
| 6 · De Kust | De Scheepsbel | episch | **56%** |
| 6 · De Kust | Laarzen van de Strandjutter | episch | **53%** |
| 6 · De Kust | Schild van Nehalennia | legendarisch | **64%** |
| 7 · Het Hoogland | Gemsoog | episch | **52%** |
| 7 · Het Hoogland | Mijnlicht | episch | **57%** |
| 7 · Het Hoogland | Bergkruipers | episch | **55%** |
| 7 · Het Hoogland | Het Oog van Donar | legendarisch | **70%** |
| 8 · Over de Rijn | Wolvenmaan | episch | **62%** |
| 8 · Over de Rijn | Boog van de Oude Taxus | episch | **50%** |
| 8 · Over de Rijn | Broek van de Boswachter | episch | **56%** |
| 8 · Over de Rijn | Wodans Oog | legendarisch | **67%** |
| 9 · Colonia | Drieëntwintigste Steek | episch | **52%** |
| 9 · Colonia | Ruiterstorm | episch | **52%** |
| 9 · Colonia | Toga van een Dode Senator | episch | **52%** |
| 9 · Colonia | Caesars Laatste Woord | legendarisch | **67%** |
| 10 · Vetera | Bijl uit de Bundel | episch | **62%** |
| 10 · Vetera | Scorpioensteek | episch | **50%** |
| 10 · Vetera | Laarzen van de Ereronde | episch | **52%** |
| 10 · Vetera | De Fluisteraar | legendarisch | **67%** |

## 9. Verbeteren bij de smid (echte motor)

Twee gelijke strijders; de een heeft winkelspul van het gebied op +5. Winst = hoe vaak die wint. Regels: alleen het wapen verbeterd 50% tot 64%, alles verbeterd 66% tot 90%, alles verbeterd tegen een hele epische set 28% tot 62%, tegen het winkelspul van het volgende gebied 45% tot 82%. Prijs: wat acht stukken kopen en helemaal verbeteren kost.

| Gebied | Wapen +5 | Alles +5 | tegen epische set | tegen volgend gebied | Kopen | Helemaal verbeteren |
|---|---|---|---|---|---|---|
| 1 · Woud | 62% | 69% | 30% | – | 380 | 1825 |
| 2 · Noviomagus | 59% | 71% | 45% | – | 900 | 4055 |
| 3 · Castellum | 61% | 77% | 40% | 64% | 1540 | 6930 |
| 4 · De Venen | 59% | 79% | 37% | 65% | 2240 | 10090 |
| 5 · Brandend dorp | 58% | 74% | 39% | 64% | 3245 | 14625 |
| 6 · De Kust | 60% | 78% | 42% | 63% | 4670 | 21035 |
| 7 · Het Hoogland | 59% | 74% | 34% | 67% | 6785 | 30555 |
| 8 · Over de Rijn | 58% | 83% | 42% | 72% | 9735 | 43830 |
| 9 · Colonia | 59% | 85% | 50% | 75% | 14160 | 63720 |
| 10 · Vetera | 61% | 86% | 50% | – | 20650 | 92925 |

## 10. Moves (echte motor)

Winstkans van wie de move meeneemt tegen precies dezelfde strijder zonder (50% = de move doet niets). Regels: één move gemiddeld 55% tot 72%, tussen de sterkste en de zwakste hoogstens 14%, twee samen 60% tot 82%.

| Move | Set | Vraagt | Gebied 1 (Woud) | Gebied 5 (Brandend dorp) | Gebied 10 (Vetera) | Gemiddeld |
|---|---|---|---|---|---|---|
| Speerdans | Wapenkunsten | met een speer | 65% | 71% | 69% | **69%** |
| Bloedhaal | Wapenkunsten | met een zwaard of dolk | 64% | 66% | 67% | **65%** |
| Aardbeving | Wapenkunsten | met een knots of hamer | 62% | 66% | 66% | **65%** |
| Bijlworp | Wapenkunsten | met een bijl | 61% | 65% | 68% | **65%** |
| Schildstoot | Krijgslisten | met schild | 64% | 66% | 70% | **67%** |
| Stormram | Krijgslisten | met twee zware stukken pantser | 63% | 70% | 64% | **66%** |
| Schaduwsprong | Krijgslisten | zonder schild | 63% | 67% | 65% | **65%** |
| Regen uit de lucht | Krijgslisten | met een afstandswapen | 67% | 66% | 66% | **66%** |
| Berserkergang | Krijgslisten | zonder zwaar pantser | 64% | 64% | 63% | **64%** |
| Vuurbal | Spreuken | met een sieraad om | 63% | 65% | 66% | **64%** |
| Bliksemschicht | Spreuken | met een sieraad om | 60% | 65% | 64% | **63%** |
| Zielendief | Spreuken | met een sieraad om | 60% | 61% | 60% | **60%** |
| Wintergreep | Spreuken | met een mantel om | 64% | 68% | 68% | **67%** |
| Ravenzwerm | Spreuken | met een mantel om | 61% | 66% | 68% | **65%** |
| Levenslied | Spreuken | met een mantel om | 59% | 68% | 71% | **66%** |
| Wortelstrik | Spreuken | zonder zwaar pantser | 61% | 67% | 67% | **65%** |
| Wolvenbeet | Spreuken | met een mantel om | 62% | 65% | 63% | **63%** |
| Berenklauw | Spreuken | zonder schild | 60% | 65% | 64% | **63%** |
| Uilenblik | Spreuken | zonder helm | 60% | 63% | 59% | **61%** |
| Hertensprong | Spreuken | zonder zwaar pantser | 59% | 63% | 62% | **61%** |
| Zwijnenstorm | Spreuken | met twee zware stukken pantser | 62% | 67% | 66% | **65%** |
| Doornhaag | Spreuken | met schild | 58% | 68% | 67% | **64%** |
| Spinnenweb | Spreuken | met een mantel om | 63% | 62% | 67% | **64%** |
| Bijenzwerm | Spreuken | met een sieraad om | 64% | 67% | 68% | **66%** |
| Eikenhuid | Spreuken | zonder zwaar pantser | 64% | 71% | 68% | **68%** |
| Vossenlist | Spreuken | zonder schild | 62% | 65% | 67% | **65%** |
| Vlammentong | Spreuken | met een sieraad om | 61% | 64% | 65% | **63%** |
| Vuurregen | Spreuken | met een mantel om | 64% | 64% | 64% | **64%** |
| Gloeiend blad | Spreuken | met een zwaard of dolk | 62% | 66% | 66% | **65%** |
| Asregen | Spreuken | met een mantel om | 64% | 65% | 65% | **65%** |
| Vuurwals | Spreuken | met twee zware stukken pantser | 65% | 68% | 65% | **66%** |
| Aanwakkeren | Spreuken | met een sieraad om | 61% | 64% | 65% | **63%** |
| Drakenhart | Spreuken | zonder zwaar pantser | 60% | 63% | 65% | **63%** |
| Vallende ster | Spreuken | zonder helm | 58% | 62% | 58% | **60%** |
| Offervuur | Spreuken | met een sieraad om | 60% | 64% | 63% | **62%** |
| Magneetsteen | Spreuken | met twee zware stukken pantser | 65% | 62% | 64% | **64%** |
| Roestvloek | Spreuken | met een sieraad om | 63% | 63% | 65% | **64%** |
| Zwaardendans | Spreuken | met een zwaard of dolk | 62% | 64% | 67% | **64%** |
| IJzeren muur | Spreuken | met schild | 59% | 70% | 68% | **66%** |
| Speerregen | Spreuken | met een speer | 60% | 64% | 65% | **63%** |
| Bronzen klok | Spreuken | met een helm op | 63% | 65% | 68% | **65%** |
| Smidshamer | Spreuken | met een knots of hamer | 64% | 62% | 67% | **64%** |
| Kettingen | Spreuken | zonder schild | 62% | 67% | 71% | **66%** |
| IJzersplinters | Spreuken | met een bijl | 62% | 65% | 63% | **63%** |
| Geest van het legioen | Spreuken | met twee zware stukken pantser | 60% | 61% | 65% | **62%** |
| Dwaallicht | Spreuken | zonder helm | 60% | 63% | 60% | **61%** |
| Paddenkus | Spreuken | met een sieraad om | 65% | 63% | 65% | **64%** |
| Moerasdamp | Spreuken | met een mantel om | 61% | 67% | 62% | **63%** |
| Drijfzand | Spreuken | zonder zwaar pantser | 62% | 65% | 63% | **64%** |
| Bloedzuigers | Spreuken | met een mantel om | 61% | 65% | 63% | **63%** |
| Vuist van Moerwortel | Spreuken | met twee zware stukken pantser | 66% | 67% | 66% | **66%** |
| Rotte wond | Spreuken | met een zwaard of dolk | 63% | 66% | 69% | **66%** |
| Heksensoep | Spreuken | met een sieraad om | 61% | 70% | 70% | **67%** |
| Schimmenhand | Spreuken | met een mantel om | 62% | 67% | 62% | **64%** |
| Klaagzang | Spreuken | zonder helm | 56% | 63% | 61% | **60%** |
| Bloedpact | Spreuken | zonder zwaar pantser | 55% | 59% | 57% | **57%** |
| Hond van de put | Spreuken | met een sieraad om | 62% | 67% | 64% | **64%** |
| Dodendans | Spreuken | zonder schild | 60% | 61% | 59% | **60%** |
| Bloedbron | Spreuken | met een sieraad om | 61% | 67% | 66% | **64%** |
| Wraakgeest | Spreuken | met een zwaard of dolk | 61% | 63% | 65% | **63%** |
| Grafkou | Spreuken | met een mantel om | 63% | 67% | 64% | **64%** |
| Voorouders | Spreuken | met een helm op | 60% | 66% | 65% | **64%** |
| Springvloed | Spreuken | met een mantel om | 63% | 65% | 68% | **65%** |
| Harpoen | Spreuken | met een speer | 62% | 65% | 65% | **64%** |
| Wervelwind | Spreuken | zonder schild | 68% | 64% | 64% | **65%** |
| Zout in de wonden | Spreuken | met een sieraad om | 62% | 66% | 63% | **63%** |
| Zeemansgeluk | Spreuken | zonder zwaar pantser | 63% | 68% | 67% | **66%** |
| Donderklap | Spreuken | met een knots of hamer | 59% | 65% | 60% | **61%** |
| Muil van de Wadworm | Spreuken | met twee zware stukken pantser | 62% | 70% | 67% | **66%** |
| Kettingbliksem | Spreuken | met een helm op | 61% | 61% | 68% | **63%** |
| Oog van de storm | Spreuken | met een mantel om | 58% | 65% | 67% | **63%** |
| IJspegel | Spreuken | met een sieraad om | 60% | 61% | 66% | **62%** |
| Sneeuwstorm | Spreuken | met een mantel om | 61% | 61% | 64% | **62%** |
| Rotsblok | Spreuken | met een knots of hamer | 60% | 62% | 65% | **63%** |
| Splijtend ijs | Spreuken | met een bijl | 58% | 62% | 64% | **61%** |
| Bergbron | Spreuken | met een sieraad om | 61% | 67% | 71% | **66%** |
| Lawine | Spreuken | met twee zware stukken pantser | 61% | 64% | 65% | **63%** |
| Trollenhuid | Spreuken | met schild | 60% | 62% | 68% | **63%** |
| IJskooi | Spreuken | zonder helm | 59% | 63% | 65% | **62%** |
| Noordenwind | Spreuken | zonder zwaar pantser | 63% | 68% | 65% | **65%** |
| Rune van kracht | Spreuken | met een speer | 60% | 68% | 62% | **63%** |
| Rune van het lot | Spreuken | met een sieraad om | 63% | 63% | 65% | **64%** |
| Speer van Wodan | Spreuken | met een speer | 58% | 65% | 62% | **62%** |
| Galgenstrop | Spreuken | zonder zwaar pantser | 62% | 69% | 64% | **65%** |
| Dichtersmede | Spreuken | met een helm op | 61% | 71% | 64% | **65%** |
| Sleipnir | Spreuken | met twee zware stukken pantser | 65% | 72% | 69% | **68%** |
| Adem van Nidhögg | Spreuken | met een sieraad om | 60% | 66% | 67% | **64%** |
| Berserkerrune | Spreuken | zonder schild | 65% | 65% | 64% | **65%** |
| Runenband | Spreuken | met een mantel om | 62% | 65% | 61% | **63%** |
| Zonnestraal | Spreuken | zonder helm | 57% | 64% | 63% | **61%** |
| Vuist van Jupiter | Spreuken | met een helm op | 63% | 64% | 68% | **65%** |
| Zegen van Mars | Spreuken | met een zwaard of dolk | 61% | 63% | 65% | **63%** |
| Adelaar van het legioen | Spreuken | met een helm op | 63% | 63% | 67% | **64%** |
| Keizerlijk zegel | Spreuken | met een sieraad om | 62% | 62% | 69% | **64%** |
| Kus van Venus | Spreuken | zonder zwaar pantser | 61% | 64% | 65% | **64%** |
| Sterrenregen | Spreuken | met een mantel om | 65% | 69% | 65% | **66%** |
| Schild van Minerva | Spreuken | met schild | 61% | 65% | 67% | **64%** |
| Morgenrood | Spreuken | met een sieraad om | 59% | 72% | 66% | **66%** |
| Smidse van Vulcanus | Spreuken | met een bijl | 60% | 66% | 66% | **64%** |
| Nachtmes | Spreuken | zonder schild | 61% | 64% | 69% | **65%** |
| Schaduwbeeld | Spreuken | zonder zwaar pantser | 67% | 68% | 66% | **67%** |
| Noodlot | Spreuken | met een sieraad om | 61% | 65% | 64% | **63%** |
| Tempelvloek | Spreuken | met een mantel om | 62% | 64% | 65% | **63%** |
| Zwart gat | Spreuken | zonder helm | 56% | 63% | 60% | **60%** |
| Schaduwslang | Spreuken | met een sieraad om | 62% | 62% | 62% | **62%** |
| Ommekeer | Spreuken | met een helm op | 64% | 67% | 67% | **66%** |
| Hamer van Magusanus | Spreuken | met een knots of hamer | 58% | 66% | 65% | **63%** |
| Zand van de tijd | Spreuken | met een mantel om | 61% | 74% | 72% | **69%** |
| Laatste woord | Spreuken | met een zwaard of dolk | 63% | 66% | 65% | **65%** |
| Handpalmstoot | De open hand | zonder zwaar pantser | 60% | 66% | 68% | **64%** |
| Wervelschop | De open hand | zonder zwaar pantser | 60% | 67% | 72% | **67%** |
| Drukpunt | De open hand | zonder zwaar pantser | 61% | 68% | 70% | **66%** |
| Vuistenregen | De open hand | zonder zwaar pantser | 61% | 67% | 69% | **66%** |
| IJzeren adem | De open hand | zonder zwaar pantser | 63% | 71% | 61% | **65%** |

| Twee samen | Moves | Gebied 1 (Woud) | Gebied 5 (Brandend dorp) | Gebied 10 (Vetera) | Gemiddeld |
|---|---|---|---|---|---|
| Lijfwacht (speer, schild) | Speerdans, Levenslied | 64% | 72% | 71% | **69%** |
| Legionair (zwaard, zwaar pantser) | Bloedhaal, Schildstoot | 67% | 66% | 68% | **67%** |
| Berserker (bijl, geen schild) | Bijlworp, Berserkergang | 62% | 70% | 68% | **67%** |
| Reus (knots, zwaar pantser) | Aardbeving, Stormram | 65% | 65% | 68% | **66%** |
| Ziener (sieraad) | Vuurbal, Bliksemschicht | 63% | 69% | 66% | **66%** |
| Druïde (mantel, licht) | Wortelstrik, Ravenzwerm | 64% | 66% | 66% | **65%** |
| Jager (boog) | Regen uit de lucht, Wortelstrik | 69% | 74% | 76% | **73%** |
| Vuurtovenaar (sieraad) | Offervuur, Aanwakkeren | 63% | 67% | 67% | **66%** |
| IJsheks (bijl, mantel) | IJspegel, Splijtend ijs | 61% | 66% | 63% | **63%** |
| Gifmenger (sieraad, mantel) | Paddenkus, Moerasdamp | 59% | 65% | 63% | **62%** |
| Bergreus (zwaar pantser) | Lawine, Muil van de Wadworm | 62% | 65% | 64% | **63%** |
| Schaduw (zwaard, geen schild) | Nachtmes, Tempelvloek | 65% | 69% | 68% | **67%** |
| Runenspeer (speer, licht) | Rune van kracht, Speer van Wodan | 66% | 62% | 63% | **63%** |
| Stille broeder (licht) | Handpalmstoot, Vuistenregen | 59% | 67% | 70% | **65%** |

## 11. De sterkste combinaties (echte motor)

De computer zoekt per uitrusting de twee moves waarmee een speler halverwege een gebied het vaakst van de baas wint, uit alles wat hij dan al kan leren (spullen op +3). Regels: met winkelspul hooguit 85%, met de hele epische set hooguit 97%.

| Gebied | Uitrusting | Zonder moves | Beste paar | Wint | Daarna |
|---|---|---|---|---|---|
| 5 · dorp | Zwaard en schild | 36% | IJzeren muur, Handpalmstoot | **48%** | Bloedbron, Handpalmstoot (46%) |
| 5 · dorp | Speer en schild | 78% | Speerdans, Levenslied | **86%** | Handpalmstoot, Levenslied (84%) |
| 5 · dorp | Knots en schild | 48% | Eikenhuid, Aardbeving | **63%** | Eikenhuid, Heksensoep (62%) |
| 5 · dorp | Bijl, geen schild of helm, wel een boog | 46% | Vossenlist, Klaagzang | **62%** | Vossenlist, Dwaallicht (60%) |
| 5 · dorp | Hele epische set | 78% | Smidshamer, Aanwakkeren | **86%** | Spinnenweb, Aanwakkeren (86%) |
| 10 · vetera | Zwaard en schild | 49% | Bronzen klok, Noordenwind | **68%** | Bronzen klok, Springvloed (66%) |
| 10 · vetera | Speer en schild | 45% | Speerdans, Asregen | **69%** | Speerdans, Vlammentong (67%) |
| 10 · vetera | Knots en schild | 52% | Bronzen klok, Aardbeving | **72%** | Zout in de wonden, Aardbeving (71%) |
| 10 · vetera | Bijl, geen schild of helm, wel een boog | 40% | Wervelwind, Klaagzang | **74%** | Klaagzang, Zout in de wonden (74%) |
| 10 · vetera | Hele epische set | 65% | Springvloed, Vlammentong | **81%** | Bronzen klok, Zout in de wonden (81%) |

## 12. Spreukkunst en toverkleding (echte motor)

Twee strijders van hetzelfde level, met dezelfde twee spreuken. De een zet zijn punten in spreukkunst, de ander in kracht en pantserdracht. Hoe vaak wint de tovenaar? Regels: met spreuken ongeveer gelijk (37 tot 65%), zonder spreuken duidelijk minder.

| De tovenaar | Gebied 3 | Gebied 5 | Gebied 7 | Gebied 10 | Gemiddeld |
|---|---|---|---|---|---|
| Alleen punten | 40% | 45% | 47% | 55% | **47%** |
| Punten en toverkleding | 51% | 55% | 57% | 63% | **57%** |
| Hetzelfde, maar zonder spreuken | 29% | 21% | 20% | 22% | **23%** |

OK: de balans klopt binnen de grenzen.
