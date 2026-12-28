# ⚖ Balans: werkwijze

**Elke wijziging aan wapens, pantser, schilden, items of gevechtsregels gaat door de balansrun.** `scripts/check.js` (en dus CI en de deploy) weigert zolang de getallen veranderd zijn sinds de laatste geslaagde run.

## Na een wijziging

1. **Pas de getallen aan.**

   | Je verandert | Bestand |
   |---|---|
   | Een wapen, pantser of kleding in het spel | `WAPENS` / `PANTSER` in `src/spel/regels.js` |
   | Een afstandswapen | `SCHIET` / `AFSTANDSWAPENS` in `src/spel/regels/schieten.js` |
   | Prijs, eis, bonus, blok of aanpassingen van een item | `ITEMS` in `src/data/items.js` |
   | Een epische set of legende | `src/data/items/episch/` |
   | Regels van het gevecht (zones, graden, ren, schop, AI) | `src/spel/regels.js`, `strijd.js`, `ai.js` |
   | Het model en de spullen van gebied 1–10 | `src/spel/balans.js`, `src/data/spullen.js` |

2. **Snel proberen**, zo vaak als je wilt (schrijft geen rapport of stempel, ±1 min; na een wijziging aan de motor zelf een paar minuten):

   ```bash
   npm run snel
   ```

   Alleen één hoofdstuk: `node scripts/balans.js --moves --snel` (ook `--sets`, `--combis 5`, `--tover`).

3. **Volle run**, één keer als alles af is (een paar getallen veranderd: ±1 tot 3 min; de motor veranderd: ±8 min, op vier kernen):

   ```bash
   npm run balans
   ```

   Groen: `docs/balans/rapport.md`, `spullen.md`, `uitslagen.json` en `stempel.json` zijn bijgewerkt. Rood: lees de ✗-regels, pas aan, terug naar 2. Bij rood komt er geen stempel.

4. **Lees de diff van `rapport.md`**: die laat zien wat je wijziging met elke winstkans deed. Klopt dat met wat je bedoelde?

5. **Commit `docs/balans/` mee** met je wijziging.

## Wat er gecontroleerd wordt

| Hoofdstuk in het rapport | Rekent met | Grens |
|---|---|---|
| 1 · Klap per wapen en borststuk | model | – (overzicht) |
| 2 · Iedereen tegen iedereen | model | elk wapen 42–58%, elke pantserset 44–56%, geen paar boven 85%, counters ≥ 5% |
| 3 · Tactiek | model | afwisselen verslaat steeds hetzelfde; slim verslaat alles |
| 4 · Uithouding | model | – (overzicht) |
| 5 · Tier en level | model | tier hoger 58–80%, 10 levels hoger 55–90%, in elk gebied |
| 6 · Spullen in het spel | **echte motor** | duurder ≥ goedkoper − 5% (zelfde slot, ≥ 20 sestertii verschil), niets boven 62%; elke pantserset ≥ 8% beter dan niets, de wapens van een gebied ≥ 3% beter dan die van het vorige (dicht bij de 100% krimpt die eis mee), metaal ≥ 10% beter tegen zwaarden dan tegen knotsen, gewatteerd andersom (die pantsermeting met 4× zoveel gevechten: het zijn verschillen van verschillen) |
| 7 · Afstandswapens | **echte motor**, in alle 10 gebieden | wie er een draagt wint 55–68% van wie er geen heeft, de drie van een gebied schelen hooguit 10%, en alleen weglopen en schieten wint hooguit 74% |
| 8 · Sets en legendes | **echte motor**, tegen winkelspul uit hetzelfde gebied | vier stukken 55–82%, de hele set 72–93% en minstens 3% beter dan vier, een los episch stuk 47–66%, een legende 52–72% (met 9 los te draaien: `node scripts/balans.js --sets --snel`, ±15 s) |
| 9 · Verbeteren | **echte motor**, winkelspul op +5 | alleen het wapen beter 54–72%, alles beter 70–96%, alles beter tegen een hele epische set 28–70%, tegen het winkelspul van het volgende gebied 55–90% (zonder de korting op oud spul: `check.js achterstand`) (mee met `--sets`) |
| 10 · Moves | **echte motor**, tegen dezelfde strijder zonder moves | één move gemiddeld 55–72%, twee samen 60–82% (los: `node scripts/balans.js --moves --snel`) |
| 11 · Sterkste combinaties | **echte motor**, een speler halverwege gebied 5 en 10 tegen de baas daar | de run zoekt zelf het beste paar uit alles wat je dan kunt leren, voor vier uitrustingen en de epische set: met winkelspul hooguit 85%, met de hele epische set hooguit 97% (los: `node scripts/balans.js --combis 5 --snel`, ±20 s). Te sterk? Kijk eerst of de baas zelf te makkelijk is (kolom "Zonder moves") |
| 12 · Spreukkunst en toverkleding | **echte motor**, een tovenaar tegen dezelfde strijder die zijn punten in kracht en pantserdracht zette, met dezelfde twee spreuken | alleen de punten 37–62%, met toverkleding 42–65%, en zonder spreuken gemiddeld hooguit 47%: het is een keuze, geen moeten (los: `node scripts/balans.js --tover`, ±20 s) |

Waarom deze grenzen: [balancing.md](balancing.md). Hoe de getallen per gebied groeien: [schaal.md](schaal.md).

In hoofdstuk 6 en 7 meet de run alles eerst snel. Valt iets buiten de grens, dan meet hij dat stuk vanzelf na met veel meer gevechten, en telt alleen die uitslag. Zo is een ongelukkige reeks worpen geen fout.

## Bekende afwijkingen

Een afwijking in hoofdstuk 6 die je (nog) niet oplost, zet je met een reden in `scripts/balans/bekend.js`: die laat de run niet falen, **een nieuwe afwijking wel**. Nu staat er niets in. Los je er een op, dan meldt de run `ℹ … haal hem weg`.

## Opties

| Commando | Doet |
|---|---|
| `npm run balans` | Alles, schrijft rapporten en stempel |
| `node scripts/balans/stel.js <id>,<id>` | Zoekt hoe hard een move of spreuk moet zijn (zonder ids: allemaal, ongeveer tien minuten) en schrijft `spreuken/kracht.js`; daarna `npm run balans` |
| `… balans.js --snel` | Minder duels, schrijft geen rapport of stempel |
| `GEHEUGEN=vers npm run balans` | Alles echt opnieuw spelen, zonder het geheugen |
| `… balans.js --tier 7` | Het rapport voor een ander gebied, schrijft niets |
| `… balans.js --spullen` | Alleen de tabel met alle spullen per gebied |

## Waarom een tweede run zo snel is

Een gevecht loopt met dezelfde strijders, seed en motor altijd hetzelfde. `scripts/geheugen.js` onthoudt daarom elke uitslag: alleen wat echt veranderd is, wordt opnieuw gespeeld. Verander je één zwaard, dan zijn dat de gevechten met dat zwaard; verander je een bestand van de motor (ook een move of spreuk), dan is het alles.

`uitslagen.json` zijn de uitslagen van de laatste groene volle run, zodat een verse kopie van de repo niet op nul begint. Een conflict daarin los je niet met de hand op: kies een van de twee en draai `npm run balans`. In CI doet het geheugen niet mee.

## Hoe de stempel werkt

`scripts/balans/stempel.js` maakt een vingerafdruk van alle data die de balans bepaalt: de exports van `regels.js`, `strijd.js`, `ai.js` en `balans.js` (zonder functies), de gevechtsvelden van `ITEMS` (geen namen of teksten) en `SPULLEN`. Een tekst of comment aanpassen vraagt dus geen nieuwe run; een getal wel.

Verander je de **code** van de motor (een functie in `strijd.js` of `ai.js`), dan ziet de vingerafdruk dat niet: draai `npm run balans` dan zelf.
