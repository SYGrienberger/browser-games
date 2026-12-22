# Wereld

## Gebieden

`data/gebieden.js` heeft de lijst en de uitleg voor een nieuw gebied (bovenin dat bestand).

| Gebied | Bestanden |
|---|---|
| 1 · Woud | `gebied/woud.js` (proloog en baas), `woud.regels.js` |
| 2 · Noviomagus | `gebied/noviomagus.js` (de arena), `noviomagus.regels.js` |
| 3 en verder | nog alleen op de kaart: `later: true` in `data/kaart.js` |

Gedeelde stukken (na-regels, vrij spel) staan in `gebied/gemeen.js`, wat er na een gevecht komt (verder, doodgaan) in `gebied/afloop.js`; beloningen in `gebied/beloning.js`.

- **Kamp**: elk gebied heeft er een (`gebied.kamp`: achtergrond, bordjes, naam). `ga("kamp")` werkt alleen als je tocht in een kamp is; anders kom je op de kaart. Je vindt er rusten, de oefenpop (`modi/stropop`), training, winkels en raids. Vechten voor het verhaal doe je op pad. Staand staan winkels en training ook als tegels onder het beeld (`.plekken`).
- **Aankomst**: `aankomst(ctx)` in het gebied; `kamp.js` speelt hem één keer af (`save.gezien`).

## Je tocht

`save.tocht` (`spel/tocht.js`): waar je bent, je wonden, drankjes en bedden. De server houdt hem bij.

- **Kaarten**: de wereld (`data/kaart.js`, `schermen/reis.js`) en per gebied een eigen kaart (`data/plaatsen.js`, `schermen/gebied.js`). Paden volgen de getekende wegen; hun lengte is de afstand.
- **Een plek** heeft `vecht`: welk gevecht daar wacht. Een plek zie je pas als je eraan toe bent (`plaatsStand`), en wie er staat pas als je er bent.
- **Reizen** (`spel/reizen.js`): elke reis kan een hinderlaag geven, meer kans als hij langer is (`HINDERLAAG` in `data/hinderlaag.js`), half zoveel vlak na een hinderlaag, en nooit op je allereerste reis. Vluchten hangt af van behendigheid.
- **Ontmoeting** (`schermen/ontmoeting.js`): eerst het verhaal, dan zijn waarden naast die van jou en een inschatting (`spel/inschatting.js`: proefgevechten), dan vechten of weglopen.
- **Leven** blijft staan bij alles waar `blijvend()` ja op zegt (verhaal, vrij spel, missies, overleven, hinderlagen). Genezen: slapen in een kamp waar je een bed kocht, of een drankje in een gevecht. Prijzen: `prijzen` in de regels van het gebied.
- **Doodgaan** kost een Soulpoint (of 25% van je geld zonder Soulpoints) en je wordt heel wakker in het kamp (`DOOD`, `sterf`). Opgeven of het spel sluiten midden in een gevecht telt als doodgaan.
- `check.js tocht` speelt het hele woud na en laat zien hoe vaak je doodgaat: kijk daar als je afstanden, kansen of prijzen verandert.

## Verhaal

- Elk gebied heeft vier mensen: drie uitdagers en een baas (`data/verhaal.js`: `WOUD`, `STAD`), elk met een eigen `stem`, een `intro` en `na`.
- Een gewijzigde regel heeft een nieuwe opname nodig (`public/audio/stem/<hash>.mp3`, zie `tekstSleutel` en `stemmen.json`); zonder opname is er alleen tekst. Nieuwe tekst die nog nagelezen moet worden, staat in `scripts/nog-inspreken.json` (`{ stem, tekst }`). `check.js verhaal` controleert dat elke regel een opname heeft of daarin staat.
- `tegenstanders.js`: de arena; na de laatste komen ze sterker terug. `monsters.js`: monsters en bazen die geen mens zijn (Nidhögg).

### Keuzes en de meter

- `data/keuzes.js`: wat je na een eerste overwinning kiest, hoeveel elke optie schuift (min = Germaan, plus = Romein) en wat er dan gezegd wordt. `maakKeuze` (`gebied/gemeen.js`) speelt het af.
- Een keuze gaat via de handeling `kies` en staat in `save.keuzes`: één keer en voorgoed. De meter en je bijnaam worden daaruit uitgerekend (`spel/keuzes.js`), nooit los bewaard.
- Een gemiste keuze (een oudere save, of halverwege gestopt) vraagt het kamp alsnog (`schermen/kamp/herinnering.js`). Uitproberen: `?demo&woud=4&kamp=woud&vergeten`.

## Vrij spel

`data/vrijspel.js`: eindeloos tegen willekeurige tegenstanders, zo sterk als de baas van het vorige gebied (niveau, namen en wapens: `vrij` in de regels van het gebied), per vrije overwinning 2% sterker (tot +40%). Stand per gebied in `save.vrij`.

## Spelmodi

`ga("gevecht", gebied, n)` met een getal (arena), `"vrij"`, of `{ modus: "missie", id }` / `{ modus: "overleven" }`.

Een modus (`MODI` in `modi/index.js`) geeft `ploeg()` (vijanden, bondgenoten, je leven), `titel`, `baan`, `intro`, `uitslag` en `opgeven`; het gevechtsscherm weet niets van missies. Regels (ook op de server) in `modi/<modus>.regels.js`, beeld in `modi/<modus>.js`.

| Modus | Waar |
|---|---|
| Missies | `data/missies.js`: eenmalig, op een plek op de kaart |
| Hinderlaag, stropop | `modi/hinderlaag`, `modi/stropop`: onderweg en in het kamp |
| Overleven | `modi/golven.js` maakt de golven (puur, getest) |
| Raids en tweegevechten | zie [server.md](server.md) |
