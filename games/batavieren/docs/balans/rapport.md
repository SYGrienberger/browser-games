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
| Steenspeer | 0 | 63% | 61% | 43% | 27% | **48%** |
| Blote handen | 0 | 14% | 11% | 6% | 1% | **8%** |
| Knuppel | 15 | 51% | 45% | 38% | 23% | **39%** |
| Vuurstenen mes | 40 | 60% | 62% | 42% | 19% | **46%** |
| Everspies | 55 | 67% | 64% | 47% | 31% | **52%** |
| Steenknots | 70 | 55% | 53% | 43% | 26% | **44%** |
| Koperen pugio | 80 | 64% | 65% | 47% | 24% | **50%** |
| Keihamer | 95 | 56% | 55% | 48% | 32% | **48%** |
| Koperen hasta | 110 | 69% | 62% | 47% | 34% | **53%** |
| Stenen bijl | 120 | 69% | 65% | 43% | 30% | **51%** |
| Bronzen gladius | 130 | 71% | 65% | 50% | 28% | **53%** |
| Koperen dolabra | 160 | 69% | 61% | 56% | 32% | **54%** |
| Bronzen pilum | 190 | 70% | 65% | 55% | 43% | **58%** |
| Bronzen vleugelknots | 210 | 71% | 64% | 58% | 48% | **60%** |
| Bronzen spatha | 230 | 78% | 74% | 57% | 39% | **62%** |
| Zwaar pilum | 245 | 76% | 82% | 60% | 50% | **67%** |
| Soldatendolk | 245 | 73% | 64% | 55% | 32% | **55%** |
| Spijkerknots | 245 | 74% | 67% | 59% | 50% | **62%** |
| Werpbijl | 245 | 71% | 67% | 63% | 35% | **59%** |
| Legioenshasta | 260 | 76% | 77% | 62% | 46% | **65%** |
| Legioensgladius | 260 | 74% | 68% | 56% | 37% | **59%** |
| IJzeren knots | 260 | 73% | 66% | 61% | 50% | **62%** |
| Pioniersbijl | 260 | 71% | 69% | 54% | 36% | **57%** |
| Hulpspeer | 300 | 78% | 78% | 65% | 49% | **68%** |
| Cavaleriespatha | 300 | 78% | 72% | 59% | 44% | **63%** |
| Belegeringshamer | 300 | 75% | 70% | 67% | 55% | **67%** |
| Legioensdolabra | 300 | 75% | 74% | 61% | 45% | **64%** |
| Aalspeer | 360 | 75% | 85% | 62% | 58% | **70%** |
| Rietmes | 360 | 79% | 72% | 62% | 46% | **65%** |
| Moerasvleugel | 360 | 76% | 70% | 67% | 53% | **66%** |
| Moerasbijltje | 360 | 74% | 73% | 68% | 47% | **65%** |
| Veenpiek | 380 | 78% | 85% | 61% | 57% | **70%** |
| Veenzwaard | 380 | 79% | 76% | 60% | 46% | **65%** |
| Veenknots | 380 | 76% | 69% | 67% | 52% | **66%** |
| Veenbijl | 380 | 74% | 72% | 66% | 48% | **65%** |
| Moerasspriet | 435 | 81% | 85% | 69% | 59% | **73%** |
| Moerasslagzwaard | 435 | 81% | 76% | 61% | 47% | **66%** |
| Wortelhamer | 435 | 78% | 72% | 71% | 57% | **69%** |
| Turfbijl | 435 | 78% | 75% | 71% | 52% | **69%** |
| Gloeiende priem | 525 | 80% | 85% | 66% | 64% | **74%** |
| Smidsdolk | 525 | 82% | 76% | 65% | 52% | **69%** |
| Brandknots | 525 | 80% | 74% | 71% | 58% | **71%** |
| Smidsbijltje | 525 | 79% | 76% | 71% | 51% | **69%** |
| Hartwigs speer | 550 | 81% | 86% | 67% | 63% | **74%** |
| Hartwigs zwaard | 550 | 82% | 78% | 67% | 54% | **70%** |
| Hartwigs hamer | 550 | 82% | 76% | 76% | 62% | **74%** |
| Hartwigs bijl | 550 | 79% | 75% | 70% | 53% | **69%** |
| Rookspies | 635 | 83% | 85% | 75% | 58% | **75%** |
| Brandzwaard | 635 | 83% | 80% | 65% | 56% | **71%** |
| Aambeeldhamer | 635 | 82% | 77% | 77% | 65% | **75%** |
| Brandbijl | 635 | 86% | 78% | 78% | 56% | **74%** |
| Zeespies | 750 | 83% | 85% | 76% | 62% | **76%** |
| Kromdolk | 750 | 84% | 80% | 71% | 58% | **73%** |
| Kielhamer | 750 | 84% | 77% | 78% | 65% | **76%** |
| Strandbijltje | 750 | 86% | 80% | 77% | 58% | **75%** |
| Harpoen | 790 | 85% | 88% | 68% | 68% | **77%** |
| Kustzwaard | 790 | 86% | 84% | 70% | 53% | **73%** |
| Ankerknots | 790 | 86% | 78% | 81% | 63% | **77%** |
| Enterbijl | 790 | 86% | 79% | 78% | 56% | **75%** |
| Walvisspeer | 910 | 85% | 90% | 75% | 73% | **81%** |
| Zeeroverszwaard | 910 | 86% | 86% | 71% | 60% | **75%** |
| Scheepshamer | 910 | 88% | 80% | 83% | 68% | **79%** |
| Scheepsbijl | 910 | 86% | 83% | 81% | 62% | **78%** |
| Gemsspies | 1095 | 86% | 90% | 77% | 75% | **82%** |
| Jachtmes | 1095 | 84% | 84% | 73% | 65% | **76%** |
| Mijnwerkershamer | 1095 | 90% | 82% | 86% | 68% | **81%** |
| IJsbijl | 1095 | 86% | 84% | 80% | 64% | **78%** |
| Bergspeer | 1150 | 87% | 90% | 80% | 75% | **83%** |
| Bergzwaard | 1150 | 88% | 89% | 76% | 65% | **79%** |
| Rotsknots | 1150 | 90% | 82% | 86% | 70% | **82%** |
| Bergbijl | 1150 | 87% | 86% | 84% | 67% | **81%** |
| Berenspriet | 1325 | 88% | 90% | 81% | 75% | **83%** |
| Norisch langzwaard | 1325 | 89% | 90% | 76% | 62% | **79%** |
| Berghamer | 1325 | 92% | 85% | 87% | 71% | **84%** |
| Dubbelbijl | 1325 | 87% | 87% | 85% | 68% | **82%** |
| Woudspeer | 1570 | 88% | 91% | 85% | 77% | **85%** |
| Woudseax | 1570 | 87% | 91% | 82% | 67% | **81%** |
| Eikenknots | 1570 | 91% | 84% | 88% | 68% | **83%** |
| Woudbijltje | 1570 | 88% | 89% | 88% | 68% | **83%** |
| Runenframea | 1650 | 89% | 90% | 83% | 77% | **85%** |
| Runenzwaard | 1650 | 90% | 90% | 78% | 66% | **81%** |
| Runenknots | 1650 | 91% | 84% | 89% | 72% | **84%** |
| Runenbijl | 1650 | 88% | 88% | 86% | 65% | **82%** |
| Speer van Wodan | 1895 | 93% | 91% | 87% | 80% | **88%** |
| Zwaard van Arminius | 1895 | 91% | 91% | 84% | 68% | **83%** |
| Donderhamer | 1895 | 93% | 85% | 88% | 76% | **85%** |
| Bijl van Donar | 1895 | 90% | 89% | 87% | 70% | **84%** |
| Contus | 2280 | 92% | 90% | 88% | 78% | **87%** |
| Zilveren pugio | 2280 | 91% | 90% | 88% | 71% | **85%** |
| Zilveren vleugelknots | 2280 | 91% | 86% | 92% | 76% | **86%** |
| Zilveren werpbijl | 2280 | 90% | 89% | 88% | 73% | **85%** |
| Zilveren hasta | 2400 | 93% | 91% | 88% | 80% | **88%** |
| Zilveren gladius | 2400 | 93% | 93% | 86% | 72% | **86%** |
| Zilveren knots | 2400 | 93% | 88% | 89% | 77% | **87%** |
| Zilveren dolabra | 2400 | 89% | 89% | 86% | 74% | **84%** |
| Ruiterlans | 2760 | 95% | 92% | 89% | 84% | **90%** |
| Praetoriaanse spatha | 2760 | 92% | 94% | 87% | 73% | **86%** |
| Gladiatorenhamer | 2760 | 95% | 90% | 93% | 80% | **89%** |
| Beulsbijl | 2760 | 91% | 90% | 87% | 76% | **86%** |
| Pilum van Mars | 3325 | 94% | 92% | 90% | 85% | **90%** |
| Dolk van Brutus | 3325 | 93% | 94% | 92% | 77% | **89%** |
| Hamer van Vulcanus | 3325 | 95% | 91% | 93% | 79% | **89%** |
| Keizersbijl | 3325 | 91% | 90% | 88% | 78% | **87%** |
| Gouden hasta | 3500 | 95% | 92% | 90% | 84% | **90%** |
| Gouden gladius | 3500 | 93% | 94% | 88% | 74% | **87%** |
| Gouden knots | 3500 | 94% | 92% | 93% | 81% | **90%** |
| Bijl van de lictor | 3500 | 91% | 90% | 88% | 77% | **86%** |
| Legaatslancea | 4025 | 94% | 91% | 92% | 84% | **90%** |
| Generaalsspatha | 4025 | 92% | 96% | 92% | 74% | **88%** |
| Keizersmoker | 4025 | 95% | 92% | 92% | 81% | **90%** |
| Labrys | 4025 | 93% | 92% | 91% | 81% | **89%** |

### Pantser

| Item | Prijs | seax + leer | knots + wambuis | hasta + maliën | spatha + lorica | Gemiddeld |
|---|---|---|---|---|---|---|
| Geen pantser | 0 | 48% | 60% | 30% | 18% | **39%** |
| Leren borststuk | 60 | 61% | 61% | 43% | 28% | **48%** |
| Gewatteerd wambuis | 70 | 58% | 62% | 38% | 26% | **46%** |
| Bronzen maliën | 160 | 69% | 57% | 38% | 27% | **48%** |
| Schubbenpantser | 210 | 62% | 52% | 40% | 24% | **44%** |
| Bronzen lorica | 260 | 64% | 57% | 51% | 28% | **50%** |
| Thoracomachus | 295 | 68% | 70% | 50% | 34% | **55%** |
| Hulpmaliën | 310 | 74% | 66% | 51% | 33% | **56%** |
| IJzeren lorica | 360 | 71% | 66% | 47% | 35% | **55%** |
| Vilten jak | 435 | 71% | 73% | 52% | 36% | **58%** |
| Veenmaliën | 455 | 77% | 69% | 51% | 37% | **58%** |
| Moeraslorica | 525 | 81% | 71% | 61% | 43% | **64%** |
| Smidsschort | 625 | 71% | 75% | 58% | 39% | **61%** |
| Hartwigs maliën | 660 | 79% | 74% | 57% | 42% | **63%** |
| Smidsplaten | 760 | 83% | 74% | 67% | 43% | **67%** |
| Robbenwambuis | 900 | 71% | 76% | 65% | 40% | **63%** |
| Schubben van de kust | 950 | 82% | 73% | 63% | 45% | **65%** |
| Zeelorica | 1090 | 85% | 76% | 70% | 46% | **69%** |
| Bontwambuis | 1310 | 75% | 77% | 66% | 42% | **65%** |
| Bergmaliën | 1380 | 83% | 73% | 66% | 45% | **67%** |
| Bergplaten | 1585 | 87% | 80% | 70% | 49% | **71%** |
| Woudwambuis | 1880 | 76% | 82% | 71% | 43% | **68%** |
| Runenmaliën | 1980 | 84% | 77% | 66% | 47% | **68%** |
| Arminius' kuras | 2275 | 88% | 80% | 71% | 50% | **72%** |
| Linothorax | 2735 | 76% | 83% | 73% | 45% | **69%** |
| Zilveren schubben | 2880 | 87% | 78% | 70% | 49% | **71%** |
| Praetoriaans kuras | 3310 | 91% | 82% | 75% | 54% | **75%** |
| Gouden subarmalis | 3990 | 78% | 84% | 76% | 46% | **71%** |
| Gouden schubben | 4200 | 90% | 81% | 74% | 49% | **73%** |
| Musculata | 4830 | 91% | 84% | 80% | 54% | **77%** |

### Helm

| Item | Prijs | seax + leer | knots + wambuis | hasta + maliën | spatha + lorica | Gemiddeld |
|---|---|---|---|---|---|---|
| Geen helm | 0 | 45% | 54% | 32% | 18% | **37%** |
| Leren kap | 35 | 61% | 61% | 43% | 28% | **48%** |
| Koperen helm | 90 | 60% | 60% | 45% | 27% | **48%** |
| Wolfskop | 120 | 62% | 59% | 43% | 27% | **48%** |
| Bronzen galea | 150 | 63% | 60% | 48% | 30% | **50%** |
| Gevoerde kap | 175 | 64% | 64% | 47% | 30% | **51%** |
| Hulpshelm | 180 | 64% | 62% | 46% | 31% | **51%** |
| Legioensgalea | 210 | 66% | 64% | 49% | 33% | **53%** |
| Mosmuts | 255 | 66% | 64% | 48% | 32% | **52%** |
| Veenhelm | 265 | 66% | 63% | 50% | 33% | **53%** |
| Moerasgalea | 305 | 67% | 65% | 51% | 35% | **54%** |
| Smidskap | 365 | 67% | 67% | 50% | 35% | **55%** |
| Hartwigs helm | 385 | 67% | 68% | 50% | 35% | **55%** |
| Ketelhelm | 445 | 69% | 67% | 50% | 36% | **55%** |
| Zeildoekkap | 525 | 69% | 70% | 51% | 37% | **56%** |
| Zeehelm | 555 | 69% | 69% | 51% | 36% | **56%** |
| Hoornhelm | 635 | 72% | 70% | 48% | 37% | **56%** |
| Bontmuts | 765 | 71% | 70% | 49% | 37% | **57%** |
| Berghelm | 805 | 71% | 70% | 49% | 36% | **56%** |
| Berenkop | 925 | 73% | 73% | 52% | 37% | **58%** |
| Berenvelkap | 1095 | 71% | 74% | 51% | 38% | **58%** |
| Runenhelm | 1155 | 72% | 74% | 51% | 38% | **58%** |
| Kalkriese-masker | 1330 | 74% | 75% | 52% | 38% | **60%** |
| Linnen kap | 1595 | 73% | 76% | 52% | 38% | **60%** |
| Zilveren ruiterhelm | 1680 | 74% | 76% | 52% | 38% | **60%** |
| Praetoriaanse helm | 1930 | 74% | 76% | 52% | 42% | **61%** |
| Keizerlijke vilthelm | 2330 | 76% | 76% | 51% | 43% | **61%** |
| Gouden galea | 2450 | 75% | 77% | 51% | 43% | **61%** |
| Generaalshelm | 2820 | 73% | 77% | 52% | 44% | **61%** |

### Armen

| Item | Prijs | seax + leer | knots + wambuis | hasta + maliën | spatha + lorica | Gemiddeld |
|---|---|---|---|---|---|---|
| Blote armen | 0 | 56% | 66% | 43% | 26% | **48%** |
| Leren armstukken | 30 | 61% | 61% | 43% | 28% | **48%** |
| Koperen manica | 95 | 66% | 61% | 41% | 29% | **49%** |
| Gevoerde mouwen | 125 | 63% | 61% | 40% | 29% | **48%** |
| Leren manica | 130 | 64% | 61% | 40% | 29% | **48%** |
| Legioensmanica | 150 | 65% | 61% | 42% | 30% | **49%** |
| Vilten mouwen | 180 | 63% | 62% | 40% | 29% | **48%** |
| Veenarmstukken | 190 | 65% | 61% | 41% | 29% | **49%** |
| Veenmanica | 220 | 65% | 62% | 42% | 30% | **49%** |
| Wollen windsels | 260 | 63% | 62% | 41% | 29% | **49%** |
| Smidshandschoenen | 275 | 64% | 61% | 42% | 29% | **49%** |
| Ketelarmen | 315 | 65% | 62% | 42% | 30% | **49%** |
| Zeildoekmouwen | 375 | 63% | 62% | 42% | 29% | **49%** |
| Schubarmen | 395 | 65% | 61% | 42% | 29% | **49%** |
| Zeemanica | 455 | 65% | 62% | 42% | 30% | **49%** |
| Bontmouwen | 545 | 63% | 62% | 42% | 28% | **49%** |
| Bergarmstukken | 575 | 65% | 61% | 42% | 29% | **49%** |
| Bergmanica | 660 | 66% | 62% | 42% | 30% | **50%** |
| Woudmouwen | 785 | 63% | 62% | 42% | 28% | **49%** |
| Runenarmringen | 825 | 65% | 61% | 42% | 29% | **49%** |
| Wodans armen | 950 | 66% | 62% | 42% | 30% | **50%** |
| Linnen manica | 1140 | 63% | 62% | 42% | 29% | **49%** |
| Zilveren armstukken | 1200 | 65% | 62% | 42% | 29% | **49%** |
| Gladiatorenmanica | 1380 | 66% | 62% | 42% | 30% | **50%** |
| Keizerlijke mouwen | 1665 | 63% | 62% | 42% | 29% | **49%** |
| Gouden armstukken | 1750 | 65% | 62% | 42% | 29% | **49%** |
| Gouden manica | 2010 | 66% | 62% | 42% | 30% | **50%** |

### Benen

| Item | Prijs | seax + leer | knots + wambuis | hasta + maliën | spatha + lorica | Gemiddeld |
|---|---|---|---|---|---|---|
| Blote schenen | 0 | 55% | 60% | 40% | 28% | **46%** |
| Leren beenkappen | 30 | 61% | 61% | 43% | 28% | **48%** |
| Bronzen ocreae | 100 | 65% | 62% | 43% | 36% | **51%** |
| Gevoerde broek | 125 | 58% | 65% | 43% | 31% | **49%** |
| Leren ocreae | 130 | 61% | 63% | 43% | 33% | **50%** |
| Legioensocreae | 150 | 62% | 65% | 43% | 37% | **52%** |
| Vilten beenkappen | 180 | 58% | 66% | 43% | 32% | **49%** |
| Veenlaarzen | 190 | 60% | 63% | 43% | 33% | **49%** |
| Moerasocreae | 220 | 62% | 65% | 43% | 36% | **52%** |
| Wollen beenwindsels | 260 | 60% | 66% | 43% | 33% | **50%** |
| Smidslaarzen | 275 | 61% | 63% | 43% | 34% | **50%** |
| Ketelschenen | 315 | 63% | 65% | 43% | 37% | **52%** |
| Zeildoekbroek | 375 | 61% | 66% | 43% | 33% | **50%** |
| Schubbenbroek | 395 | 61% | 63% | 43% | 34% | **50%** |
| Zeeocreae | 455 | 64% | 65% | 43% | 37% | **52%** |
| Bontbroek | 545 | 61% | 66% | 43% | 33% | **51%** |
| Berglaarzen | 575 | 61% | 65% | 43% | 34% | **51%** |
| Bergocreae | 660 | 64% | 66% | 43% | 38% | **52%** |
| Woudwindsels | 785 | 61% | 66% | 43% | 32% | **50%** |
| Runenlaarzen | 825 | 61% | 65% | 43% | 36% | **51%** |
| Donars schenen | 950 | 65% | 67% | 43% | 37% | **53%** |
| Linnen broek | 1140 | 61% | 66% | 43% | 32% | **50%** |
| Zilveren scheenplaten | 1200 | 62% | 65% | 43% | 36% | **51%** |
| Ruiterocreae | 1380 | 65% | 68% | 43% | 36% | **53%** |
| Keizerlijke windsels | 1665 | 61% | 67% | 43% | 32% | **51%** |
| Gouden scheenplaten | 1750 | 63% | 65% | 43% | 35% | **51%** |
| Generaalsocreae | 2010 | 66% | 68% | 43% | 37% | **53%** |

### Schild

| Item | Prijs | seax + leer | knots + wambuis | hasta + maliën | spatha + lorica | Gemiddeld |
|---|---|---|---|---|---|---|
| Geen schild | 0 | 70% | 61% | 42% | 21% | **48%** |
| Rond schild | 0 | 61% | 61% | 43% | 28% | **48%** |
| Parma | 70 | 63% | 63% | 50% | 35% | **52%** |
| Scutum | 120 | 68% | 72% | 51% | 38% | **57%** |
| Ruiterparma | 175 | 70% | 68% | 47% | 40% | **56%** |
| Hulpclipeus | 180 | 70% | 64% | 53% | 32% | **55%** |
| Legioensscutum | 210 | 72% | 71% | 51% | 38% | **58%** |
| Moerasbeukelaar | 255 | 68% | 72% | 51% | 40% | **57%** |
| Veenschild | 265 | 69% | 70% | 52% | 38% | **57%** |
| Veenscutum | 305 | 72% | 73% | 51% | 46% | **60%** |
| Smidsbeukelaar | 365 | 70% | 73% | 52% | 42% | **59%** |
| Hartwigs schild | 385 | 74% | 75% | 54% | 42% | **61%** |
| Staldeurschild | 445 | 77% | 76% | 57% | 43% | **63%** |
| Kustbeukelaar | 525 | 74% | 77% | 56% | 42% | **62%** |
| Scheepsschild | 555 | 76% | 78% | 55% | 46% | **63%** |
| Zeescutum | 635 | 80% | 78% | 63% | 45% | **67%** |
| Steenbokbeukelaar | 765 | 79% | 79% | 57% | 46% | **65%** |
| Bergschild | 805 | 75% | 78% | 56% | 50% | **64%** |
| Bergscutum | 925 | 82% | 79% | 67% | 47% | **69%** |
| Woudbeukelaar | 1095 | 80% | 79% | 55% | 45% | **65%** |
| Runenschild | 1155 | 80% | 79% | 62% | 52% | **68%** |
| Arminius' schild | 1330 | 84% | 82% | 70% | 49% | **71%** |
| Zilveren parma | 1595 | 80% | 82% | 57% | 47% | **66%** |
| Zilveren schild | 1680 | 81% | 81% | 63% | 53% | **69%** |
| Praetoriaans scutum | 1930 | 85% | 81% | 68% | 54% | **72%** |
| Gouden parma | 2330 | 81% | 80% | 63% | 50% | **69%** |
| Gouden schild | 2450 | 83% | 80% | 62% | 56% | **70%** |
| Keizerlijk scutum | 2820 | 86% | 82% | 72% | 53% | **73%** |

### Pantser tegen zwaard of knots

Een strijder met hasta en een volle pantserset tegen een tegenstander zonder pantser met alleen een zwaard (seax, gladius) of alleen een knots (knots, hamer). Voordeel = winstkans min die zonder pantser (48% tegen zwaard, 60% tegen knots). Eisen: elke set gemiddeld ≥ 8% voordeel; metaal ≥ 10% meer voordeel tegen zwaarden dan tegen knotsen; gewatteerd tegenover leer samen ≥ 5% beter tegen knotsen dan tegen zwaarden.

| Set | Stukken | tegen zwaard | tegen knots | Gemiddeld | Zwaard − knots |
|---|---|---|---|---|---|
| Leer | leer, kap, armstukken, beenkappen | +19% | +7% | **+13%** | +11% |
| Gewatteerd | wambuis, kap, armstukken, beenkappen | +16% | +13% | **+14%** | +3% |
| Maliën | malien, brons, manica, ocreae | +26% | +4% | **+15%** | +22% |
| Schubben | schubben, brons, manica, ocreae | +24% | +4% | **+14%** | +19% |
| Lorica | lorica, galea, manica, ocreae | +30% | +7% | **+19%** | +22% |

## 7. Afstandswapens in elk gebied (echte motor)

Twee gelijke strijders met het level en de spullen van het gebied; de een heeft er een afstandswapen bij, de ander niet. Winst = hoe vaak de schutter wint (50% = je hebt er niets aan). Regels: tussen 55% en 68%, en de drie van een gebied hoogstens 10% uit elkaar. Laatste kolom: een speler die alleen maar wegloopt en schiet; dat wint hoogstens 74%.

| Gebied | Wapen | Schade | Schoten | Winst | Geschoten per gevecht | Deel van de schade | Beurten | Weglopen en schieten |
|---|---|---|---|---|---|---|---|---|
| 1 · Woud | Korte boog | 4–6 | 10 | **60%** | 4,2 | 24% | 16,1 | 29% (9,8 schoten) |
| 1 · Woud | Stokslinger | 4–9 | 6 | **66%** | 4 | 25% | 15,4 | 50% (6 schoten) |
| 1 · Woud | Slinger | 4–7 | 8 | **60%** | 3,6 | 22% | 15,9 | 37% (7,9 schoten) |
| 2 · Noviomagus | Hoornboog | 4–7 | 10 | **58%** | 4,1 | 23% | 15,9 | 32% (9,8 schoten) |
| 2 · Noviomagus | Manuballista | 8–11 | 6 | **62%** | 2,1 | 20% | 15,3 | 58% (5,7 schoten) |
| 2 · Noviomagus | Plumbatae | 6–10 | 5 | **59%** | 2,8 | 23% | 15,1 | 51% (5 schoten) |
| 3 · Castellum | Composietboog | 6–8 | 10 | **62%** | 4 | 24% | 15,6 | 28% (9,7 schoten) |
| 3 · Castellum | Arcuballista | 10–14 | 6 | **64%** | 2,2 | 20% | 15,1 | 57% (5,7 schoten) |
| 3 · Castellum | Balearische slinger | 6–10 | 8 | **57%** | 3,5 | 24% | 15,6 | 39% (7,9 schoten) |
| 4 · De Venen | Rietboog | 6–9 | 10 | **59%** | 4,1 | 24% | 15,5 | 28% (9,6 schoten) |
| 4 · De Venen | Veenkruisboog | 11–16 | 6 | **63%** | 2,2 | 22% | 14,9 | 69% (5,6 schoten) |
| 4 · De Venen | Werpspiesen | 8–14 | 5 | **62%** | 2,9 | 24% | 15,2 | 54% (5 schoten) |
| 5 · Brandend dorp | Jachtboog | 7–11 | 10 | **58%** | 4,3 | 22% | 17,1 | 30% (9,6 schoten) |
| 5 · Brandend dorp | Smidskruisboog | 12–18 | 6 | **66%** | 2,4 | 21% | 16,4 | 60% (5,8 schoten) |
| 5 · Brandend dorp | Brandpotten | 9–16 | 5 | **63%** | 3 | 26% | 16,3 | 59% (5 schoten) |
| 6 · De Kust | Zeeboog | 8–12 | 10 | **61%** | 4,3 | 22% | 16,9 | 27% (9,6 schoten) |
| 6 · De Kust | Scheepskruisboog | 14–20 | 6 | **62%** | 2,3 | 21% | 16,3 | 63% (5,7 schoten) |
| 6 · De Kust | Harpoenwerper | 12–20 | 4 | **62%** | 2,7 | 23% | 16,3 | 63% (4 schoten) |
| 7 · Het Hoogland | Bergboog | 9–13 | 10 | **58%** | 4,2 | 23% | 16,6 | 32% (9,6 schoten) |
| 7 · Het Hoogland | Gemskruisboog | 15–22 | 6 | **65%** | 2,3 | 20% | 16 | 58% (5,6 schoten) |
| 7 · Het Hoogland | Werpstenen | 11–20 | 5 | **63%** | 2,9 | 23% | 15,6 | 54% (5 schoten) |
| 8 · Over de Rijn | Taxusboog | 10–15 | 10 | **62%** | 4,2 | 24% | 15,8 | 30% (9,6 schoten) |
| 8 · Over de Rijn | Runenkruisboog | 17–25 | 6 | **63%** | 2,2 | 22% | 15,6 | 62% (5,7 schoten) |
| 8 · Over de Rijn | Woudspiesen | 12–22 | 5 | **60%** | 2,9 | 23% | 15,5 | 54% (5 schoten) |
| 9 · Colonia | Syrische boog | 11–17 | 10 | **61%** | 4,1 | 24% | 15,8 | 31% (9,5 schoten) |
| 9 · Colonia | Gastraphetes | 19–28 | 6 | **63%** | 2,3 | 22% | 15,1 | 60% (5,6 schoten) |
| 9 · Colonia | Loden kogels | 11–19 | 8 | **62%** | 3,4 | 23% | 15,3 | 38% (7,8 schoten) |
| 10 · Vetera | Parthische boog | 12–19 | 10 | **61%** | 4,1 | 23% | 16,2 | 31% (9,5 schoten) |
| 10 · Vetera | Handscorpio | 22–31 | 6 | **66%** | 2,2 | 22% | 15,3 | 67% (5,6 schoten) |
| 10 · Vetera | Gouden slinger | 12–22 | 8 | **59%** | 3,5 | 23% | 16 | 38% (7,8 schoten) |

## 8. Epische sets en legendarische stukken (echte motor)

Winstkans van wie het draagt tegen een gelijke strijder met winkelspul uit hetzelfde gebied (50% = even goed). Regels: vier stukken van een set 53% tot 74%, de hele set 62% tot 86%, een los episch stuk 47% tot 66%, een legendarisch stuk 52% tot 72%.

| Gebied | Set | Vier stukken | Alle acht |
|---|---|---|---|
| 1 · Woud | De Roedel | 63% | **85%** |
| 2 · Noviomagus | Lieveling van de Arena | 67% | **80%** |
| 3 · Castellum | Het Verloren Legioen | 71% | **86%** |
| 4 · De Venen | Wat het Veen Bewaart | 73% | **84%** |
| 5 · Brandend dorp | As en Aambeeld | 66% | **82%** |
| 6 · De Kust | De Zeewolven | 69% | **82%** |
| 7 · Het Hoogland | Kinderen van de Berg | 73% | **85%** |
| 8 · Over de Rijn | De Runenzang | 71% | **85%** |
| 9 · Colonia | De Stille Lijfwacht | 64% | **86%** |
| 10 · Vetera | De Zegetocht | 67% | **83%** |

| Gebied | Stuk | Rang | Winst |
|---|---|---|---|
| 1 · Woud | Uilenroep | episch | **55%** |
| 1 · Woud | Donderkei | episch | **64%** |
| 1 · Woud | Sluipschoenen | episch | **56%** |
| 1 · Woud | Fenrirs Keten | legendarisch | **65%** |
| 2 · Noviomagus | Mes van de Marktmeester | episch | **59%** |
| 2 · Noviomagus | De Volle Tribune | episch | **53%** |
| 2 · Noviomagus | Zandlopers | episch | **57%** |
| 2 · Noviomagus | De Duim van de Keizer | legendarisch | **60%** |
| 3 · Castellum | Speer van de Nachtwacht | episch | **57%** |
| 3 · Castellum | Torenboog | episch | **55%** |
| 3 · Castellum | Stormbijl | episch | **64%** |
| 3 · Castellum | De Adelaar van Varus | legendarisch | **65%** |
| 4 · De Venen | Heksenkies | episch | **63%** |
| 4 · De Venen | Fluisterriet | episch | **55%** |
| 4 · De Venen | Kikkerleren Laarzen | episch | **54%** |
| 4 · De Venen | Het Hart van het Veen | legendarisch | **64%** |
| 5 · Brandend dorp | Ovenstaaf | episch | **58%** |
| 5 · Brandend dorp | Fakkelregen | episch | **61%** |
| 5 · Brandend dorp | Schort van de Bakker | episch | **51%** |
| 5 · Brandend dorp | Hartwigs Belofte | legendarisch | **65%** |
| 6 · De Kust | Meeuwenschrik | episch | **53%** |
| 6 · De Kust | De Scheepsbel | episch | **57%** |
| 6 · De Kust | Laarzen van de Strandjutter | episch | **53%** |
| 6 · De Kust | Schild van Nehalennia | legendarisch | **63%** |
| 7 · Het Hoogland | Gemsoog | episch | **52%** |
| 7 · Het Hoogland | Mijnlicht | episch | **56%** |
| 7 · Het Hoogland | Bergkruipers | episch | **55%** |
| 7 · Het Hoogland | Het Oog van Donar | legendarisch | **70%** |
| 8 · Over de Rijn | Wolvenmaan | episch | **62%** |
| 8 · Over de Rijn | Boog van de Oude Taxus | episch | **50%** |
| 8 · Over de Rijn | Broek van de Boswachter | episch | **56%** |
| 8 · Over de Rijn | Wodans Oog | legendarisch | **68%** |
| 9 · Colonia | Drieëntwintigste Steek | episch | **52%** |
| 9 · Colonia | Ruiterstorm | episch | **52%** |
| 9 · Colonia | Toga van een Dode Senator | episch | **52%** |
| 9 · Colonia | Caesars Laatste Woord | legendarisch | **68%** |
| 10 · Vetera | Bijl uit de Bundel | episch | **62%** |
| 10 · Vetera | Scorpioensteek | episch | **50%** |
| 10 · Vetera | Laarzen van de Ereronde | episch | **52%** |
| 10 · Vetera | De Fluisteraar | legendarisch | **66%** |

## 9. Verbeteren bij de smid (echte motor)

Twee gelijke strijders; de een heeft winkelspul van het gebied op +5. Winst = hoe vaak die wint. Regels: alleen het wapen verbeterd 50% tot 64%, alles verbeterd 66% tot 90%, alles verbeterd tegen een hele epische set 28% tot 62%, tegen het winkelspul van het volgende gebied 45% tot 82%. Prijs: wat acht stukken kopen en helemaal verbeteren kost.

| Gebied | Wapen +5 | Alles +5 | tegen epische set | tegen volgend gebied | Kopen | Helemaal verbeteren |
|---|---|---|---|---|---|---|
| 1 · Woud | 62% | 70% | 30% | – | 380 | 1825 |
| 2 · Noviomagus | 59% | 71% | 46% | – | 900 | 4055 |
| 3 · Castellum | 62% | 76% | 41% | 64% | 1540 | 6930 |
| 4 · De Venen | 58% | 79% | 37% | 66% | 2240 | 10090 |
| 5 · Brandend dorp | 57% | 74% | 40% | 64% | 3245 | 14625 |
| 6 · De Kust | 60% | 78% | 42% | 62% | 4670 | 21035 |
| 7 · Het Hoogland | 58% | 74% | 34% | 67% | 6785 | 30555 |
| 8 · Over de Rijn | 59% | 83% | 42% | 73% | 9735 | 43830 |
| 9 · Colonia | 60% | 85% | 50% | 75% | 14160 | 63720 |
| 10 · Vetera | 61% | 86% | 50% | – | 20650 | 92925 |

## 10. Moves (echte motor)

Winstkans van wie de move meeneemt tegen precies dezelfde strijder zonder (50% = de move doet niets). Regels: één move gemiddeld 55% tot 72%, tussen de sterkste en de zwakste hoogstens 14%, twee samen 60% tot 82%.

| Move | Set | Vraagt | Gebied 1 (Woud) | Gebied 5 (Brandend dorp) | Gebied 10 (Vetera) | Gemiddeld |
|---|---|---|---|---|---|---|
| Speerdans | Wapenkunsten | met een speer | 66% | 71% | 70% | **69%** |
| Bloedhaal | Wapenkunsten | met een zwaard of dolk | 63% | 66% | 67% | **65%** |
| Aardbeving | Wapenkunsten | met een knots of hamer | 63% | 66% | 66% | **65%** |
| Bijlworp | Wapenkunsten | met een bijl | 61% | 65% | 68% | **65%** |
| Schildstoot | Krijgslisten | met schild | 63% | 67% | 70% | **67%** |
| Stormram | Krijgslisten | met twee zware stukken pantser | 63% | 69% | 64% | **66%** |
| Schaduwsprong | Krijgslisten | zonder schild | 62% | 66% | 65% | **64%** |
| Regen uit de lucht | Krijgslisten | met een afstandswapen | 66% | 66% | 67% | **66%** |
| Berserkergang | Krijgslisten | zonder zwaar pantser | 63% | 64% | 63% | **64%** |
| Vuurbal | Spreuken | met een sieraad om | 62% | 65% | 66% | **64%** |
| Bliksemschicht | Spreuken | met een sieraad om | 60% | 64% | 64% | **63%** |
| Zielendief | Spreuken | met een sieraad om | 58% | 61% | 61% | **60%** |
| Wintergreep | Spreuken | met een mantel om | 63% | 68% | 68% | **66%** |
| Ravenzwerm | Spreuken | met een mantel om | 62% | 67% | 68% | **65%** |
| Levenslied | Spreuken | met een mantel om | 58% | 69% | 71% | **66%** |
| Wortelstrik | Spreuken | zonder zwaar pantser | 61% | 67% | 67% | **65%** |
| Wolvenbeet | Spreuken | met een mantel om | 62% | 66% | 63% | **64%** |
| Berenklauw | Spreuken | zonder schild | 59% | 66% | 64% | **63%** |
| Uilenblik | Spreuken | zonder helm | 60% | 63% | 59% | **61%** |
| Hertensprong | Spreuken | zonder zwaar pantser | 59% | 62% | 62% | **61%** |
| Zwijnenstorm | Spreuken | met twee zware stukken pantser | 61% | 66% | 66% | **64%** |
| Doornhaag | Spreuken | met schild | 61% | 68% | 68% | **65%** |
| Spinnenweb | Spreuken | met een mantel om | 63% | 60% | 68% | **64%** |
| Bijenzwerm | Spreuken | met een sieraad om | 65% | 68% | 68% | **67%** |
| Eikenhuid | Spreuken | zonder zwaar pantser | 64% | 72% | 68% | **68%** |
| Vossenlist | Spreuken | zonder schild | 62% | 66% | 67% | **65%** |
| Vlammentong | Spreuken | met een sieraad om | 61% | 64% | 65% | **63%** |
| Vuurregen | Spreuken | met een mantel om | 65% | 66% | 64% | **65%** |
| Gloeiend blad | Spreuken | met een zwaard of dolk | 62% | 65% | 66% | **64%** |
| Asregen | Spreuken | met een mantel om | 64% | 66% | 65% | **65%** |
| Vuurwals | Spreuken | met twee zware stukken pantser | 65% | 67% | 64% | **65%** |
| Aanwakkeren | Spreuken | met een sieraad om | 62% | 64% | 64% | **63%** |
| Drakenhart | Spreuken | zonder zwaar pantser | 60% | 63% | 65% | **63%** |
| Vallende ster | Spreuken | zonder helm | 59% | 62% | 58% | **60%** |
| Offervuur | Spreuken | met een sieraad om | 60% | 65% | 63% | **63%** |
| Magneetsteen | Spreuken | met twee zware stukken pantser | 66% | 62% | 64% | **64%** |
| Roestvloek | Spreuken | met een sieraad om | 62% | 65% | 65% | **64%** |
| Zwaardendans | Spreuken | met een zwaard of dolk | 60% | 65% | 67% | **64%** |
| IJzeren muur | Spreuken | met schild | 59% | 70% | 69% | **66%** |
| Speerregen | Spreuken | met een speer | 60% | 65% | 66% | **64%** |
| Bronzen klok | Spreuken | met een helm op | 63% | 63% | 68% | **65%** |
| Smidshamer | Spreuken | met een knots of hamer | 65% | 62% | 67% | **64%** |
| Kettingen | Spreuken | zonder schild | 62% | 69% | 71% | **68%** |
| IJzersplinters | Spreuken | met een bijl | 63% | 64% | 63% | **63%** |
| Geest van het legioen | Spreuken | met twee zware stukken pantser | 59% | 61% | 65% | **61%** |
| Dwaallicht | Spreuken | zonder helm | 59% | 64% | 60% | **61%** |
| Paddenkus | Spreuken | met een sieraad om | 65% | 64% | 65% | **65%** |
| Moerasdamp | Spreuken | met een mantel om | 62% | 67% | 62% | **64%** |
| Drijfzand | Spreuken | zonder zwaar pantser | 63% | 66% | 64% | **64%** |
| Bloedzuigers | Spreuken | met een mantel om | 61% | 66% | 63% | **63%** |
| Vuist van Moerwortel | Spreuken | met twee zware stukken pantser | 67% | 67% | 66% | **66%** |
| Rotte wond | Spreuken | met een zwaard of dolk | 63% | 66% | 69% | **66%** |
| Heksensoep | Spreuken | met een sieraad om | 62% | 68% | 70% | **67%** |
| Schimmenhand | Spreuken | met een mantel om | 61% | 67% | 62% | **63%** |
| Klaagzang | Spreuken | zonder helm | 57% | 63% | 61% | **60%** |
| Bloedpact | Spreuken | zonder zwaar pantser | 57% | 59% | 57% | **58%** |
| Hond van de put | Spreuken | met een sieraad om | 63% | 67% | 64% | **64%** |
| Dodendans | Spreuken | zonder schild | 60% | 64% | 58% | **61%** |
| Bloedbron | Spreuken | met een sieraad om | 61% | 66% | 66% | **65%** |
| Wraakgeest | Spreuken | met een zwaard of dolk | 61% | 62% | 65% | **62%** |
| Grafkou | Spreuken | met een mantel om | 62% | 67% | 64% | **64%** |
| Voorouders | Spreuken | met een helm op | 59% | 68% | 66% | **64%** |
| Springvloed | Spreuken | met een mantel om | 65% | 65% | 68% | **66%** |
| Harpoen | Spreuken | met een speer | 61% | 66% | 65% | **64%** |
| Wervelwind | Spreuken | zonder schild | 66% | 64% | 63% | **65%** |
| Zout in de wonden | Spreuken | met een sieraad om | 62% | 65% | 63% | **63%** |
| Zeemansgeluk | Spreuken | zonder zwaar pantser | 64% | 69% | 67% | **66%** |
| Donderklap | Spreuken | met een knots of hamer | 60% | 65% | 60% | **62%** |
| Muil van de Wadworm | Spreuken | met twee zware stukken pantser | 64% | 68% | 67% | **66%** |
| Kettingbliksem | Spreuken | met een helm op | 60% | 63% | 68% | **64%** |
| Oog van de storm | Spreuken | met een mantel om | 57% | 64% | 68% | **63%** |
| IJspegel | Spreuken | met een sieraad om | 60% | 64% | 66% | **63%** |
| Sneeuwstorm | Spreuken | met een mantel om | 60% | 62% | 63% | **62%** |
| Rotsblok | Spreuken | met een knots of hamer | 60% | 65% | 65% | **63%** |
| Splijtend ijs | Spreuken | met een bijl | 58% | 62% | 64% | **61%** |
| Bergbron | Spreuken | met een sieraad om | 59% | 67% | 70% | **66%** |
| Lawine | Spreuken | met twee zware stukken pantser | 62% | 63% | 65% | **63%** |
| Trollenhuid | Spreuken | met schild | 60% | 63% | 68% | **64%** |
| IJskooi | Spreuken | zonder helm | 59% | 64% | 65% | **62%** |
| Noordenwind | Spreuken | zonder zwaar pantser | 62% | 70% | 65% | **66%** |
| Rune van kracht | Spreuken | met een speer | 61% | 69% | 62% | **64%** |
| Rune van het lot | Spreuken | met een sieraad om | 65% | 63% | 66% | **64%** |
| Speer van Wodan | Spreuken | met een speer | 59% | 65% | 62% | **62%** |
| Galgenstrop | Spreuken | zonder zwaar pantser | 61% | 69% | 64% | **65%** |
| Dichtersmede | Spreuken | met een helm op | 61% | 71% | 65% | **65%** |
| Sleipnir | Spreuken | met twee zware stukken pantser | 65% | 72% | 68% | **68%** |
| Adem van Nidhögg | Spreuken | met een sieraad om | 60% | 66% | 67% | **64%** |
| Berserkerrune | Spreuken | zonder schild | 64% | 64% | 64% | **64%** |
| Runenband | Spreuken | met een mantel om | 61% | 66% | 61% | **63%** |
| Zonnestraal | Spreuken | zonder helm | 57% | 64% | 63% | **62%** |
| Vuist van Jupiter | Spreuken | met een helm op | 63% | 63% | 68% | **64%** |
| Zegen van Mars | Spreuken | met een zwaard of dolk | 61% | 63% | 66% | **63%** |
| Adelaar van het legioen | Spreuken | met een helm op | 65% | 63% | 68% | **65%** |
| Keizerlijk zegel | Spreuken | met een sieraad om | 63% | 61% | 69% | **64%** |
| Kus van Venus | Spreuken | zonder zwaar pantser | 61% | 63% | 65% | **63%** |
| Sterrenregen | Spreuken | met een mantel om | 64% | 66% | 65% | **65%** |
| Schild van Minerva | Spreuken | met schild | 62% | 65% | 67% | **64%** |
| Morgenrood | Spreuken | met een sieraad om | 60% | 71% | 67% | **66%** |
| Smidse van Vulcanus | Spreuken | met een bijl | 60% | 65% | 66% | **64%** |
| Nachtmes | Spreuken | zonder schild | 63% | 66% | 69% | **66%** |
| Schaduwbeeld | Spreuken | zonder zwaar pantser | 66% | 69% | 66% | **67%** |
| Noodlot | Spreuken | met een sieraad om | 62% | 66% | 64% | **64%** |
| Tempelvloek | Spreuken | met een mantel om | 63% | 63% | 65% | **64%** |
| Zwart gat | Spreuken | zonder helm | 56% | 63% | 60% | **60%** |
| Schaduwslang | Spreuken | met een sieraad om | 62% | 63% | 62% | **62%** |
| Ommekeer | Spreuken | met een helm op | 63% | 67% | 68% | **66%** |
| Hamer van Magusanus | Spreuken | met een knots of hamer | 59% | 66% | 65% | **63%** |
| Zand van de tijd | Spreuken | met een mantel om | 61% | 74% | 72% | **69%** |
| Laatste woord | Spreuken | met een zwaard of dolk | 63% | 65% | 65% | **64%** |
| Handpalmstoot | De open hand | zonder zwaar pantser | 59% | 64% | 68% | **64%** |
| Wervelschop | De open hand | zonder zwaar pantser | 60% | 67% | 72% | **66%** |
| Drukpunt | De open hand | zonder zwaar pantser | 60% | 69% | 70% | **66%** |
| Vuistenregen | De open hand | zonder zwaar pantser | 60% | 66% | 69% | **65%** |
| IJzeren adem | De open hand | zonder zwaar pantser | 63% | 71% | 62% | **65%** |

| Twee samen | Moves | Gebied 1 (Woud) | Gebied 5 (Brandend dorp) | Gebied 10 (Vetera) | Gemiddeld |
|---|---|---|---|---|---|
| Lijfwacht (speer, schild) | Speerdans, Levenslied | 64% | 73% | 71% | **69%** |
| Legionair (zwaard, zwaar pantser) | Bloedhaal, Schildstoot | 67% | 66% | 68% | **67%** |
| Berserker (bijl, geen schild) | Bijlworp, Berserkergang | 62% | 71% | 68% | **67%** |
| Reus (knots, zwaar pantser) | Aardbeving, Stormram | 64% | 65% | 68% | **66%** |
| Ziener (sieraad) | Vuurbal, Bliksemschicht | 63% | 68% | 66% | **65%** |
| Druïde (mantel, licht) | Wortelstrik, Ravenzwerm | 64% | 66% | 66% | **65%** |
| Jager (boog) | Regen uit de lucht, Wortelstrik | 70% | 74% | 75% | **73%** |
| Vuurtovenaar (sieraad) | Offervuur, Aanwakkeren | 63% | 67% | 67% | **66%** |
| IJsheks (bijl, mantel) | IJspegel, Splijtend ijs | 61% | 66% | 63% | **63%** |
| Gifmenger (sieraad, mantel) | Paddenkus, Moerasdamp | 60% | 65% | 63% | **63%** |
| Bergreus (zwaar pantser) | Lawine, Muil van de Wadworm | 62% | 64% | 64% | **63%** |
| Schaduw (zwaard, geen schild) | Nachtmes, Tempelvloek | 64% | 68% | 68% | **67%** |
| Runenspeer (speer, licht) | Rune van kracht, Speer van Wodan | 66% | 62% | 63% | **63%** |
| Stille broeder (licht) | Handpalmstoot, Vuistenregen | 58% | 68% | 70% | **65%** |

## 11. De sterkste combinaties (echte motor)

De computer zoekt per uitrusting de twee moves waarmee een speler halverwege een gebied het vaakst van de baas wint, uit alles wat hij dan al kan leren (spullen op +3). Regels: met winkelspul hooguit 85%, met de hele epische set hooguit 97%.

| Gebied | Uitrusting | Zonder moves | Beste paar | Wint | Daarna |
|---|---|---|---|---|---|
| 5 · dorp | Zwaard en schild | 36% | Bronzen klok, Wortelstrik | **50%** | Bronzen klok, Handpalmstoot (49%) |
| 5 · dorp | Speer en schild | 76% | IJzeren muur, Bronzen klok | **84%** | IJzeren muur, Doornhaag (83%) |
| 5 · dorp | Knots en schild | 48% | IJzeren muur, Aardbeving | **61%** | IJzeren muur, Moerasdamp (59%) |
| 5 · dorp | Bijl, geen schild of helm, wel een boog | 47% | Vossenlist, Klaagzang | **61%** | Vossenlist, Heksensoep (60%) |
| 5 · dorp | Hele epische set | 78% | Bloedzuigers, Aardbeving | **86%** | Smidshamer, Aanwakkeren (86%) |
| 10 · vetera | Zwaard en schild | 49% | Bronzen klok, Springvloed | **68%** | Bronzen klok, Zout in de wonden (66%) |
| 10 · vetera | Speer en schild | 44% | Speerdans, Vlammentong | **66%** | Speerdans, Moerasdamp (65%) |
| 10 · vetera | Knots en schild | 54% | Donderklap, Asregen | **69%** | Donderklap, Vlammentong (68%) |
| 10 · vetera | Bijl, geen schild of helm, wel een boog | 39% | Klaagzang, Zout in de wonden | **76%** | Wervelwind, Klaagzang (74%) |
| 10 · vetera | Hele epische set | 66% | Noordenwind, Springvloed | **80%** | Asregen, Springvloed (80%) |

## 12. Spreukkunst en toverkleding (echte motor)

Twee strijders van hetzelfde level, met dezelfde twee spreuken. De een zet zijn punten in spreukkunst, de ander in kracht en pantserdracht. Hoe vaak wint de tovenaar? Regels: met spreuken ongeveer gelijk (37 tot 65%), zonder spreuken duidelijk minder.

| De tovenaar | Gebied 3 | Gebied 5 | Gebied 7 | Gebied 10 | Gemiddeld |
|---|---|---|---|---|---|
| Alleen punten | 40% | 44% | 46% | 57% | **47%** |
| Punten en toverkleding | 51% | 55% | 57% | 64% | **57%** |
| Hetzelfde, maar zonder spreuken | 29% | 21% | 20% | 22% | **23%** |

OK: de balans klopt binnen de grenzen.
