# UI

Alles staat **in het beeld**, ook op een telefoon: je strijder blijft altijd zichtbaar en niets staat eronder. Scrollen is het laatste redmiddel.

## Eén vaste indeling

Elk scherm op het podium heeft dezelfde zones, die `podium()` aanmaakt:

```
┌ ui.links: terug, titelbord, geld …                 ui.rechts: samen, menu ☰    ┐
│ ui.paneel: paneel links of rechts van je strijder            ui.rail: afdelingen │
└ ui.onder: actiebalk met grote knoppen (wijkt als er een paneel open is)          ┘
```

```js
zet(ui.links, terugKnop(…), titelbord("ARMAMENTARIUM"), geld(save));
ui.rechts.prepend(knop("Samen", f, { icoon: "vrienden", stapel: true }));   // de menuknop staat er al
zet(ui.rail, rail(AFDELINGEN, actief, kies));
zet(ui.onder, knop("Kaart", f, { icoon: "kaart", stapel: true }));
```

Alle maten komen uit een paar variabelen in `ui/css/maten.css` (`--knop`, `--pix`, `--tekst`, `--gat`, `--rand`) die meeschalen met de hoogte. Gebruik die in plaats van vaste pixels.

## Zo blijft het heel

| Regel | Wie let erop |
|---|---|
| Alles wat je kunt aantikken komt uit `ui/onderdelen.js` (de basis is `drukknop`) | `check.js ui` |
| Een onderdeel bouw je niet na: zijn klassen zet alleen zijn eigen map op een element. Past het net niet, geef het dan een optie erbij | `check.js ui` |
| Iets over het beeld heen (venster, menu, paneel) staat op `overlaag`; Esc, tabellen en hoge `z-index` staan nergens anders | `check.js ui` |
| Inhoud zetten met `el()` en `vulMet()` (`kern/dom.js`): `null` en `false` vallen weg, lijsten mogen genest. Nooit `innerHTML` of `replaceChildren`; tekst met `<b>` of een `px()`-plaatje gaat door `opmaak()`, namen eerst door `esc()` | `check.js ui` |
| Elke klasse heeft één eigenaar: één css-bestand | `check.js ui` |
| Elk onderdeel heeft een eigen map met code, opmaak, voorbeeld en README, en alles wat het exporteert staat in allebei | `check.js ui` |
| Een bestand is hoogstens 200 regels en 14 kB | `check.js bestanden` |
| Elk scherm ziet er goed uit op computer, telefoon liggend, staand en heel klein; een gevecht ook op een hoge telefoon | `npm run ui` |

**UI aangeraakt? Bekijk tussendoor alleen die schermen** (`npm run ui -- tas,kamp staand`), **en draai aan het eind één keer `npm run ui`** (±7 minuten; is er niets veranderd, dan is hij meteen klaar) en commit `scripts/ui/stempel.json`. Hij opent alle schermen uit `scripts/ui/schermen.js` (de gevechten staan in `schermen/gevechten.js`) in een echte browser en zoekt naar fouten in de code, "null" in beeld, tekst die afbreekt, uitsteekt of te klein is, knoppen die buiten beeld of achter iets anders liggen, en borden in een gevecht die over elkaar vallen. Een scherm dat niet op tijd opent, krijgt aan het eind één nieuwe kans zonder drukte ernaast. Het spel loopt daarbij tien keer zo snel en tekent minder beelden (`scripts/ui/klok.js`), en de telefoons rechtop delen één bezoek (`scripts/ui/bekijk.js`). Zonder verse stempel is `check.js ui` rood. Plaatjes staan daarna in `.ui/`: kijk er zelf ook naar.

Nieuw scherm of paneel: zet het in `scripts/ui/schermen.js`; vraagt het iets aan de server, dan een antwoord in `scripts/ui/antwoorden.js`. Een bug die `npm run ui` niet zag: leer hem die eerst (`scripts/ui/keur.js`), los hem dan op.

## Onderdelen (`src/ui/onderdelen/`)

Wat zoek je? Kijk in de galerij hoe het eruitziet (`?demo&galerij`, of één: `?demo&galerij=knop`) en lees de README in de map. Schermen importeren alles uit `ui/onderdelen.js`.

| Groep | Onderdelen |
|---|---|
| Knoppen | `knop` (ook `terugKnop`, `overslaanKnop`, `linkknop`, en `drukknop` als basis), `menuknop`, `tegel` (ook `plekken`) |
| Kiezen en instellen | `keuzes` (ook `tabs`, `stalen`), `filterknoppen`, `rail`, `schakelaar`, `stapper`, `invoer`, `instelrij`, `bladzijden` |
| Laten zien hoe het staat | `titelbord`, `geld`, `levenshart` (je leven als hartje naast je geld), `chip`, `balk`, `meter` (blijft bijwerken), `levelbalk`, `volksmeter` (Germaan of Romein), `stattabel`, `statusregel`, `sterren`, `krachtmeting` (twee partijen en hun stand), `oordeel` (één uitspraak met de paar dingen die tellen) |
| Een ding | `itemplaatje`, `kistbeeld` (een schatkist), `smeedstuk` (een ding bij de smid, met hamer en wat er beter werd), `vak` (tas), `waar` (winkel), `detail` (het gekozen ding), `wapenschild` (het schild van een clan) |
| Lijsten en tekst | `kaartje`, `lijstrij`, `kader` (ook `plakvoet`), `raster`, `tekst` |
| Panelen en lagen | `zijpaneel`, `overlaag` (de basis), `venster`, `menukaart`, `melding`, `wijzer` (een tip bij een knop), `uitslagpaneel` |
| Een gesprek | `tekstwolk`, `wolken` |
| Op het podium | `indeling` (de zones zelf), `bordje`, `tekstballon`, `kopballon`, `zweef`, `deeltjes`, `omroep`, `verteller`, `spraak` (tekst die je hoort in plaats van leest), `naamkaart`, `doek`, `vaandels` (de namen aan het begin van een gevecht), `overgang` (van scherm naar scherm) |

### Een nieuw onderdeel

1. Lijkt het op iets in de tabel? Geef dat een optie erbij. Alleen iets wat echt anders is, wordt nieuw.
2. Maak `src/ui/onderdelen/<naam>/` met `<naam>.js`, `<naam>.css`, `voorbeeld.js` (elke stand, ook met een te lange tekst) en `README.md` (waarvoor, een voorbeeld, wanneer je iets anders neemt).
3. Zet het in `ui/onderdelen.js` en `ui/css/index.css`. `node scripts/check.js ui` zegt wat je vergat.

Een onderdeel kent geen scherm en geen save: wat het laat zien, geef je mee.

### Lagen over het beeld

`overlaag(ouder, { klas, buiten })` regelt wat elke laag nodig heeft: Esc sluit alleen de bovenste, tikken gaan niet door, sneltoetsen werken alleen in de bovenste, en bij een ander scherm is hij weg. Kies er een die erop staat:

| | |
|---|---|
| Even iets vragen of instellen | `menukaart` |
| Veel laten zien | `venster` |
| Een hele pagina over elk scherm | `registreerPaneel` en `paneel` (`kern/panelen.js`) |
| Iets melden terwijl het spel doorgaat | `melding` |
| Uitleggen wat een knop doet, één keer | een les ([tutorial](tutorial.md)) |

Hoe hoog een laag ligt: `--z-venster`, `--z-menu`, `--z-paneel`, `--z-melding` in `css/basis.css`.

### Lange lijsten

Een lijst die met de inhoud meegroeit (winkel, tas) gaat door `bladzijden`: zo blijft het gekozen ding in beeld en het spel vlot, ook met honderden spullen. Uitproberen: `?demo=2&winkel=noviomagus:smid&sterk&veel`.

## De rest van `src/ui/`

| Bestand | Inhoud |
|---|---|
| `css/` | De basis, de maten en wat bij één scherm hoort; `css/index.css` bepaalt de volgorde. Regels voor een kleiner scherm staan bij het ding zelf |
| `pixel.js` | Alle pixel-iconen als lijstjes letters; een nieuw icoon is één regel, daarna werkt `icoon("naam")` overal |
| `stats.js` | Alle getallen in beeld: `itemStats`, `strijderStats` (▲▼ als je iets past), `uitrustingLijst`, `kernWaarde`, `verschil` (▲▼ met iets anders aan), `eisChip`, `eerstTekst` |
| `stats/weegt.js` | De + of − op een ding in je tas: word je er als geheel beter van (`weger`)? Een schatting, de getallen staan bij Details |
| `strijder.js` | Details: al je getallen, punten, moves en spullen (`toonStrijder`) |
| `sleepdraai.js` | Je strijder op het podium ronddraaien door te slepen |
| `training.js` | Punten verdelen in het kamp |
| `vergelijk.js` | De ontmoeting: `verschillen` (de grootste verschillen, voor het `oordeel`) en `vergelijk` (al zijn getallen naast die van jou, achter Alle getallen) |
| `sleepbaar.js` | Iets op het podium dat je zelf verplaatst (de schadeteller bij de stropop); de plek blijft bewaard per apparaat, staand en liggend apart |
| `telop.js` | Een getal dat oploopt (`telOp`); muntjes die naar je geld vliegen: `muntjes` bij het onderdeel `geld` |
| `vlieg.js` | Een plaatje vliegt van de ene plek naar de andere (wat je aantrekt) |
| `draaifiguur.js`, `draaitafel.js` | Ronddraaien van een strijder of los item (`buildItem` in `figuur.js`) |
| `kopbalk.js` | Houten balk bovenin voor schermen zonder podium |
| `hud.js`, `hud/` | De HUD in een gevecht. In `hud/` elk stuk apart, met zijn css ernaast: `naambord` (naam en leven boven iedereen), `beurtrij`, `doelrij`, `kreten`, `verloop`, `veld` (het venster met alles wat er gebeurde), `schadeteller` (bij de stropop), en `tekens`, `mikken`, `keuzes` |
| `pult.js` | Het gevechtspult staand |

## Tempo

Wachten en bewegen in een gevecht loopt via `wait` en `tween` (`kern/dom.js`), en die delen door `tempo()`. `schermen/gevecht/tempo.js` zet het op 2 zolang er beelden lopen (`opTempo`), nooit terwijl je kiest. Gebruik dus geen losse `setTimeout` in een animatie. De keuze blijft bewaard (instelling `vlug`).

## De camera

Slepen over het beeld draait om het gevecht heen, dubbeltikken zet hem recht (niet met een ploeg: daar kies je met tikken). De knop AUTO/ZELF onder het tempo laat hem vanzelf draaien. Borden, balkjes en getallen draaien niet mee: ze hangen aan een punt in de ruimte (`B.ruimte.boven`, `anker`) en blijven recht en leesbaar.

## Doelwit kiezen

Met meer dan één vijand kies je op vier manieren: tik op hem in het beeld, op zijn portret in de beurtvolgorde, op zijn knop bij de aanvallen, of Tab. Tik op een bondgenoot om te kiezen wie je dekt of helpt. De figuren zelf vangen geen tikken (`pointer-events: none`): het podium zoekt de dichtstbijzijnde strijder.

## Telefoon

- **App-modus** (`kern/app.js`): geen kop, het spel vult het scherm, de eerste tik zet volledig scherm aan (Android). iPhone: op het beginscherm zetten (`manifest.webmanifest`, `display: fullscreen`).
- **Staand** (`html.staand`): bovenin een houten balk met de zones links en rechts, daaronder het beeld over de hele breedte, daaronder de bediening. Het podium meet via de lege zone `beeld` (`--balk-h`, `--beeld-h`, `--podium-h`). Van "NOVIOMAGUS · DE MARKT" staat alleen het deel vóór `·` in de balk.
- **Gevecht staand**: `podium(bg, { ui: false, balk, smal: 480 })` en het **pult**: levensbalken met wat er met je is (WOEDE, MANK, GIF), publiek met daarnaast de knop **Het veld**, lopen en rennen links, drie aanvallen als ronde knoppen rechts, onderin schoppen, verdedigen, uitdagen, rusten. Sta je te ver weg, dan staat dat er één keer: lopen wordt groot en goud, de aanvallen klein (`.ver`). Na afloop krijgt de uitslag het hele pult (`uitslagdeel`). HUD en pult worden samen gevoed (`samen()`), CSS toont de juiste: draaien midden in een gevecht kan.
- **Het pult past altijd**, daar scrol je nooit. `pas()` in `pult.js` meet het: te veel knoppen, dan `.krap`, dan `.krapst`, en als het dan nog niet past wordt het beeld lager (`pultRuimte` in `kern/podium.js`). Gebruik hier dus geen schermhoogtes.
- Staand in een ploeg staat jouw leven alleen op het pult; de borden boven de anderen zijn groter en zoeken een vrije plek (`naambord.js`).
- Kamp staand: één rij, met Op pad links en breder (`klas: "breed"`). Vrienden, Clan, Raids en Ranglijst staan in het menu (`samenMenu` in `kamp/samen.js`), met een stip op de menuknop als er iets wacht.
- `alleenStaand(e)` toont iets alleen rechtop, de klasse `.liggend` alleen liggend.

## Kamp en Strijder: rustig houden

- Onderin het kamp staan hoogstens vier knoppen: Op pad, Prikbord, Makkers en Strijder. De weg vooruit (Op pad, op de gebiedskaart Wereld) staat altijd links, Strijder altijd rechts. De herberg is een bordje in het kamp (staand een tegel), met een stip als je gewond bent. Komt er iets bij, zet het dan op een plek die er al is:
  - over **jezelf** (level, moves, spullen, uiterlijk): het scherm **Strijder** (`schermen/strijder.js`);
  - met **andere spelers**: de knop **Samen** rechtsboven (`kamp/samen.js`);
  - **oefenen**: het bord Training, met de tabs Training en Oefenpop.
- Op Strijder staat alleen wat je steeds wilt zien. De rest zit achter een tik: je level (`strijder/levelkaart.js`), een move (`strijder/movekaart.js`), het kistje (Spullen) en **Details** (alle getallen).
- Wat geen eigen knop meer heeft, houdt in het kamp zijn sneltoets (`schermToetsen` in `kamp.js`).

## Groot scherm

- Het spel vult het venster op 16:9; maten in `cqh` met een hoge bovengrens (`html:not(.app) .wrap`).
- Zijpanelen breder (50%, tas 52%), stats in drie kolommen, in de winkel altijd naam, vergelijking en beschrijving, bij stats de mijlpalen die je hebt.
- Tekst alleen voor een groot scherm: class `alleenruim`.
- `.verloop` (linksonder in een gevecht) houdt de laatste zeven gebeurtenissen bij; inklappen blijft bewaard (`batavieren-verloop`). Namen door `esc()`.

## Het veld

De knop **Het veld** op het pult (met de laatste gebeurtenis erin), **≡ VELD** op het beeld of de toets L opent een venster met twee tabbladen: het verloop per beurt, met de schade erbij, en hoe iedereen ervoor staat (`toestanden` in `hud/tekens.js`), met het terrein en het publiek. Een nieuwe toestand: een regel in `toestanden`. Een nieuwe gebeurtenis: een regel in `regelVan` (`schermen/gevecht/verloop.js`).

## Sneltoetsen

Alles kan met het toetsenbord (`kern/toetsen.js`).

- `knop(tekst, f, { toets: "k" })` (ook `tegel`, `lijstrij`, `bordje`). Meer toetsen: `"enter 1"`. `terugKnop` heeft ⌫; rail en filterknoppen krijgen 1, 2, 3 ….
- Een toets werkt alleen in het bovenste venster, voor een zichtbare knop die aan staat. `.voorrang` gaat voor.
- Toetsen voor een heel scherm: `schermToetsen({ arrowleft: f })`. Het gevecht: `TOETSEN` in `schermen/gevecht/besturing.js`; samen ook G (dekken), H (helpen) en C (kreten). De camera: `,` en `.` draaien, O zet hem op AUTO of ZELF (tijdens een verhaal is O Overslaan).
- **?** opent het overzicht (`SNELTOETSEN` in `kern/toetsen.js`): zet een nieuwe toets daar ook in.

## Lettertypes en iconen

- `--font-pix` (Press Start 2P: koppen, knoppen, bordjes) en `--font-tekst` (Pixelify Sans: alles wat je leest) in `src/ui/css/basis.css`, met OFL-licentie in `public/fonts`. Cijfers komen in allebei uit Jersey 20 (`unicode-range`): daar lijkt een 2 niet op een 8.
- Elke knop heeft een naam in beeld, ook in de actiebalk, de rail en de filterknoppen: `knop("Kaart", f, { icoon, stapel: true })` zet het icoon erboven. Alleen het ✕ van een venster is een los icoon; `scripts/check.js ui` houdt de rest tegen.
- Titelscherm: logo met lint, je strijder tegenover je volgende tegenstander, één grote startknop.
