# Gevecht: missers, aankondigingen, ritme, mikken en pantser

Wat er in het gevecht zit (motor: `src/spel/strijd.js`, computer: `src/spel/ai.js`, regels en data: `src/spel/regels.js`).
De getallen staan als constanten in de code; dit bestand legt uit wat ze doen. Het balansmodel dat
deze regels in procenten doorrekent staat in [balans.md](balans.md).

## Missers hebben een gevolg

Een misser is niet alleen pech:

- **Woede** (`FOCUS` in `strijd.js`, in beeld als WOEDE): elke misser geeft een punt, tot 3. Per punt
  +8% trefkans en +5% kritiekkans op je volgende treffer. Een treffer verbruikt alle punten.
  Dit vangt pechreeksen op.
- **Open staan** (`OPEN`): wie mist, staat open tot zijn volgende beurt. Wie hem dan aanvalt krijgt
  +15% trefkans en ×1,25 schade ("IN DE OPENING!").
- **Tegenaanval**: verdedigde de ander toen je miste en kan hij je raken, dan slaat hij meteen terug
  (×0,8 schade, één keer per beurt, niet als hij verdoofd is).

## De tegenstander kondigt aan wat hij doet

Aan het eind van zijn beurt kiest de computer al wat hij de volgende keer doet (`plan` in `ai.js`). Dat
staat boven zijn hoofd ("haalt uit voor een zware klap…", "zet zijn schild schrap", "(op je romp)").
De computer houdt zich eraan, tenzij het plan niet meer kan. Bazen met fases doen in 25% van de
gevallen alsof (`toon` is dan iets anders dan wat ze echt doen). De computer speelt zelf ook in op
jouw aankondiging en op een open speler (`TEGEN_PLAN`, `OPEN_ERBIJ`).

## Ritme

`RITME` in `strijd.js`:

- **Combo**: 3 treffers op rij en je volgende aanval telt als een zware klap, voor de uithouding van
  wat je koos. Het publiek gaat los (+12).
- **Wissel**: een andere aanval dan de vorige geeft +5% trefkans.
- **Saai**: 3 keer dezelfde aanval achter elkaar verveelt het publiek (−4 per keer).

## Mikken op een zone

Je kiest waar je slaat (in het aanvalsmenu, of `Z` op het toetsenbord). Zonder keuze valt de klap
willekeurig. `ZONES` in `regels.js`:

| Zone | Kans (willekeurig) | Trefkans als je mikt | Schade |
|---|---|---|---|
| Hoofd | 18% | −12% | ×1,35 |
| Romp | 46% | +5% | ×1 |
| Armen | 18% | 0 | ×0,85 |
| Benen | 18% | 0 | ×0,9 |

Sla je de helm eraf, dan is het hoofd bloot en komt elke klap daar hard aan. De computer mikt ook
(`kiesZone` in `ai.js`): op een blote kop, op een blote zone, anders meestal op de romp.

## Pantser per gevecht

Pantser slijt niet meer tussen gevechten: er is geen reparatie meer, na elk gevecht is alles heel.
In het gevecht vangt een stuk een klap stevig op (`TANK` = 2,5 × zijn weerstand) en houdt dat een
paar klappen vol (`houdt`: 1 voor leer en wol, 2 voor metaal). Een klap met breek ≥ 3 (`BREEKT`,
hamers en knotsen) of een voltreffer telt dubbel. Daarna ligt het stuk eraf tot het eind van het
gevecht.

## Verdedigen geeft adem

Verdedigen kost niets. Raakte niemand je (ook geen geblokte klap), dan krijg je aan het begin van je
volgende beurt +10 uithouding (`ADEM`). Moest je wel blokken of werd je geraakt, dan niet.

## Wat er nog komt

Het balansmodel ([balans.md](balans.md)) rekent pantser al in procenten (bescherming per schadesoort
en stevigheid per stuk) in plaats van "1 of 2 klappen". De motor gaat daarnaar over; daarna komen de
elementen (vuur, ijs, water, bliksem, gif) die elkaar versterken of tegenwerken.
