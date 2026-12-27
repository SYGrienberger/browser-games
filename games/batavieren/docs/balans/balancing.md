# Ontwerp: balancing

Wanneer is een keuze eerlijk? Dit document geeft de doelen; de grenzen in `scripts/balans.js` zijn er de meetbare vorm van.

## Doelen

1. **Zelfde geld, zelfde kans.** Twee strijders op hetzelfde level met spul uit dezelfde tier winnen gemiddeld even vaak, welke combinatie ze ook kiezen.
2. **Duidelijke counters.** Elke keuze is sterk tegen iets en zwak tegen iets anders, zodat je wilt wisselen als je je tegenstander ziet.
3. **Tactiek wint van eentonigheid.** Wie nadenkt (mikken, wisselen, rusten op tijd) verslaat wie steeds hetzelfde doet.
4. **Vooruitgang voelt.** Beter spul en hogere levels winnen vaker, maar niet altijd.
5. **Duurder is nooit slechter.** In de winkel is een duurder stuk in hetzelfde slot minstens even goed.

## De driehoek wapen – pantser

Drie schadesoorten, drie soorten pantser. Pantser beschermt per soort anders; een wapen is een mengsel (`delen`).

```
            snij (zwaard)
              ▲
   sterk tegen│gewatteerd, zwak tegen metaal
              │
 prik (speer) ┼──────── stomp (knots)
 door leer en │          sterk tegen metaal,
 maliën heen  │          zwak tegen gewatteerd
```

| Pantser | Snij | Prik | Stomp | Karakter |
|---|---|---|---|---|
| A leer | goed | redelijk | zwak | allround |
| B metaal | best | goed | redelijk | zwaar: kost uithouding |
| C gewatteerd | zwak | redelijk | best | tegen knotsen |

| Wapen | Eigenschap | Prijs ervoor |
|---|---|---|
| Speer | bereik 2, doorslag | weinig krit |
| Zwaard | krit, snel | pantser houdt het tegen |
| Knots | breekt pantser, verdooft | −8% trefkans, zwaar |
| Bijl | snij + stomp, breekt schilden | −4% trefkans |
| Afstand | raakt van verre | −15% trefkans als de ander erbij kan; tweehandig |

**Doorslag** (`door`) is het deel van de bescherming dat niet telt; **breek** is hoe snel een wapen pantser eraf slaat. Een knots doet per klap weinig door pantser, maar na een paar klappen is het pantser weg.

## Ritme en tactiek

| Regel | Waarom |
|---|---|
| Missen geeft **woede/focus** (+8% trefkans, +5% krit, max 3) | Pech wordt goedgemaakt; minder frustratie |
| Missen zet je **open** (+15% raak en ×1,25 schade voor de ander) | Missen heeft een prijs |
| **Wissel** van aanval: +5% trefkans | Afwisselen loont |
| Dezelfde aanval 3× of vaker: **voorspelbaar** (−8% per keer, max −24%; `voorspelbaar()` in `strijd/kansen.js`) en saai voor het publiek. Tegen wie je aanvallen onthoudt (truc `geheugen`) meteen −30% | Spammen wordt bestraft |
| 3 treffers op rij: **combo** (de volgende klap minstens zo zwaar als een zware) | Een goede reeks voelt goed |
| **Verdedigen** en niet geraakt: 15% uithouding terug | Verdedigen is geen verloren beurt |
| **Aankondiging**: je ziet wat de ander van plan is | Ruimte voor een tegenzet (schild omhoog tegen een zware klap) |
| Een move vraagt een volle balk **bezieling** (`BEZIELING`): vijf keer raak | Een move is een hoogtepunt. Twee moves delen de balk, dus samen zijn ze een keuze, geen machine |

## Grenzen

Gemeten met vaste seeds, dus elke run geeft dezelfde getallen.

| Wat | Grens | Hoofdstuk |
|---|---|---|
| Gemiddelde winst per wapen | 42% – 58% | 2 |
| Gemiddelde winst per pantserset | 44% – 56% | 2 |
| Eén uitrusting tegen een andere | nooit boven 85% | 2 |
| Zwaard tegen gewatteerd vs. metaal, knots tegen metaal vs. gewatteerd | ≥ 5% verschil | 2 |
| Afwisselen tegen steeds dezelfde klap | > 50% | 3 |
| Slim tegen elke andere tactiek | > 52% | 3 |
| Een tier hoger | 58% – 80% | 5 |
| 10 levels hoger | 55% – 90% | 5 |
| Echt item: duurder tegen goedkoper (zelfde slot, ≥ 20 verschil) | hooguit 5% zwakker | 6 |
| Echt item: gemiddelde winst | ≤ 62% in gebied 1 en 2, daarna 7% erbij per gebied | 6 |
| Wapens van een gebied tegenover het vorige | ≥ 3% vaker winst | 6 |
| Echte pantserset: voordeel op geen pantser | ≥ 8% | 6 |
| Echt metaal: voordeel tegen zwaarden − tegen knotsen | ≥ 10% | 6 |
| Echt gewatteerd tegenover leer: beter tegen knotsen dan tegen zwaarden | ≥ 5% | 6 |
| Sterkste paar moves tegen de baas | ≤ 85% met winkelspul, ≤ 97% met een epische set | 11 |

De 5% marge in hoofdstuk 6 is ruis: 800 duels per item geven ongeveer ±2%. Items worden getest op een strijder in een leren basisuitrusting, pantser in volle sets: de AI mikt op blote plekken, dus een los stuk op een verder blote strijder zegt weinig.

## Een wijziging ontwerpen

1. **Welk doel?** Een counter sterker, een item goedkoper laten voelen, een tactiek belonen.
2. **Eén knop tegelijk.** Verander één getal (schade, bescherming, doorslag, prijs) en draai `--snel`.
3. **Kijk naar de tegenkant.** Een sterker zwaard maakt metaal relatief zwakker en gewatteerd nog zwakker.
4. **Prijs volgt kracht.** Liever een prijs verschuiven dan een sterk item zwakker maken.
5. **Volle run**, lees de diff van het rapport, commit. Zie [README.md](README.md).
