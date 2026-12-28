# Progressie

Geen klassen: je strijder heeft één **level**, elk level geeft een **punt**, en met punten kies je zelf waar je beter in wordt. Wat je draagt maakt bepaalde acties ook beter.

## Level en ervaring

- `save.ervaring` is alle xp samen; `levelVan` (`spel/level.js`) maakt er een level van (1 tot 100). Van level L naar L + 1: `100 · L`.
- Hoeveel een gevecht geeft, staat in `data/ervaring.js` (`xpUit`). Het spel en de server rekenen hetzelfde. Roep het aan **vóór** `verwerk()`. Het oefenveld van je clan doet er 1 tot 10% bij (`clanXp`), behalve bij een tweegevecht en de eerste keer een verhaalgevecht.
- Het level staat op de ranglijst, in het kamp en bij je strijder.

### Het tempo

Gebied `nr` (1 tot 10) is goed voor tien levels: gebied 2 brengt je tot level 20. Zoveel gewonnen gewone gevechten kost een level:

`24 · 1,36^(level − 10 · nr)`, en minstens 1,2

| Level in gebied 2 | 11 | 13 | 15 | 17 | 20 | 22 | 25 |
|---|---|---|---|---|---|---|---|
| Gevechten | 1,5 | 2,8 | 5 | 10 | 24 (± een uur) | 44 | 112 |

In gebied 3 kost level 20 er maar 1,2: doorgaan loont dus altijd meer dan blijven hangen.

| Gevecht | Waard |
|---|---|
| Verhaal, eerste keer | 1,25 level (alleen het verhaal: ± 5 levels per gebied) |
| Vrij spel, verhaal opnieuw | 1 gewoon gevecht |
| Missie | 2,5, daarna 1,5 |
| Overleven | 0,83 bij golf 1, oplopend tot 1,5 |
| Raid | 3, daarna 2 |
| Tweegevecht | 0,75 × hoeveel leven van de ander eraf is |
| Clanoorlog | 2 (in het verste gebied waar je bent) |
| Hinderlaag | 0,6 (`HINDERLAAG.xp` in `data/hinderlaag.js`) |
| Stropop | niets |
| Verloren | hoogstens 40%, naar hoeveel leven van de vijand eraf is |
| Opgegeven | niets |

## Punten

`STATS` in `spel/level.js`, hoogstens 25 punten per stat. Elk punt doet hetzelfde; op 5, 10, 15, 20 en 25 komt er een mijlpaal (★) bij.

| Groep | Stat | Per punt |
|---|---|---|
| Strijd | aanval | +1% raakkans |
| | kracht | +1 kracht |
| | verdediging | blokken: 1% minder schade erdoor |
| Lijf en adem | gezondheid | +8 leven |
| | behendigheid | +1 (raken en ontwijken) |
| | uithouding | +5 uithouding, rennen 1% goedkoper |
| | pantserdracht | pantser slijt 2% minder, in zwaar pantser rennen 1% goedkoper |
| Kunsten | wapenkunst | vaardigheden van je wapen en moves (geen spreuken) +2% schade, 1% goedkoper |
| Kunsten | spreukkunst | +2 spreukkracht: spreuken 2% sterker, ook gif en genezen. Mijlpalen voor alle moves: bij 5 begin je met 2 bezieling, bij 10 en 20 een move meer mee, bij 15 is je balk 4 in plaats van 5, bij 25 +10 spreukkracht |
| | vechtkunst | schop +3%, moves en blote handen +2% |
| | charisma | +1 charisma |

Verdelen doe je in het kamp. Snel: bij **Strijder** tik je op je level (`schermen/strijder/levelkaart.js`), alleen punten erbij. Met uitleg, mijlpalen en opnieuw verdelen: bij **Training** (`ui/training.js`), met − en + een voorstel en daarna bevestigen. Het is één handeling, `verdeel` (`spel/handelingen.js`), met de hele nieuwe verdeling.

## Soulpoints en respec

- `save.soul = { n, t }`: elke 2 uur komt er een bij (12 per dag), je bewaart er hoogstens 10. Een nieuwe strijder begint met 10. `soulStand` rekent uit hoeveel je er nu hebt; de server gebruikt zijn eigen klok.
- Punten erbij zetten is gratis. Ergens punten weghalen is een **respec**: 2 Soulpoints, en je verdeelt alles opnieuw.
- Uitrusting waar je na een respec te weinig punten voor hebt, gaat uit (je houdt hem wel).
- **Doodgaan op je tocht** kost er een. Heb je er geen, dan kost het een kwart van je geld ([de tocht](tocht.md)).
- Iets nieuws dat Soulpoints kost: `geefUit(save, hoeveel, nu)` in een handeling. Bedenk dat ze ook je vangnet zijn bij doodgaan.

## Eisen op uitrusting

`eis: { pantserdracht: 3 }` op een item: kopen en aantrekken pas met zoveel punten in die stat (`koop` en `draag` in `spel/handelingen.js`, dus ook op de server). Wat je al aanhebt, houd je aan tot je een respec doet.

## Oude saves

Vroeger had elke skill een eigen level. `vulLevel` (in `vulAan`, dus ook op de server) zet een oude save om: je level volgt uit je gewonnen verhaalgevechten (`beginXp`, 1,25 level per gevecht), je oude skills vervallen en al je punten zijn vrij. De server rekent dit uit zijn eigen grootboek, niet uit de save van de speler.

## Kenmerken en aanpassingen

- **Kenmerken** (`spel/kenmerken.js`): labels op acties (`ACTIE_KENMERKEN`: aanval, snel, zwaar, schop, lopen, ren, verdedig, rust, publiek, vaardigheid) en op vaardigheden.
- **Aanpassingen** op items en stats:

  | Vorm | Betekent |
  |---|---|
  | `{ kenmerk, kost }` | × uithouding |
  | `{ kenmerk, kans }` | + trefkans |
  | `{ kenmerk, schade }` | × schade |
  | `{ stat, plus }` | + stat |
  | `voorwaarde` | alleen als (`VOORWAARDEN`: zonderSchild, lichtGekleed, zwaarGepantserd …) |

- `vechtwaarden` bouwt ze in `strijder.aanp`; de motor vraagt alleen `kostVan`, `kansErbij` en `schadeMaal`. Zo werken laarzen, een lorica of een mouwloze tuniek zonder dat de motor items kent.

## Moves

Bijzondere aanvallen en spreuken die je onderweg leert, naast de vaardigheid van je wapen. Het zijn er 114, waarvan honderd spreuken, in vier sets (`MOVESETS` in `data/moves.js`; de moves zelf in `spel/vaardigheden/`):

| Set | Moves | Vraagt van je uitrusting |
|---|---|---|
| Wapenkunsten | Speerdans, Bloedhaal, Aardbeving, Bijlworp | elk een eigen soort wapen |
| Krijgslisten | Schildstoot, Stormram, Schaduwsprong, Regen uit de lucht, Berserkergang | een schild, twee zware stukken, juist geen schild, een afstandswapen, licht gekleed |
| Spreuken | honderd, in tien scholen (hieronder) | elk iets anders: een sieraad, een mantel, een helm of juist niet, een soort wapen, licht of zwaar pantser (in zwaar pantser zijn ze 30% duurder) |
| De open hand | Handpalmstoot, Wervelschop, Drukpunt, Vuistenregen, IJzeren adem | licht gekleed, en het best met blote handen |

### De tien spreukenscholen

Elk gebied heeft zijn eigen school (`SCHOLEN` in `data/moves/spreuken.js`): het Woud (beesten), Noviomagus (vuur), Castellum (ijzer), de Venen (gif), het Dorp (geesten), de Kust (storm), het Hoogland (winter), over de Rijn (runen), Colonia (zon) en Vetera (schaduw).

- **Een spreuk is een recept**: een regel data in `spel/vaardigheden/spreuken/` met wie hij raakt, wat er dan gebeurt, wanneer hij harder slaat en welk beeld erbij hoort. `bouw.js` maakt er een vaardigheid van en schrijft zelf op wat hij doet. De zeven oudste zijn met de hand gemaakt (`spreuken.js`).
- **Honderd keer anders**: `node scripts/check.js spreuken` weigert twee spreuken met dezelfde werking (los van de getallen), hetzelfde icoon of hetzelfde beeld.
- **Even sterk**: hoe hard een move of spreuk is, staat in `kracht.js`, en dat vult `node scripts/balans/stel.js` in door te meten.
- **Nieuwe gevolgen**: bevroren en vervloekt (zoals gif), stil (een paar beurten geen vaardigheden), naar je toe trekken, en kracht (je volgende rake klap is veel harder).

### Hoe het werkt

- **Je troef in het gevecht**: een move kan pas als je bezield bent, door raak te slaan: een of twee keer per gevecht ([gevecht](gevecht.md#wapens-en-pantser)).
- **Leren van een tegenstander**: negentien mensen uit het verhaal, één of twee per gebied, leren je iets (`data/moves/leermeesters.js`). Je leert de move alleen als hij hem in dat gevecht **tegen je gebruikte** en jij won. Je allereerste move leer je altijd: meestal de Schildstoot, van Lucius in het Woud. Op de gebiedskaart staat bij wie je nog iets kunt leren. Liet hij hem niet zien, dan zegt het eindscherm dat, en vecht je later nog eens tegen hem.
- **Kopen van een reiziger**: alle andere moves. Vanaf de eerste overwinning in Noviomagus zit er steeds in één kamp een vreemde met één move te koop (`spel/reiziger.js`). Na vijftien reizen is het iemand anders, ergens anders. De prijs is vijf keer een vrij gevecht in je nieuwste gebied. Wie, waar en wat volgt uit je tocht: opnieuw laden helpt niet.
- **Een eigen level**: elke move begint op level 1 en gaat tot 10, door hem te gebruiken (`STAPPEN` in `spel/moves.js`: 3 keer voor level 2, 65 keer voor level 10). Elk level geeft 3% meer kracht en 2% minder kosten. Per gevecht tellen hoogstens twee keer: een gevecht rekken helpt niet.
- **Kiezen**: je neemt er twee mee (`MAX_GEKOZEN`), met spreukkunst drie of vier (`plekken(save)` in `spel/moves.js`), en kiest zelf; een respec die plekken kost, laat de laatste vallen; een nieuwe move gaat nooit vanzelf mee. Het scherm Moves (`schermen/moves.js`) toont bovenaan in één keer alles wat je kent, met het level. Daaronder staat wat er nog te leren is.
- **Uitrusting**: elke move heeft een `eis` (`VOORWAARDEN`). Past hij niet bij wat je draagt, dan doet hij niet mee (`vechtwaarden`), maar hij blijft gekozen. Wissel je van wapen, dan komt hij terug.
- **Uniek en in balans**: elke move doet iets wat geen andere doet. `npm run balans -- --moves` meet elke move en veertien combinaties tegen dezelfde strijder zonder moves, en `--combis` zoekt zelf de sterkste twee ([rapport, hoofdstuk 10 en 11](balans/rapport.md)).
- **Set**: zolang je een move uit een set meeneemt, gelden de `aanpassingen` van die set.
- **Eerlijk**: `save.moves = { geleerd, gekozen, gebruikt, reiziger }` staat in het grootboek en verandert alleen door een gevecht (`telMoves`) of een handeling. Wie al moves kende voordat ze zeldzaam werden, houdt ze.

Uitproberen: `?demo=2&pop&aan=torques&moves=vuurbal` (op de oefenpop), `?demo=2&kamp&moves&mv&geoefend` (het scherm, alles geleerd, met levels), `?demo=2&kamp&reiziger=vuurbal` (een reiziger in dit kamp). Controle: `node scripts/check.js moveleren`.

## Het prikbord

In elk kamp, zodra het Woud uit is (`src/spel/prikbord.js`, klussen in `src/data/klussen.js`):

- **Elke dag drie klussen**, voor iedereen dezelfde: vaak winnen, op een bepaalde manier winnen, en winnen in een gebied waar je al mag komen (zo zie je de andere vechtregels ook weer). Elk is anderhalve vrije overwinning in goud waard. Ze tellen vanzelf en je hoeft niets op te halen.
- **Alle drie af**: een kist van het gebied waar je bent. Elke zevende volle dag twee. Die dagen hoeven niet achter elkaar: een dag overslaan kost nooit iets.
- **De baas van de week** (maandag wisselt hij): de eerste overwinning op die raidbaas geeft een tweede kist van hem.

De dag begint om middernacht (wintertijd). De telling staat in het grootboek; de server gebruikt zijn eigen klok.

## Prestaties en titels

Achttien prestaties (`data/prestaties.js`), te vinden bij het prikbord. Haal je er een op (handeling `prestatie`), dan krijg je twee keer een vrij gevecht aan geld en een titel, zoals de Ongeraakte. Je kiest zelf welke titel je draagt (handeling `titel`); anderen zien hem op de ranglijst. Zonder keuze heet je naar je daden in het verhaal. De stand volgt uit de save of uit een teller in `save.prestaties.tel` (`TELLERS`, na elk gevecht bijgewerkt).

## Nieuw spel+

Heb je Vetera uit, dan kun je in elk kamp bij het prikbord het verhaal opnieuw beginnen (handeling `opnieuw`, `spel/opnieuw.js`).

- **Je houdt** je level, spullen, geld, moves met hun levels, prestaties en aandenkens. **Opnieuw** gaan het verhaal, je keuzes, de missies, je vete en de band met je makkers.
- **Zwaarder**: iedereen in het verhaal, vrij spel, missies en hinderlagen is zo sterk als in Vetera (`voorRonde` in `data/ronde.js`), en elke ronde daarna nog sterker (`ERBIJ`). Raids, tweegevechten, Overleven en clanoorlogen veranderen niet.
- **Meer loon**: geld alsof je in Vetera vecht, en van elke gebiedsbaas ook een kist van Vetera.

Uitproberen: `?demo&ver=vetera:4&kamp=vetera&roem` en `&ronde=1`. Controle: `node scripts/check.js ronde`.
