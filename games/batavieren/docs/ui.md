# UI

Alles staat **in het beeld**, ook op een telefoon: je strijder blijft altijd zichtbaar en niets staat eronder. Scrollen is het laatste redmiddel.

## Eén vaste indeling

Elk scherm op het podium heeft dezelfde zones, die `podium()` aanmaakt:

```
┌ ui.links: terug, titelbord, geld …                 ui.rechts: strijder, menu ☰ ┐
│ ui.paneel: paneel links of rechts van je strijder            ui.rail: afdelingen │
└ ui.onder: actiebalk met grote knoppen (wijkt als er een paneel open is)          ┘
```

```js
zet(ui.links, terugKnop(…), titelbord("ARMAMENTARIUM"), geld(save));
ui.rechts.prepend(knop("", f, { icoon: "gezicht" }));   // de menuknop staat er al
zet(ui.rail, rail(AFDELINGEN, actief, kies));
zet(ui.onder, knop("Kaart", f, { icoon: "kaart" }));
```

Alle maten komen uit een paar variabelen in `ui/ui.css` (`--knop`, `--pix`, `--tekst`, `--gat`, `--rand`) die meeschalen met de hoogte. Gebruik die in plaats van vaste pixels.

## Bouwstenen (`src/ui/`)

| Bestand | Inhoud |
|---|---|
| `onderdelen.js` | `indeling`, `zet`, `knop`, `terugKnop`, `titelbord`, `geld`, `chip`, `rail`, `tabs`, `keuzes`, `stalen`, `schakelaar`, `lijstrij`, `tegel`, `zijpaneel`, `venster`, `balk`, `zweef`, `bordje`, `filterknoppen`; op het podium ook `tekstballon` (wie praat; blijft naast een open zijpaneel) en `uitslagpaneel` (eindscherm van een gevecht: titel, beloning, xp-chips, knoppen; `vermijd` houdt de strijders vrij) |
| `pixel.js` | Alle pixel-iconen als lijstjes letters; een nieuw icoon is één regel, daarna werkt `icoon("naam")` overal |
| `stats.js` | Alle getallen in beeld: `itemStats`, `strijderStats` (▲▼ als je iets past), `uitrustingLijst`, `kernWaarde` |
| `strijder.js` | Het strijderscherm (`toonStrijder`) |
| `draaifiguur.js`, `draaitafel.js` | Ronddraaien van een strijder of los item (`buildItem` in `figuur.js`) |
| `kopbalk.js` | Houten balk bovenin voor schermen zonder podium |
| `hud.js` | De HUD in een gevecht (borden met hartjes in het woud, vaandels in de arena) |
| `pult.js` | Het gevechtspult staand |
| `ploeg.js` | Meer dan twee strijders: naam en leven boven iedereen, ring om je doelwit, beurtvolgorde, doelknoppen (`doelRij`) en kreten |

## Doelwit kiezen

Met meer dan één vijand kies je op vier manieren: tik op hem in het beeld, op zijn portret in de beurtvolgorde, op zijn knop bij de aanvallen, of Tab. Tik op een bondgenoot om te kiezen wie je dekt of helpt. De figuren zelf vangen geen tikken (`pointer-events: none`): het podium zoekt de dichtstbijzijnde strijder.

## Telefoon

- **App-modus** (`kern/app.js`): geen kop, het spel vult het scherm, de eerste tik zet volledig scherm aan (Android). iPhone: op het beginscherm zetten (`manifest.webmanifest`, `display: fullscreen`).
- **Staand** (`html.staand`): bovenin een houten balk met de zones links en rechts, daaronder het beeld over de hele breedte, daaronder de bediening. Het podium meet via de lege zone `beeld` (`--balk-h`, `--beeld-h`, `--podium-h`). Van "NOVIOMAGUS · DE MARKT" staat alleen het deel vóór `·` in de balk.
- **Gevecht staand**: `podium(bg, { ui: false, balk, smal: 480 })` en het **pult**: levensbalken, publiek, lopen en rennen links, drie aanvallen als ronde knoppen rechts, onderin schoppen, verdedigen, uitdagen, rusten. HUD en pult worden samen gevoed (`samen()`), CSS toont de juiste: draaien midden in een gevecht kan.
- `.liggend` en `.alleenstaand` tonen iets alleen in één stand.

## Groot scherm

- Het spel vult het venster op 16:9; maten in `cqh` met een hoge bovengrens (`html:not(.app) .wrap`).
- Zijpanelen breder (50%, winkel 58%), skills in drie kolommen, in de winkel altijd naam, vergelijking en beschrijving, bij skills wat het volgende level oplevert.
- Tekst alleen voor een groot scherm: class `alleenruim`.
- `.verloop` (linksonder in een gevecht) houdt de laatste zeven gebeurtenissen bij; inklappen blijft bewaard (`batavieren-verloop`). Namen door `esc()`.

## Sneltoetsen

Alles kan met het toetsenbord (`kern/toetsen.js`).

- `knop(tekst, f, { toets: "k" })` (ook `tegel`, `lijstrij`, `bordje`). Meer toetsen: `"enter 1"`. `terugKnop` heeft ⌫; rail en filterknoppen krijgen 1, 2, 3 ….
- Een toets werkt alleen in het bovenste venster, voor een zichtbare knop die aan staat. `.voorrang` gaat voor.
- Toetsen voor een heel scherm: `schermToetsen({ arrowleft: f })`. Het gevecht: `TOETSEN` in `schermen/gevecht.js`; samen ook G (dekken), H (helpen) en C (kreten).
- **?** opent het overzicht (`SNELTOETSEN` in `kern/toetsen.js`): zet een nieuwe toets daar ook in.

## Lettertypes en iconen

- `--font-pix` (Press Start 2P: koppen, knoppen, bordjes) en `--font-tekst` (Pixelify Sans: alles wat je leest) in `src/style.css`, met OFL-licentie in `public/fonts`.
- Actiebalk van het kamp en de rail hebben alleen iconen; de naam staat in de tooltip (`knop("", …, { icoon, titel })`).
- Titelscherm: logo met lint, je strijder tegenover je volgende tegenstander, één grote startknop.
