# Architectuur

`src/main.js` start alleen het spel (`?demo` staat in `src/demo.js`). Schermen kennen elkaar alleen bij naam (`ga("kamp")`), dus er zijn geen kringverwijzingen.

```
src/
├─ kern/       wat elk scherm gebruikt (router, opslag, geluid, podium)
├─ spel/       regels en rekenwerk, zonder graphics: draait ook op de server
├─ data/       inhoud: gebieden, verhaal, items, tegenstanders, modi
├─ schermen/   titel, proloog, maker, kamp, strijder, winkel, uitrusting, kisten, reis, gebied, ontmoeting, gevecht,
│              raid, clan, vrienden, gesprek, ranglijst, meer, galerij
└─ ui/         bouwstenen voor schermen (zie ui.md)
worker/        de server (zie server.md)
scripts/       inhoud.js (snelle keuring), snel.js (tussendoor), check.js (alles), ui.js (schermen), balans.js
```

**Geen grote bestanden**: hoogstens 200 regels en 14 kB (`check.js bestanden`). Wordt `x.js` te groot, dan komen de stukken in een map `x/` ernaast en blijft `x.js` de ingang; wie hem gebruikt, merkt er niets van. Zo staan `spel/strijd/`, `spel/regels/`, `spel/balans/`, `ui/hud/`, `worker/raid/` en `scripts/*/` er al.

`node scripts/check.js` draait elk bestand in `scripts/check/` in een eigen proces (samen ±25 tellen, de eerste keer ruim een minuut). Eén onderwerp: `node scripts/check.js level`. Een nieuw onderwerp is een nieuw bestand.

## `src/kern/`

| Bestand | Rol |
|---|---|
| `schermen.js` | De router: `registreer(naam, open)`, `ga(naam, ...args)`, `bijVertrek(f)` (opruimen), `hier()` (is dit scherm nog open?) |
| `panelen.js` | `registreerPaneel(naam, maak)` en `paneel(naam)`: een hele pagina over het huidige scherm (Meer) |
| `opslag.js` | De save (versie 5: `voortgang` per gebied, spullen als exemplaren, `vlaggen`, `overleven`), `migreer()`, `bewaar()`, `wolk` (exportcode en kopie op de server) |
| `instellingen.js` | Geluid, stemmen, tekst bij stemmen (`ondertitels`), trillen, tips en filmeffecten (`mooi`): per apparaat, niet in de save |
| `geluid.js` | Web Audio: effecten (`speel`), sfeer (`sfeer("bos"\|"arena")`), ingesproken regels (`zeg`). `public/audio/auw/1..20.mp3` zijn de kreten als jij geraakt wordt |
| `podium.js` | Het 640×360 podium (geschaald), figuren, poses, portretjes |
| `ruimte/` | De 3D-ruimte van een gevecht of een stuk verhaal: `lens` (waar een punt in beeld staat), `decor` (de platen rondom), `figuren` (iedereen in één beeld), `lucht` (wat er zweeft en waait), `zon` (het licht van de platen, de slagschaduwen en de gloed op de grond; `data/licht.js`), `vaart` (minder schaduwen op een traag toestel), `script` met `opkomst`, `weer` en `stukken/` (het draaiboek; zie gevecht.md en wereld.md) |
| `slag.js` | Speelt een beweging uit `spel/aanvallen.js` af: houding, stap naar het doelwit, spoor |
| `vlucht.js` | Wat er door de lucht vliegt: de baan, het spoor, en hoe het blijft liggen of steken |
| `effectdoek.js` | Een doek over het beeld voor grote effecten in pixels (de moves): lagen, deeltjes, en een pen met stippen, lijnen, ringen en plaatjes |
| `baastoneel.js`, `baasbeweging.js`, `baaseffecten.js` | De grote aanvallen van de raidbazen, in de 3D-ruimte van het gevecht (zie raidbazen.md) |
| `menu.js` | Menuknop ☰ op elk podium (geluid, stemmen, Meer, per scherm extra). Ook met Esc |
| `app.js` | App-modus op telefoon en tablet, staand/liggend |
| `toetsen.js` | Sneltoetsen (zie ui.md) |
| `scheidsrechter.js`, `handel.js`, `raid.js`, `oproepen.js`, `vrienden.js`, `berichten.js`, `clan.js` | De kant van het spel van de server (zie server.md) |
| `tocht.js`, `les.js` | Waar je verdergaat op je tocht (zie tocht.md); de tips voor een nieuwe speler (zie tutorial.md) |
| `verhuizing.js` | Neemt je voortgang mee van het oude adres (`arena.grienberger.net`); draait als eerste |
| `dom.js` | Kleine hulpjes (`el`, `tween`, …) |

## `src/spel/`: puur en voorspelbaar

Alles hier werkt zonder graphics, zodat de server precies hetzelfde kan narekenen. **Al het toeval komt uit een seed** (`toeval.js`, mulberry32); nooit `Math.random` voor iets dat de uitkomst bepaalt.

| Bestand | Rol |
|---|---|
| `regels.js` | De bouwstenen: `SOORTEN`, `WAPENS`, `PANTSER`, `ZONES`, `AANVALLEN`, `GRADEN`, `maakStrijder` |
| `strijd.js` | De gevechtsmotor (zie gevecht.md) |
| `ai.js` | Hoe een computerstrijder kiest; karakter uit `BREINEN` |
| `speelstijl.js` | Hoe een speler vecht, en hoe zijn ghost dat nadoet |
| `vaardigheden.js` | Speciale aanvallen (`VAARDIGHEDEN`) |
| `balans.js` | Het balansmodel (zie balans/) |
| `naspel.js` | `speelNa(opzet, acties, { ai })`: speelt een gevecht precies na |
| `inventaris.js`, `winkel.js`, `mods.js`, `buit.js`, `handelingen.js` | Spullen (zie uitrusting.md) |
| `tocht.js`, `reizen.js`, `inschatting.js` | Je tocht: de stand, de handelingen (reizen, slapen, kopen), en hoe groot je kans is (zie tocht.md) |
| `level.js`, `kenmerken.js`, `moves.js` | Progressie (zie progressie.md) |
| `tellers.js` | Alles wat meetelt na een gevecht: prikbord, moves, vete, prestaties, ronde |
| `makkers.js`, `band.js`, `kampspel.js` | Je makkers in het kamp (zie makkers.md) |
| `reiziger.js`, `vete.js`, `prestaties.js`, `opnieuw.js` | De verkoper van moves, de vijand die terugkomt, titels, nieuw spel+ |
| `raidtafel.js` | Het verloop van een raid of tweegevecht, zonder netwerk (zie server.md) |
| `grootboek.js` | Welke delen van de save de server bijhoudt |
| `figuur.js`, `figuur/` | De 3D-pixelfiguren (three.js). Per soort: `kleding`, `pantser`, `kapsels`, `baarden`, `gezicht`, `wapens`, `afstand` (bogen en slingers, met `projectielen`); op `bouw` (vormen, kleuren, stoffen), `texturen`, `vormen`, `passen` (om het lijf), `maten` (`STIJL` en keuzes), `lichaam`, `houding` (`POSES`) en `botsen` (duwt na elke houding armen, wapen en schild uit het lijf en het pantser; het lijf zelf in `botsen/lijf`) |
| `figuur/stijl/` | De modellen per gebied, een bestand per soort (`helmen`, `zwaarden`, `mantels` …), samen in `index.js`; `hulp.js` heeft de vormen. Welk model waar hoort: `data/stijlen.js` |
| `clan.js`, `wapenschild.js` | Wat je clan je geeft in een gevecht, en de keuzes voor zijn schild |
| `dorp.js`, `dorp/` | Het clandorp in 3D, een bestand per gebouw |
| `modellen.js`, `modellen/` | Andere lijven, een bestand per monster |
| `uiterlijk.js`, `kleuren.js` | Alles wat een speler aan zijn uiterlijk kan kiezen (maker, dobbelsteen, ranglijst) |
| `pixel.js` | Hun materialen en renderer: vaste tinten |
| `nabewerking.js` | De tweede stap: omtrek, binnenlijnen, randlicht en de kleurfilter |
| `kleuring.js` | De kleurfilter over decor en figuren (`data/kleuring.js`) |
| `aanvallen.js`, `aanvallen/` | Hoe een aanval eruitziet: bewegingen (`SLAGEN`) per wapen, aanval en zone (`PER_WAPEN`); schieten en gooien in `aanvallen/schieten.js` |
| `raidbazen.js`, `baasaanvallen.js` (elk een map met een bestand per baas) | De vier raidbazen en hun zestien aanvallen; nog niet aangesloten (zie raidbazen.md) |
| `keuzes.js` | Keuzes in het verhaal, de meter Germaan ↔ Romein en je bijnaam |
| `vlaggen.js` | `heeftVlag`/`zetVlag` voor dingen die maar één keer mogen |

## `src/schermen/`

Een scherm zet onderdelen neer en verbindt ze met het spel; opmaak en losse knoppen horen in `ui/`. Grote schermen bestaan uit stukken:

| Map | Stukken |
|---|---|
| `gevecht/` | `opzet` (wie vecht er), `wereld`, `besturing` (tikken en `TOETSEN`), `lessen` (de tips), `ruimte` (van podiumpixels naar 3D), `regie` (de camera), `camera`, `toneelruimte` (dezelfde ruimte zonder gevecht), `hud`, `effecten`, `raid`, `verloop`, `verhaal` (wat gebieden mogen gebruiken: `ctx`), `animaties/` (`ANIMATIES`: één functie per soort gebeurtenis). Ze delen één object `B`; wat erin zit, staat bovenin `opzet.js` |
| `kaart/` | `kaartbeeld` (de kaart die je schuift en zoomt), `reis` (gevaar, onderweg zijn), `knapzak` (eten onderweg) |
| `strijder/`, `uitrusting/` | `levelkaart` (punten uitdelen), `movekaart`; `details` (een ding naast wat je draagt), `verkopen` |
| `kamp/` | `samen` (vrienden, clan, raids, ranglijst), `oefenpop`, `raids`, `moves`, `maat` (wie er met je meeloopt), `prikbord`, `roem`, `aankomst`, `herinnering` (gemiste keuzes) |
| `vuur/` | Het kampvuur: `kring` (jullie in 3D), `gesprek` (wat er gezegd wordt), `makker` (de kaart van één makker), `armpje`, `dobbel` |
| `clan/` | `beeld` (het dorp op het podium), en per deel van de rail een bestand: `gebouw`, `chat`, `oorlog`, `kas`, `leden`, `logboek`, `instellen` (met `schildkeuze`), `zoeken`, `oprichten` |
| `spelers/` | Andere spelers en praten: `rij`, `bord`, `look`, `praatvak`; voor ranglijst, vrienden en clan |
| `logboek/` | `bladen` (de lijsten, een persoon, een stuk verhaal), `voorlezen` |
| `vrienden/`, `raid/`, `kisten/` | `berichten`, `meldingen`, `toevoegen`; `meevragen`; `openen` |

## `src/data/`

| Bestand | Inhoud |
|---|---|
| `gebieden.js`, `gebied/*.js` | De gebieden (zie wereld.md) |
| `kaart.js` | De wereldkaart: tien gebieden en de wegen ertussen |
| `plaatsen.js` | De kaart binnen een gebied: plekken, wegen en wie waar vecht |
| `hinderlaag.js`, `paden.js` | Wie je onderweg overvalt en hoe vaak; routes en afstanden |
| `verhaal.js`, `keuzes.js`, `stemmen.json` | Alle verteltekst, de keuzes na een gevecht, en welke opnames er zijn |
| `nieuws.js` | Wat er per ronde nieuw is, voor de spelers (`schermen/nieuws.js`) |
| `uitleg.js`, `lessen.js` | De uitleg in Meer; de tips van de tutorial |
| `tegenstanders.js`, `monsters.js` | Wie je tegenkomt |
| `items.js`, `items/`, `spullen.js`, `stoffen.js`, `kisten.js`, `geschiedenis.js`, `winkels.js` | Spullen, buit en winkels (zie uitrusting.md) |
| `missies.js`, `raids.js`, `vrijspel.js`, `modi/` | Spelmodi (zie wereld.md) |
| `ervaring.js`, `moves.js` | Hoeveel xp een gevecht geeft; de moves en waar je ze leert, met de spreukenscholen in `moves/` (zie progressie.md) |
| `makkers.js`, `mening.js`, `gesprekken/`, `verhaallijnen/`, `kreten.js` | Je makkers (zie makkers.md) |
| `logboek.js`, `logboek/` | Wie je tegenkwam en wat er gezegd is, uitgerekend uit de save (zie wereld.md) |
| `prestaties.js`, `ronde.js` | Prestaties met hun titel; hoe zwaar een volgende ronde is |
| `beloningen.js` | Wat een gevecht oplevert, in woorden (voor de ontmoeting) |
| `clandorp.js`, `clanoorlog.js`, `nepclans.js` | De clans (zie server.md) |
| `gevechten.js` | De regels van een gevecht voor spel én server (zie server.md) |
