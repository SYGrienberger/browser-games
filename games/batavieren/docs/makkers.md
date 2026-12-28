# Je makkers

Na Castellum heb je er altijd drie: een Romein (Titus of Felix), Decimus, en een Germaan (Gerulf, Tammo of Ebbo). Wie je krijgt, volgt uit je keuzes ([VERHAAL.md](../VERHAAL.md), hoofdstuk 5). Je vindt ze in elk kamp onder de knop **Makkers**: dan ga je bij het kampvuur zitten.

## Het kampvuur

`ga("vuur")` (`schermen/vuur.js`) is een eigen scherm in 3D: jullie zitten met zijn vieren om het vuur, met de spullen van dat gebied eromheen.

| Wat | Waar |
|---|---|
| Wie waar zit, de camera, en wie er beweegt als hij praat | `schermen/vuur/kring.js` |
| Hoe laat het is, waarop je zit en wat er staat, per gebied | `data/vuurplek.js` |
| Wat er gezegd wordt, en jouw antwoord | `schermen/vuur/gesprek.js` |
| De kaart van één makker | `schermen/vuur/makker.js` |
| Hoe ze zich aan je voorstellen, de eerste keer | `data/kennismaking.js`, `schermen/vuur/gesprek.js` |

Alles wordt **uitgesproken**. De tekst staat er alleen bij als er geen opname is, het geluid uit staat, of je zelf **Tekst bij stemmen** aanzet.

## Jullie band

De band is één getal per makker en staat nergens los: `banden()` in `data/mening.js` rekent hem uit je keuzes en uit `save.band`.

| Wat | Band |
|---|---|
| Je keuzes in het verhaal | -3 tot +3 (`meningen`) |
| Een antwoord bij het vuur; op de knop staat voor wie het telt | +1 |
| Iemand gelijk geven als er twee praten | +1 voor hem |
| Hem verslaan met armpje drukken, in hoogstens twee gebieden (`ARM_TELT`) | +1 |
| Een missie van hem | +1 |

| Band | Wat het doet |
|---|---|
| -3 of lager | Hij zegt niets meer |
| onder 0 | Hij loopt niet met je mee, en in Vetera vecht hij niet mee (Titus wel, altijd) |
| 3, 6 en 9 | Zijn volgende missie gaat open (`NODIG` in `data/verhaallijnen.js`) |
| 3 of hoger | Vecht hij zelf mee, dan heeft hij 2 kracht extra |

## Wat je met ze doet

| Wat | Hoe het werkt | Waar |
|---|---|---|
| **Praten** | Vanaf gebied 4, na twee gevechten, heeft elke makker per gebied één vraag. Later komt hij op je antwoord terug (`terug`) | `data/gesprekken/`, `schermen/vuur/gesprek.js` |
| **Twee samen** | Na drie gevechten praten er twee met elkaar, en jij kiest wie gelijk heeft | `data/gesprekken/onderling.js` |
| **Meelopen** | Eén makker loopt mee. Hij helpt je één keer per gevecht. Dat kost je beurt, dus zijn hulp moet meer waard zijn dan een beurt: de check meet dat na | `spel/strijd/hulp.js` |
| **Zijn verhaal** | Drie missies per makker, zo zwaar als het gebied van je kamp. Na de derde krijg je zijn aandenken | `data/verhaallijnen/`, `data/modi/makker.regels.js` |
| **Aandenken** | Een klein voordeel. Je draagt er één tegelijk, en je houdt ze ook in een volgende ronde | `aandenken` in zijn verhaallijn |
| **Armpje drukken** | Hij verraadt elke zet vooraf. Wie zijn tekens leert, wint. Eén potje per makker per reis (`magArm`) | `spel/kampspel.js` |
| **Dobbelen** | Om geld, één potje per reis. Ieder speelt op zijn eigen manier | `spel/kampspel.js` |
| **Roepen** | Wat hij roept in een gevecht, in het kamp en onderweg. Verandert niets aan het spel | `data/kreten.js` |

Alles gaat via handelingen (`praat`, `samen`, `mee`, `aandenken`, `arm`, `dobbel`), dus de server rekent het na. Ook de dobbelstenen volgen uit de save: opnieuw laden geeft geen andere worp.

## Iets erbij

- **Een vraag bij het vuur**: `vraagt(vraag, a, b, terug)` in `data/gesprekken/<wie>.js`, onder het gebied.
- **Een missie of aandenken**: een regel in `delen` of `aandenken` in `data/verhaallijnen/<wie>.js`; de velden staan bovenin `data/verhaallijnen.js`. Een nieuw aandenken wil een icoon in `ui/pixel/aandenkens.js`.
- **Wat hij roept**: een regel in `KRETEN` (`data/kreten.js`).
- Daarna `node scripts/check.js makkers` (elke missie moet te winnen zijn), en `node scripts/stemmen.js` voor de nieuwe opnames. Tekst die helemaal tussen aanhalingstekens staat, is zijn eigen stem; de rest is voor de verteller.

## Uitproberen

`?demo&ver=kust:3&kamp=kust` met `&band=9` (goede vrienden), `&mee=decimus` (hij loopt mee), `&vuur=kust` in plaats van `&kamp` (meteen bij het vuur; met `&kennismaking` stellen ze zich voor), `&makker=titus:0` (meteen zijn eerste missie). Zie ook `src/demo.js`.
