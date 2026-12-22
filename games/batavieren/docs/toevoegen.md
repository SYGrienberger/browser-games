# Zo voeg je iets toe

Elk recept eindigt met `node scripts/check.js`. Recepten met ⚖ veranderen de balans: draai daarna ook `npm run balans` ([werkwijze](balans/README.md)).

## Gevecht

| Wat | Recept |
|---|---|
| ⚖ **Wapen** | Waarden in `WAPENS` (`spel/regels.js`), model in `LAYERS.wapen` (`spel/figuur.js`), item in `ITEMS` (`data/items.js`, met `waar` en `tab`). Plaatje, getallen en winkel volgen vanzelf. |
| ⚖ **Pantser of kleding** | Zelfde rijtje met `PANTSER`. Een nieuw slot krijgt een laag in `LAYERS`, een plek in `ORDER`, een `geen-<slot>`-item en een tabblad in `TABS`. |
| ⚖ **Schadesoort** (vuur, gif …) | Regel in `SOORTEN`, `weer` erbij in `PANTSER`, wapens of mods met `delen` ervan. |
| ⚖ **Actie** | Wanneer het mag in `opties()`, wat het doet in `ACTIES` (`spel/strijd.js`), AI-keuze in `spel/ai.js`, animatie in `speel()` (`schermen/gevecht.js`), regel in `LOPEN`/`OVERIG`/`AANVALLEN` (pult) en knop in `ui/hud.js`. |
| ⚖ **Vaardigheid** | Regel in `VAARDIGHEDEN` (naam, icoon, kost, afkoel, bereik, `doe(m)`, `ai`); in `WAPENSOORTEN` of op een strijder. Eigen animatie: een `anim` in `speel()`. |
| ⚖ **Mod** | Regel in `MODS` (`spel/mods.js`) met `pas` en/of haken; op een exemplaar met `mods: [{ id }]`. |
| ⚖ **Stat** | In `WAPENS`/`PANTSER` en één regel in `ui/stats.js`. |
| ⚖ **Item dat een actie beter maakt** | `aanpassingen: [{ kenmerk: "ren", kost: 0.85 }]`, eventueel met `voorwaarde`. |
| ⚖ **Eis op uitrusting** | `eis: { stat: punten }` op het item, bv. `{ pantserdracht: 3 }`. |
| **Monster of baas** | Regel in `MONSTERS` (`data/monsters.js`) of `fases` op een tegenstander; nieuw lijf in `MODELLEN` (`spel/modellen.js`). |
| **Meer strijders** | Geef `maakGevecht` meer strijders met eigen `id` en `team`; `ploeg: true` voor een team dat mag dekken en helpen. De groepsweergave (`ui/ploeg.js`) komt vanzelf. |
| **Kreet** | Regel onderaan in `KRETEN` (`data/raids.js`), met `{doel}` en `doel: true` als er een vijand in staat, `duel: true` als hij ook in een tweegevecht past. |

## Progressie

| Wat | Recept |
|---|---|
| **Stat** | Regel in `STATS` (`spel/level.js`: naam, icoon, groep, tekst, `per(n)`, `mijlpalen`). |
| **Xp van een soort gevecht** | `xpUit` in `data/ervaring.js`. Een nieuw gebied: `nr` in zijn regels. |
| **Move of moveset** | Vaardigheid met `set` en kenmerk `martiaal`, set in `MOVESETS` (`data/moves.js`). Geven: `leer(save, id)` in een beloning. Korte knopnaam: `kort`. |
| **Kenmerk of voorwaarde** | Label in `KENMERKEN`; voorwaarde is een functie in `VOORWAARDEN`. |

## Wereld

| Wat | Recept |
|---|---|
| **Gebied** | Uitleg bovenin `data/gebieden.js`. |
| **Aankomstscène** | `aankomst(ctx)` in het gebied (zie `gebied/noviomagus.js`). |
| **Verhaalregel of verkoper** | `data/verhaal.js` / `data/winkels.js`, plus een opname (`stemmen.json`). |
| **Missie** | Regel in `MISSIES` (`data/missies.js`); verschijnt zodra `open(save)` waar is. |
| **Raid** | Regel in `RAIDS` (`data/raids.js`). |
| **Spelmodus** | Regels in `data/modi/<modus>.regels.js` + `MODUS_REGELS`, beeld in `data/modi/<modus>.js` + `MODI`. |
| **Handeling** | Functie in `HANDELINGEN` (`spel/handelingen.js`) die alles controleert; in een scherm `handel(soort, args)`. |
| **Ranglijst** | Zie [server.md](server.md#ranglijst). |

## UI

| Wat | Recept |
|---|---|
| **Scherm** | `registreer("naam", () => { const { wrap, stage, scherm, ui } = podium(bg); … vulMet(app(), wrap); })` en vul de zones. Zet hem in `scripts/ui/schermen.js`. |
| **Knop of afdeling** | `knop(tekst, f, { icoon, hoofd, sub })` in een zone; afdeling is een regel in `TABS` (`data/items.js`). Nieuw icoon: `ui/pixel.js`. |
| **Paneel** | `zijpaneel(scherm, { kant, titel, sluit })` + `P.vul(...)`; groot: `venster(scherm, titel, ...)`. |
| **Iemand laten praten** | `const b = tekstballon(stage, [x, y])` met de punt boven zijn hoofd, dan `b.zeg(tekst)`. |
| **Eindscherm** | In een gebied of modus: `ctx.uitslag({ titel, sub, feest, knoppen })`; dat gebruikt `uitslagpaneel`. Delen van `sub` scheid je met ` · `: elk een eigen regel. |
| **Nieuw onderdeel** | Bestaat het al? Kijk in de galerij (`?demo&galerij`). Zo niet: functie in `ui/onderdelen.js` op basis van `drukknop`/`el`, een eigen bestand in `ui/css/` (en in `index.css`), en alle standen in `schermen/galerij.js`. |
| **UI veranderd** | `npm run ui`, bekijk `.ui/`, commit `scripts/ui/stempel.json` ([regels](ui.md#zo-blijft-het-heel)). |
| **Sneltoets** | `{ toets }` op de knop en een regel in `SNELTOETSEN`. |
