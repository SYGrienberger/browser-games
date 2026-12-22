# Wereld

## Gebieden

`data/gebieden.js` heeft de lijst en de uitleg voor een nieuw gebied (bovenin dat bestand).

| Gebied | Bestanden |
|---|---|
| 1 · Woud | `gebied/woud.js` (eerste gevecht en baas), `woud.regels.js`; de proloog zelf is `schermen/proloog.js` |
| 2 · Noviomagus | `gebied/noviomagus.js` (de aankomst, de arena en de oproep van Varro), `noviomagus.regels.js` |
| 3 en verder | nog alleen op de kaart: `later: true` in `data/kaart.js` |

Gedeelde stukken (na-regels, vrij spel) staan in `gebied/gemeen.js`, wat er na een gevecht komt (verder, doodgaan) in `gebied/afloop.js`; beloningen in `gebied/beloning.js`.

- **Achtergrond**: `gebied.bg(n)` geeft de plek van gevecht n (`public/bg/`, 1280×720, onderste derde leeg voor de vechters). In het woud: `bosrand` (ook de proloog), `stroper`, `deserteur`, `rovershol`; het kamp is `dorpje`.
- **Kamp**: elk gebied heeft er een (`gebied.kamp`: achtergrond, bordjes, naam). `ga("kamp")` werkt alleen als je tocht in een kamp is; anders kom je op de kaart. Je vindt er rusten, de oefenpop (`modi/stropop`), training, winkels, kisten, raids, vrienden en je clan. Vechten voor het verhaal doe je op pad. Staand staan winkels en training ook als tegels onder het beeld (`.plekken`).
- **Aankomst**: `aankomst(ctx)` in het gebied; `kamp.js` speelt hem één keer af (`save.gezien`).

## Je tocht

De kaarten, reizen, hinderlagen, je leven, bed, drankjes en doodgaan: [tocht.md](tocht.md).

## Verhaal

- Elk gebied heeft vier mensen: drie uitdagers en een baas (`data/verhaal.js`: `WOUD`, `STAD`), elk met een eigen `stem`, een `intro` en `na`.
- Een gewijzigde regel heeft een nieuwe opname nodig (`public/audio/stem/<hash>.mp3`, zie `tekstSleutel` en `stemmen.json`); zonder opname is er alleen tekst. Nieuwe tekst die nog nagelezen moet worden, staat in `scripts/nog-inspreken.json` (`{ stem, tekst }`). `check.js verhaal` controleert dat elke regel een opname heeft of daarin staat.
- `tegenstanders.js`: de arena; na de laatste komen ze sterker terug. `monsters.js`: monsters en bazen die geen mens zijn (Nidhögg).

### Keuzes en de meter

- `data/keuzes.js`: wat je na een eerste overwinning kiest, hoeveel elke optie schuift (min = Germaan, plus = Romein) en wat er dan gezegd wordt. `maakKeuze` (`gebied/gemeen.js`) speelt het af. De speler ziet bij het kiezen altijd de meter (`volksmeter`) en op elke knop welke kant die op gaat (`volkskant`), ook in de kaart WEET JE NOG?; op het eindscherm schuift de meter.
- Een optie zonder `schuif` gaat niet over je volk: dan is er geen meter in beeld. `goud` zijn sestertii die je ervoor krijgt (Gaius Ferox).
- Een keuze gaat via de handeling `kies` en staat in `save.keuzes`: één keer en voorgoed. De meter en je bijnaam worden daaruit uitgerekend (`spel/keuzes.js`), nooit los bewaard.
- Een gemiste keuze (een oudere save, of halverwege gestopt) vraagt het kamp alsnog (`schermen/kamp/herinnering.js`). Uitproberen: `?demo&woud=4&kamp=woud&vergeten`.

## Vrij spel

`data/vrijspel.js`: eindeloos tegen willekeurige tegenstanders, zo sterk als de baas van het vorige gebied (niveau, namen, `wapens` en `spullen`, met hun stof: `vrij` in de regels van het gebied), per vrije overwinning 2% sterker (tot +40%). Stand per gebied in `save.vrij`.

## Spelmodi

`ga("gevecht", gebied, n)` met een getal (verhaal), `"vrij"`, of een modus: `{ modus: "missie", id }`, `{ modus: "overleven" }` … Op de kaart gaat daar altijd een `ga("ontmoeting", gebied, n)` aan vooraf.

Een modus (`MODI` in `modi/index.js`) geeft `ploeg()` (vijanden, bondgenoten, je leven), `titel`, `baan`, `intro`, `uitslag` en `opgeven`; het gevechtsscherm weet niets van missies. Regels (ook op de server) in `modi/<modus>.regels.js`, beeld in `modi/<modus>.js`.

| Modus | Waar |
|---|---|
| Missies | `data/missies.js`: eenmalig, op een plek op de kaart |
| Hinderlaag, stropop | `modi/hinderlaag`, `modi/stropop`: onderweg en in het kamp |
| Overleven | `modi/golven.js` maakt de golven (puur, getest) |
| Raids en tweegevechten | `data/raids.js`; zie [server.md](server.md#raids) |
| Clanoorlog | `data/clanoorlog.js`, `modi/oorlog`; alleen met de server ([server.md](server.md#clanoorlog-en-ghosts)) |
