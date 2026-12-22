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

Elk item uit `data/items.js` op een strijder met 3 punten in elke stat in een leren basisuitrusting (leer, kap, armstukken, beenkappen); alleen dat ene slot verschilt. Winstkans tegen 4 vaste tegenstanders. Regels: duurder mag hooguit 5% zwakker zijn dan 20+ sestertii goedkoper in hetzelfde slot, en niets uit gebied 1 en 2 wint gemiddeld meer dan 62%. De tegenstanders dragen spullen uit gebied 1 en 2; wat later te koop is, mag per gebied 7% vaker winnen, en de wapens van een gebied winnen gemiddeld minstens 3% vaker dan die van het vorige.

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
| Legioensgladius | 260 | 77% | 69% | 58% | 44% | **62%** |
| IJzeren knots | 260 | 72% | 62% | 62% | 52% | **62%** |
| Pioniersbijl | 260 | 72% | 66% | 63% | 35% | **59%** |
| Hulpspeer | 300 | 76% | 83% | 62% | 53% | **68%** |
| Cavaleriespatha | 300 | 76% | 72% | 59% | 44% | **63%** |
| Belegeringshamer | 300 | 74% | 69% | 68% | 54% | **66%** |
| Legioensdolabra | 300 | 74% | 72% | 66% | 47% | **64%** |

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

### Armen

| Item | Prijs | seax + leer | knots + wambuis | hasta + maliën | spatha + lorica | Gemiddeld |
|---|---|---|---|---|---|---|
| Blote armen | 0 | 53% | 68% | 46% | 26% | **48%** |
| Leren armstukken | 30 | 65% | 60% | 37% | 26% | **47%** |
| Koperen manica | 95 | 68% | 60% | 38% | 27% | **48%** |
| Gevoerde mouwen | 125 | 66% | 60% | 37% | 26% | **47%** |
| Leren manica | 130 | 67% | 59% | 37% | 26% | **47%** |
| Legioensmanica | 150 | 69% | 60% | 38% | 27% | **48%** |

### Benen

| Item | Prijs | seax + leer | knots + wambuis | hasta + maliën | spatha + lorica | Gemiddeld |
|---|---|---|---|---|---|---|
| Blote schenen | 0 | 55% | 63% | 41% | 25% | **46%** |
| Leren beenkappen | 30 | 65% | 60% | 37% | 26% | **47%** |
| Bronzen ocreae | 100 | 67% | 59% | 37% | 34% | **49%** |
| Gevoerde broek | 125 | 63% | 63% | 37% | 31% | **48%** |
| Leren ocreae | 130 | 65% | 61% | 37% | 33% | **49%** |
| Legioensocreae | 150 | 69% | 63% | 37% | 33% | **50%** |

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

### Pantser tegen zwaard of knots

Een strijder met hasta en een volle pantserset tegen een tegenstander zonder pantser met alleen een zwaard (seax, gladius) of alleen een knots (knots, hamer). Voordeel = winstkans min die zonder pantser (48% tegen zwaard, 60% tegen knots). Eisen: elke set gemiddeld ≥ 8% voordeel; metaal ≥ 10% meer voordeel tegen zwaarden dan tegen knotsen; gewatteerd tegenover leer samen ≥ 5% beter tegen knotsen dan tegen zwaarden.

| Set | Stukken | tegen zwaard | tegen knots | Gemiddeld | Zwaard − knots |
|---|---|---|---|---|---|
| Leer | leer, kap, armstukken, beenkappen | +20% | +7% | **+13%** | +13% |
| Gewatteerd | wambuis, kap, armstukken, beenkappen | +16% | +12% | **+14%** | +4% |
| Maliën | malien, brons, manica, ocreae | +26% | +3% | **+15%** | +23% |
| Schubben | schubben, brons, manica, ocreae | +24% | +5% | **+14%** | +19% |
| Lorica | lorica, galea, manica, ocreae | +30% | +8% | **+19%** | +22% |

OK: de balans klopt binnen de grenzen.
