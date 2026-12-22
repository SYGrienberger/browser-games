# Zo voeg je iets toe

Elk recept eindigt met `node scripts/check.js`. Recepten met ⚖ veranderen de balans: draai daarna ook `npm run balans` ([werkwijze](balans/README.md)).

## Gevecht

| Wat | Recept |
|---|---|
| ⚖ **Wapen** | Waarden in `WAPENS` (`spel/regels.js`), model in `LAYERS.wapen` (`spel/figuur.js`), item in `ITEMS` (`data/items.js`, met `waar` en `tab`). Plaatje, getallen en winkel volgen vanzelf; aanvallen komen van zijn `cat` (eigen bewegingen: regel met zijn id in `PER_WAPEN`). |
| **Kapsel of baard** | Regel in `HAAR` of `BAARD` (`spel/kapsels.js`). Lang haar met `hang()`, `lok()` of `over(rig)`: dan valt het over pantser en mantel. `helm` is wat onder een helm uitkomt. Pas later te kiezen: `slot: { open: (save) => …, tekst: "Versla Vulcanus" }` (zonder `tekst` blijft het verborgen). |
| **Gezicht, lichaam of teken** | Regel achteraan een lijst in `spel/gezicht.js` of `spel/figuur.js` (`LENGTE`, `BUIK`, `SPIEREN`, `BENEN`). Een heel nieuwe keuze: ook een regel in `UITERLIJK` (`spel/uiterlijk.js`). |
| **Aanvalsanimatie** | Beweging in `SLAGEN`, en in `PER_WAPEN` bij welk wapen en welke aanval (`spel/aanvallen.js`). Speren steken alleen, knotsen en bijlen slaan alleen. |
| ⚖ **Pantser of kleding** | Zelfde rijtje met `PANTSER`. Een nieuw slot krijgt een laag in `LAYERS`, een plek in `ORDER`, een `geen-<slot>`-item en een tabblad in `TABS`. |
| ⚖ **Schadesoort** (vuur, gif …) | Regel in `SOORTEN`, `weer` erbij in `PANTSER`, wapens of mods met `delen` ervan. |
| ⚖ **Actie** | Wanneer het mag in `opties()`, wat het doet in `ACTIES` (`spel/strijd.js`), AI-keuze in `spel/ai.js`, animatie in `speel()` (`schermen/gevecht.js`), regel in `LOPEN`/`OVERIG`/`AANVALLEN` (pult) en knop in `ui/hud.js`. |
| ⚖ **Vaardigheid** | Regel in `VAARDIGHEDEN` (naam, icoon, kost, afkoel, bereik, `doe(m)`, `ai`); in `WAPENSOORTEN` of op een strijder. Eigen beweging: zijn id in `PER_WAPEN`, anders volgt hij `anim`. |
| ⚖ **Mod** | Regel in `MODS` (`spel/mods.js`) met `pas` en/of haken; op een exemplaar met `mods: [{ id }]`. |
| ⚖ **Stat** | In `WAPENS`/`PANTSER` en één regel in `ui/stats.js`. |
| ⚖ **Item dat een actie beter maakt** | `aanpassingen: [{ kenmerk: "ren", kost: 0.85 }]`, eventueel met `voorwaarde`. |
| ⚖ **Eis op uitrusting** | `eis: { skill: level }` op het item. |
| **Monster of baas** | Regel in `MONSTERS` (`data/monsters.js`) of `fases` op een tegenstander; nieuw lijf in `MODELLEN` (`spel/modellen.js`), elk deel genummerd met `nummerDeel`. |
| **Aanval van een raidbaas** | Zie [raidbazen.md](raidbazen.md). |
| **Meer strijders** | Geef `maakGevecht` meer strijders met eigen `id` en `team`. Doelwit kiezen: tikken of Tab. |

## Progressie

| Wat | Recept |
|---|---|
| **Skill** | Regel in `SKILLS` (naam, icoon, groep, tekst, xp, `aanpassingen(L)`, `mijlpalen`) en regels in `XP_REGELS`. Nog niet trainbaar: `later: "tekst"`. |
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
| **Scherm** | `registreer("naam", () => { const { wrap, stage, scherm, ui } = podium(bg); … app().replaceChildren(wrap); })` en vul de zones. |
| **Knop of afdeling** | `knop(tekst, f, { icoon, hoofd, sub })` in een zone; afdeling is een regel in `TABS` (`data/items.js`). Nieuw icoon: `ui/pixel.js`. |
| **Paneel** | `zijpaneel(scherm, { kant, titel, sluit })` + `P.vul(...)`; groot: `venster(scherm, titel, ...)`. |
| **Iemand laten praten** | `const b = tekstballon(stage, [x, y])` met de punt boven zijn hoofd, dan `b.zeg(tekst)`. |
| **Eindscherm** | In een gebied of modus: `ctx.uitslag({ titel, sub, feest, knoppen })`; dat gebruikt `uitslagpaneel`. Delen van `sub` scheid je met ` · `: elk een eigen regel. |
| **Knoppen en lijsten** | Altijd uit `ui/onderdelen.js`, nooit een eigen `<button>` (alleen de gevechts-HUD heeft eigen knoppen). |
| **Sneltoets** | `{ toets }` op de knop en een regel in `SNELTOETSEN`. |
