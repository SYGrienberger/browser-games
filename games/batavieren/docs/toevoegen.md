# Zo voeg je iets toe

1. Volg het recept. Geef niets dubbel op: wat ergens uit te halen is, staat er niet bij.
2. `npm run inhoud` (een paar tellen): zegt per fout welk bestand wat mist.
3. Tussendoor: `npm run snel` (één onderwerp: `node scripts/check.js level`). Klaar: `npm run check`. Recepten met ⚖ veranderen de balans: draai aan het eind ook één keer `npm run balans` ([werkwijze](balans/README.md)).

## Spullen

| Wat | Recept |
|---|---|
| ⚖ **Item op een bestaand model** | Eén regel in `data/items/` (`smid.js`, `kleermaker.js`, `buit.js`): `look: { id, stof }` en eigen waarden in `wapen: {…}` of `pantser: {…}`. Zonder waarden krijgt het die van zijn model. |
| ⚖ **Alle spullen van een gebied** | `...reeks({ gebied, T, stof, prijs, eis })` in `ITEMS` (`data/items.js`): 27 stuks met namen uit `data/spullen.js` (de gewone te koop, zwaar en licht in de kisten). Vanaf gebied 4: `spullen()` (`data/items/gebied/bouw.js`), die ook kleren, prijs, eis en bonussen regelt. Een stuk aanpassen: `anders: { "zwaard-B": {…} }`. |
| **Stijl** (een nieuw model van iets dat er al is) | Regel in `src/spel/figuur/stijl/<soort>.js`: `id: [naam, klasse, bouw]`. Zet hem in `data/stijlen/streek.js` bij zijn gebied, of in `data/stijlen/eigen.js` bij één item. `check.js stijlen stijlen-lijf` kijkt of hij uniek is, gebruikt wordt en nergens doorheen steekt. |
| **Stof** (brons, goud …) | Regel in `data/stoffen.js`; werkt op elk model dat zijn kleuren uit `C` haalt. |
| ⚖ **Model van een wapen, pantser of kleding** | Een regel in de laag in `spel/figuur/` (`wapens.js`, `pantser.js`, `kleding.js`), en de standaardwaarden in `WAPENS` of `PANTSER` (`spel/regels.js`). Armen en wapens gaan er vanzelf omheen (`figuur/botsen.js`); wijde mouwen en bont markeer je met `doek()`, die mogen meegeven. `node scripts/check.js klippen` meet of er niets doorheen steekt. |
| ⚖ **Toverkleding** | Een regel per gebied in `RIJ` (`data/items/tover.js`): kleuren, namen en teksten. Spreukkracht, prijs en eis komen uit `DEEL` en `trapVan`. Meten: `node scripts/balans.js --tover`. |
| ⚖ **Afstandswapen** | Model in `spel/figuur/afstand.js` en zijn projectiel in `projectielen.js` (met `VLUCHT`), waarden in `AFSTANDSWAPENS` (`spel/regels/schieten.js`), regel in `data/items/afstand.js`. Een nieuwe `cat` wil een beweging in `spel/aanvallen/schieten.js`. |
| **Kapsel of baard** | Regel in `haar.items` (`spel/figuur/kapsels.js`) of `baard.items` (`baarden.js`). Lang haar met `hang()`, `lok()` of `over(rig)`: dan valt het over pantser en mantel. `helm` is wat onder een helm uitkomt. Pas later te kiezen: `slot: { open: (save) => …, tekst: "Versla Vulcanus" }` (zonder `tekst` blijft het verborgen). |
| **Gezicht, lichaam of teken** | Regel achteraan een lijst in `spel/figuur/gezicht.js` of `maten.js` (`LENGTE`, `BUIK`, `SPIEREN`, `BENEN`). Een heel nieuwe keuze: ook een regel in `UITERLIJK` (`spel/uiterlijk.js`). |
| ⚖ **Betovering (mod)** | Regel in `MODS` (`spel/mods.js`): `pas` en/of haken, en `op`, `gewicht` en `rol` om hem te kunnen vinden. Vast op een ding: `mods: [{ id }]`. Te koop: een regel in `data/betovering.js`. |
| **Kist met buit** | Regel in `data/kisten.js`; `gebied` maakt hem de kist van dat gebied (precies één per gebied); los geven met `beloning: { kist }` op een missie of raid. Kansen: `npm run inhoud -- --kisten`. Het scherm Kisten toont hem vanzelf. |
| **Legendarisch ding** | Item in `data/items/buit.js`, en in `vast` van een kist met een eigen kans. Is er maar één van in de wereld: `uniek: true`, alleen als beloning van een gevecht (niet uit een kist). |
| ⚖ **Episch stuk of set** | Regel in `data/items/episch/` (de velden staan boven `bouw.js`): soort, naam, tekst en mods; de waarden volgen uit het gebied. Kist, verzameling en set-uitleg komen vanzelf. |
| ⚖ **Los episch stuk** | Regel in `los` van zijn gebied (`data/items/episch/`), en zijn eigen truc met hetzelfde id in `KUNSTEN` (`spel/mods/kunsten.js`). |
| ⚖ **Extra bij de smid** | Regel in `EXTRAS` en in `KEUS` (`spel/extras.js`). |
| ⚖ **Bijzondere eigenschap** | Regel in `BIJZONDER` (`spel/mods/bijzonder.js`), kracht per gebied in `KRACHT` (`data/items/episch/bouw.js`). |
| **Nieuw slot** | Een laag in `spel/figuur/`, in `LAYERS` en `ORDER` (`spel/figuur.js`), een `geen-<slot>`-item en een tabblad in `TABS`. |

## Gevecht

| Wat | Recept |
|---|---|
| ⚖ **Schadesoort** (vuur, gif …) | Regel in `SOORTEN`, `weer` erbij in `PANTSER`, wapens of mods met `delen` ervan. |
| ⚖ **Actie** | Wanneer het mag in `opties()`, wat het doet in `ACTIES` (`spel/strijd/acties.js`), AI-keuze in `spel/ai.js`, animatie in `ANIMATIES` (`schermen/gevecht/animaties/`), regel in `LOPEN`/`SPECIAAL`/`AANVALLEN` (pult) en knop in `ui/hud.js`. |
| ⚖ **Vaardigheid** | Regel in `VAARDIGHEDEN` (naam, icoon, kost, afkoel (niet bij een move), bereik, `doe(m)`, `ai`); in `WAPENSOORTEN` of op een strijder. Eigen beweging: zijn id in `PER_WAPEN` (`spel/aanvallen.js`), anders volgt hij `anim`. |
| ⚖ **Truc van een verhaalvechter** | Regel in `LIJST` (`spel/vaardigheden/trucs.js`) met een `SOORT`, en `truc: "<id>"` op de persoon (`data/verhaal.js`, `data/verhaal/`, of `TRUC` in `data/mensen.js`). `node scripts/check.js trucs` zegt wie er geen heeft. |
| ⚖ **Spreuken van een tegenstander** | Zijn plek in `VERHAAL` (`data/vijandmoves.js`), vanaf gebied 4 (eerder alleen wie je iets leert): alleen moves die passen bij wat hij draagt. `node scripts/check.js vijandmoves` zegt wat er niet klopt; daarna `node scripts/afstellen.js <gebied>`. |
| ⚖ **Stat** | In `WAPENS`/`PANTSER` en één regel in `ui/stats.js`. |
| ⚖ **Item dat een actie beter maakt** | `aanpassingen: [{ kenmerk: "ren", kost: 0.85 }]`, eventueel met `voorwaarde`. |
| ⚖ **Eis op uitrusting** | `eis: { stat: punten }` op het item, bv. `{ pantserdracht: 3 }`. |
| **Monster of baas** | Regel in `MONSTERS` (`data/monsters.js`) met `fases`, en een missie of raid waar je hem tegenkomt. Nieuw lijf: een bestand in `spel/modellen/` (kopieer `draak.js`) en een regel in `MODELLEN`; elk deel genummerd met `nummerDeel` (zonder nummer zie je het niet). |
| **Meer strijders** | Geef `maakGevecht` meer strijders met eigen `id` en `team`; `ploeg: true` voor een team dat mag dekken en helpen. De groepsweergave (`ui/hud/naambord.js`) komt vanzelf. |
| **Kreet** | Regel onderaan in `KRETEN` (`data/raids.js`), met `{doel}` en `doel: true` als er een vijand in staat, `duel: true` als hij ook in een tweegevecht past. |
| **Aanvalsanimatie** | Beweging in het bestand van zijn wapensoort (`spel/aanvallen/`), en in `PER_WAPEN` bij welk wapen en welke aanval (`spel/aanvallen.js`). Speren steken alleen, knotsen en bijlen slaan alleen. |
| **Aanval van een raidbaas** | Zie [raidbazen.md](raidbazen.md). |

**Een terrein** (een eigen regel voor een gebied): getallen in `TERREIN` (`src/spel/strijd/terrein.js`), wat het doet in `terreinwerk.js`, naam, uitleg en gebied in `src/data/terrein.js`, een icoon in `src/ui/pixel/terrein.js`, een vak in `TEKEN` (`src/schermen/gevecht/terrein.js`) en een regel in `scripts/check/terrein.js`. Meet daarna met `node scripts/afstellen.js <gebied>`.

## Progressie

| Wat | Recept |
|---|---|
| **Stat** | Regel in `STATS` (`spel/level.js`: naam, icoon, groep, tekst, `per(n)`, `mijlpalen`). |
| **Xp van een soort gevecht** | `xpUit` in `data/ervaring.js`. Een nieuw gebied: `nr` in zijn regels. |
| ⚖ **Move** | 1. Regel in `spel/vaardigheden/` (`openhand`, `wapenkunst`, `listen` of `spreuken`): `set`, `eis` (uit `VOORWAARDEN`), `anim: "move"`, `doe(m)`, `ai`; korte knopnaam: `kort`. 2. Zijn id in `MOVESETS` en een gebied in `BRONNEN` (`data/moves.js`): een reiziger verkoopt hem dan vanzelf. Moet iemand uit het verhaal hem leren: een regel in `data/moves/leermeesters.js`, en geef hem die move in `VERHAAL` (`data/vijandmoves.js`). 3. Eigen icoon in `ui/pixel/moves.js`. 4. Eigen beeld in `schermen/gevecht/animaties/move/` (de vier momenten staan boven `move.js`; tekenen op het `effectdoek`). `node scripts/check.js moves` zegt wat er mist, `node scripts/balans/stel.js <id>` meet hoe hard hij moet zijn. |
| ⚖ **Spreuk** | 1. Regel in de school van het gebied (`spel/vaardigheden/spreuken/`; de velden staan boven `bouw.js`), ook wat je erbij hoort als je hem leert, en het beeld ("vorm kleuren gebaar": `animaties/move/recepten.js`). 2. Icoon met zijn id in `ui/pixel/spreuken/`. 3. `node scripts/balans/stel.js <id>` meet hoe hard hij moet zijn. 4. `node scripts/check.js spreuken` (is hij echt anders?) en `npm run balans`. Iets wat nog geen spreuk doet: een effect of voorwaarde in `effecten.js`; een nieuwe vorm in `animaties/move/vormen/`. |
| **Moveset** | Regel in `MOVESETS`; het scherm Moves toont hem vanzelf. |
| **Kenmerk of voorwaarde** | Label in `KENMERKEN`; voorwaarde is een functie in `VOORWAARDEN`. |

**Een prestatie**: een regel in `PRESTATIES` (`src/data/prestaties.js`); is de stand niet uit de save te halen, dan ook een teller in `TELLERS`.

**Een reiziger**: een regel in `REIZIGERS` (`src/data/moves/reizigers.js`).

**Een klus op het prikbord**: een regel in `KLUSSEN` (`src/data/klussen.js`). `telt(uit, n, save)` kijkt alleen naar de uitkomst en de save van vóór het gevecht, want de server rekent hem ook uit (`telKlussen` in `src/spel/prikbord.js`).

## Wereld

| Wat | Recept |
|---|---|
| **Gebied** | Sjabloon: [wereld.md](wereld.md#het-sjabloon-gebied-4-en-verder). De stappen staan bovenin `data/gebieden.js`; de kaart binnen het gebied in `data/plaatsen.js`. Alleen alvast op de kaart: een plek met `later: true` en een pad (`data/kaart.js`). |
| **Plek op de kaart** | [Stappen](tocht.md#een-plek-erbij) in tocht.md. |
| **Iemand onderweg** | [Stappen](tocht.md#iemand-onderweg-erbij) in tocht.md. |
| **Tip voor een nieuwe speler** | Tekst in `LESSEN` (`data/lessen.js`), moment met `toonLes`: [tutorial](tutorial.md#een-tip-erbij). |
| **Aankomstscène** | `aankomst(ctx)` in het gebied (zie `gebied/noviomagus.js`). |
| **Verhaalregel of verkoper** | `data/verhaal.js` / `data/winkels.js`, plus een opname (`stemmen.json`), of zolang die er niet is een regel in `scripts/nog-inspreken.json` (`node scripts/stemmen.js` schrijft die). |
| **Iets dat gebeurt bij een zin** | Regel in het bestand van het gebied in `data/draaiboek/`: `"stukje van de zin": [{ ding: "struik", … }]`. Een nieuw ding: een functie in `kern/ruimte/stukken/` en een regel in `STUKKEN`. Zie [het draaiboek](wereld.md#het-draaiboek-wat-je-ziet-bij-een-zin). |
| **Het kampvuur van een gebied** | Regel in `VUURPLEK` (`data/vuurplek.js`): licht, zitplek en wat eromheen staat. De check vraagt er een voor elk gebied. |
| **Mensen die staan te kijken** | Regel in `PUBLIEK` (`data/publiek.js`) bij de naam van de tegenstander, `vrij` of `missie:<id>`. Alleen als er op die plek echt mensen zijn. |
| **Keuze na een gevecht** | Regel in `KEUZES` (`data/keuzes.js`). Na een uitdager van het woud of de arena speelt `zegNa` hem vanzelf af; in een eigen eindscène: `await maakKeuze(ctx, id)`. |
| **Missie** | Regel in `MISSIES` (`data/missies.js`); een eigen icoon in `ui/pixel/missies.js`, en een plek ervoor in `data/plaatsen.js`; hij verschijnt op de kaart zodra `open(save)` waar is. |
| **Gesprek, missie of kreet van een makker** | [Stappen](makkers.md#iets-erbij) in makkers.md. |
| **Gebouw in het clandorp** | Regel in `GEBOUWEN` en `BEGIN_DORP` (`data/clandorp.js`), een model in `spel/dorp/<naam>.js`, en `MODEL` en `PLEK` in `spel/dorp.js`; het bordje in `schermen/clan/beeld.js`. |
| **Clan van het spel zelf** | Regel in `NEPCLANS` (`data/nepclans.js`): level, naam, schild en minstens 15 namen. |
| **Situatie voor de ghost** | Regel in `SITUATIES` (`spel/speelstijl.js`); de eerste die klopt, telt. |
| **Raid** | Regel in `RAIDS` (`data/raids.js`), een eigen icoon (`ui/pixel/missies.js`), een plek op de kaart (`data/plaatsen/`), een kist met één vaste legende (`RAID` in `data/kisten/gebieden.js`) en die legende in `RAIDBUIT` (`data/items/legendes.js`). |
| **Spelmodus** | Regels in `data/modi/<modus>.regels.js` + `MODUS_REGELS` (geeft hij geld: `verwerk` door `metClan`), beeld in `data/modi/<modus>.js` + `MODI`. |
| ⚖ **Kracht in Overleven** | Regel in `KRACHTEN` (`data/modi/krachten.js`); `eens` als hij niet mag stapelen. |
| **Handeling** | Functie in `HANDELINGEN` (`spel/handelingen.js`) die alles controleert; in een scherm `handel(soort, args)`. Met toeval: ook in `LOOT`, en `await vraag(soort, args)`. |
| **Adres op de server** | Regel in `ROUTES` (`worker/api.js`). |
| **Veld dat de server bijhoudt** | In `GROOTBOEK` (`spel/grootboek.js`), beginwaarde in `vulAan` (`spel/winkel.js`). Mag het nooit uit de save komen: ook in `VAN_SERVER`. |
| **Ranglijst** | Zie [server.md](server.md#ranglijst). |

## UI

| Wat | Recept |
|---|---|
| **Scherm** | `registreer("naam", () => { const { wrap, stage, scherm, ui } = podium(bg); … vulMet(app(), wrap); })` en vul de zones. Zet hem in `scripts/ui/schermen.js`, en wat hij van de server krijgt in `scripts/ui/antwoorden.js`. |
| **Knop of afdeling** | `knop(tekst, f, { icoon, hoofd, sub })` in een zone; afdeling is een regel in `TABS` (`data/items.js`). Nieuw icoon: `ui/pixel.js`. |
| **Paneel** | `zijpaneel(scherm, { kant, titel, sluit })` + `P.vul(...)`; groot: `venster(scherm, titel, ...)`; even iets vragen: `menukaart(scherm, titel, ...)`. Wanneer welke: [lagen](ui.md#lagen-over-het-beeld). |
| **Iemand laten praten** | `const b = tekstballon(stage, [x, y])` met de punt boven zijn hoofd, dan `b.zeg(tekst)`. |
| **Eindscherm** | In een gebied of modus: `ctx.uitslag({ titel, r, sub, feest, knoppen })`; dat gebruikt `uitslagpaneel`. `r` is wat `verwerk()` teruggaf: een ding of kist daarin komt groot in beeld. Delen van `sub` scheid je met ` · `: elk een eigen regel. |
| **Nieuw onderdeel** | Bestaat het al, of lijkt het ergens op? Kijk in de galerij (`?demo&galerij`). Zo niet: een eigen map in `ui/onderdelen/` ([stappen](ui.md#een-nieuw-onderdeel)). |
| **Melding met een antwoord** | `melding({ naam, tekst, knoppen })`: een balkje boven elk scherm. |
| **Wat er nieuw is** | Alles waar een speler iets van merkt: één zin in de bovenste ronde van `data/nieuws.js`, of een nieuwe ronde als die al live staat. Spelers zien hem één keer op het titelscherm, en later onder Meer. Bekijken: `?demo&nieuws`. |
| **UI veranderd** | Aan het eind één keer `npm run ui`, bekijk `.ui/`, commit `scripts/ui/stempel.json` ([regels](ui.md#zo-blijft-het-heel)). |
| **Sneltoets** | `{ toets }` op de knop en een regel in `SNELTOETSEN`. |
