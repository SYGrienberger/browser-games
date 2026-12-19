# Balans: alles in procenten

Het balansmodel staat in `src/spel/balans.js`, de rekenmachine in `scripts/balans.js` en de namen van
alle spullen in `src/data/spullen.js`. De volledige spullenlijst met getallen staat in
[spullen.md](spullen.md). Wat er nu al in het gevecht zit, staat in [gevecht.md](gevecht.md).

**Let op:** de gevechtsmotor (`strijd.js`) rekent nog met de oude regels (vaste getallen, pantser dat 1
of 2 klappen houdt). Dit model is waar de motor naartoe gaat. Pas je hier iets aan, draai dan
`node scripts/balans.js` om te zien of de balans nog klopt.

## Uitgangspunten

- **Elk getal is een procent of een vermenigvuldiger.** Kracht 4 als "+2 schade" betekent in gebied 10
  niets meer; "+0,8% per level" blijft kloppen.
- **10 gebieden, level 1 tot 100.** In gebied R ben je rond level 10R − 5 en draag je spullen van tier R.
  Schade en leven groeien even hard, dus een gevecht duurt overal ongeveer even lang: een gewone
  tegenstander gaat neer na ongeveer 7 tot 9 treffers.
- **Zelfde tier is zelfde geld.** Op hetzelfde level en dezelfde tier moet elke keuze ongeveer even
  sterk zijn, met duidelijke voor- en nadelen tegen bepaalde uitrusting (counters).
- **Slim spelen loont.** Afwisselen wint van steeds hetzelfde, de aankondiging lezen en op tijd rusten
  wint van alles.

| T | Gebied | Level |
|---|---|---|
| 1 | Woud | 5 |
| 2 | Noviomagus | 15 |
| 3 | Venen | 25 |
| 4 | Castellum | 35 |
| 5 | Hoogland | 45 |
| 6 | Brandend dorp | 55 |
| 7 | Kust | 65 |
| 8 | Colonia (nieuw) | 75 |
| 9 | Teutoburgerwoud (nieuw) | 85 |
| 10 | Roma (nieuw) | 95 |

## Formules

**Leven en uithouding**

    leven       = 60 · (1 + 4% · (Gezondheid − 1))
    uithouding  = 60 · (1 + 1% · (Uithouding − 1))
    kosten      = aanval · (1 + gewicht van je spullen) · (1 + 1% · (level − 1))

Aanvallen kosten snel 8, normaal 14, zwaar 24. Rusten geeft 40% van je uithouding terug, verdedigen
zonder geraakt te worden 15%. Omdat de kosten meegroeien met je level, telt Uithouding als je die
hoger traint dan de rest.

**Trefkans** (tussen 10% en 95%)

    basis (snel 85%, normaal 70%, zwaar 50%)
    + 0,25% · (Aanval van de aanvaller − Behendigheid van de verdediger)
    + zone (hoofd −12%, romp +5%, alleen als je mikt)
    + 8% per woedepunt (max 3)
    + 5% als je een andere aanval kiest dan de vorige (wissel)
    − voorspelbaar: dezelfde aanval voor de 3e keer op rij −8%, 4e keer −16%, max −24%
    + 15% als de ander open staat (hij miste)
    − 15% als de ander verdedigt
    + kans van wapen en pantser (zwaar spul geeft minpunten)
    − 15% met een afstandswapen als de ander er met zijn wapen bij kan

**Schade**

    ruw = wapenbasis · variant · 1,12^(T−1) · (1 + 0,8% · (Kracht − 1))
          · aanval (snel 0,6 / normaal 1 / zwaar 1,7) · zone (hoofd 1,35 / romp 1 / armen 0,85 / benen 0,9)
          · graad (schampt 0,5 / raak 1 / voltreffer 1,3) · kritiek 1,6 · open 1,25 · publiek (1 tot 1,3)

Een combo (3 treffers op rij) telt als zware klap voor de prijs van wat je koos.

**Pantser**

    bescherming  = per schadesoort (snij, prik, stomp) + 1,5 procentpunt per tier, max 75%
    door         = ruw · (1 − bescherming · (1 − doorslag van het wapen))   (voltreffer: halve bescherming)
    slijt        = ruw · breek van het wapen          (schampt ×0,5, voltreffer ×1,25)
    stevigheid S = S_basis · 1,12^(T−1) · (1 + 1% · (Pantserdracht − 1))

Is de stevigheid op, dan ligt het stuk eraf tot het eind van het gevecht. Elke plek (helm, borst,
armen, benen) beschermt zijn eigen zone. Een schild werkt alleen als je verdedigt: met kans *blok*
komt de klap helemaal op het schild (blok +2 procentpunt per tier, max 85%), en dat slijt dan.

## Wapens

Drie varianten per soort: **A** gebalanceerd, **B** zwaar, **C** specialist.

| Soort | Basis | Schade | Bereik | Wat het bijzonder maakt |
|---|---|---|---|---|
| Speer | 7,9 | prik | 2 | raakt al op 2 vakken |
| Zwaard | 8 | snij | 1 | veel kritiek, slijt pantser traag (breek 0,6) |
| Knots en hamer | 8,4 | stomp | 1 | komt door pantser en sloopt het (breek 1,8 tot 2,2), kan verdoven; −8% trefkans, +25% uithouding |
| Bijl | 8 | 60% snij, 40% stomp | 1 | ertussenin (breek 1,2); −4% trefkans, +12% uithouding |
| Boog | 10 | prik | 5 | tweehandig |
| Kruisboog | 13,5 | prik | 6 | 35% doorslag, na elk schot een beurt herladen, tweehandig |
| Slinger, werpwapens | 8,75 | stomp | 4 | kan verdoven |

Variant B doet meer schade maar kost meer uithouding (de bijl en hamer B zijn tweehandig: geen
schild). Variant C ruilt schade voor doorslag, kritiek of trefkans. Alle eigenschappen per variant
staan in [spullen.md](spullen.md).

## Pantser

| Set | Bescherming snij / prik / stomp (borst, tier 1) | Stevigheid borst | Nadeel |
|---|---|---|---|
| A leer | 50 / 40 / 25% | 56 | geen |
| B metaal | 60 / 45 / 30% | 90 | kost uithouding (borst +4%, helm, armen en benen +2% per klap) |
| C gewatteerd | 30 / 30 / 50% | 54 | zwak tegen snijden |

Schilden: A rond (blok 55%), B groot (blok 70%, +4% uithouding), C klein (blok 40%, +5% trefkans).

## De rekenmachine

    node scripts/balans.js              alles voor gebied 1, met controles
    node scripts/balans.js --tier 10    voor een ander gebied
    node scripts/balans.js --snel       minder duels per paar (sneller, iets meer ruis)
    node scripts/balans.js --md f.md    het rapport ook als markdown
    node scripts/balans.js --spullen --md docs/spullen.md    de spullenlijst opnieuw maken

Een duel wordt beurt voor beurt uitgespeeld (`duel` en `simuleer` in `balans.js`), met vaste seeds,
dus dezelfde getallen geven altijd dezelfde uitkomst. Tactieken (`TACTIEKEN`): steeds snel, steeds
normaal, steeds zwaar, afwisselen, en slim (beste verwachte schade per uithouding, mikt op een blote
zone, gebruikt combo's, verdedigt met een schild als de ander een zware klap aankondigt, rust op tijd).

Het rapport:

1. Een normale klap op de romp per wapen en borststuk: hoeveel er doorkomt en na hoeveel klappen
   het stuk eraf ligt.
2. Iedereen tegen iedereen: 15 wapens × 3 pantsersets op hetzelfde level en dezelfde tier, met
   winstkans per wapen, per set, wapen tegen set en de grootste uitschieters.
3. Tactieken tegen elkaar.
4. Hoeveel uithouding je nodig hebt (winstkans met ×0,6 tot ×1,5 uithouding).
5. Wat een tier beter spul en 10 levels voorsprong waard zijn, per gebied.

Het script stopt met code 1 als een controle faalt: elk wapen 42 tot 58% winst, elke pantserset 44
tot 56%, geen uitrusting die een andere van dezelfde tier vaker dan 85% verslaat, counters van
minstens 5% (zwaard tegen gewatteerd, knots tegen metaal), afwisselen beter dan steeds hetzelfde,
slim beter dan alles, een tier hoger 58 tot 80%, 10 levels hoger 55 tot 90%.
`scripts/check.js` doet een korte versie mee (spiegelduel rond 50%, tier en level geven voorsprong).

## Uitkomsten (december 2026)

Gebied 1, 5 en 10 slagen alle controles.

- Elk wapen en elke pantserset wint tussen 46% en 57% op gelijk level en tier.
- Een zwaard doet het 7 tot 14% beter tegen gewatteerd dan tegen metaal; een knots 9 tot 14% beter
  tegen metaal dan tegen gewatteerd. De slechtste combinatie wint nog 18 tot 27%.
- Een hamer komt veel harder door pantser (tegen leer 6,8 van de 8,7 schade, een zwaard 4,5 van de
  8,3) en sloopt het in 4 klappen in plaats van 12, maar raakt minder vaak en kost meer uithouding.
- Afwisselen wint van steeds dezelfde klap (66 tot 94%). Steeds zwaar is het slechtst: wie dat
  aankondigt krijgt een schild tegen zich.
- 25% meer uithouding dan normaal geeft rond 60% winst, 40% minder rond 25%. Zwaar spul verbruikt
  anderhalf keer zoveel en je rust bijna twee keer zo vaak.
- Een tier beter spul geeft 62 tot 66% winst; 10 levels hoger 84% in gebied 1 en 66% in gebied 10.

Hoe het zo kwam: pantser maakte eerst bijna niets uit (53% tegen iemand zonder pantser), dus de
stevigheid ging ×4 en de bescherming +10 procentpunt. De wapenbasis is daarna per soort afgesteld
over gebied 1, 5 en 10 tegelijk. Bescherming groeit 1,5 punt per tier in plaats van 3, anders zat
metaal in de late gebieden overal op de grens van 75%. Kosten groeien mee met je level, anders werd
uithouding in de late gebieden onbelangrijk en afstandswapens te zwak.

## Volgende stappen

1. De motor (`strijd.js`, `regels.js`, `winkel.js`) overzetten op dit model: pantser in procenten met
   stevigheid in plaats van `houdt`, schade en trefkans in procenten, de nieuwe regel *voorspelbaar*.
2. Tegenstanders uitrekenen uit gebied, rol en uitrusting: zwak ×0,8 leven / ×0,9 schade, gewoon ×1,
   kampioen ×1,3 / ×1,1, baas ×1,7 / ×1,15 plus fases, raidbaas ×1,7 leven per speler.
3. De spullen uit `data/spullen.js` in de winkels zetten (de drie nieuwe gebieden moeten nog gebouwd
   worden).
4. Elementen (vuur, ijs, water, bliksem, gif) die elkaar versterken of tegenwerken, met ±25% schade
   bij voor- of nadeel, als extra laag in dit model en de rekenmachine.
