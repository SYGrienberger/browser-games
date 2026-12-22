# Architectuur

`src/main.js` start alleen het spel. Schermen kennen elkaar alleen bij naam (`ga("kamp")`), dus er zijn geen kringverwijzingen.

```
src/
├─ kern/       wat elk scherm gebruikt (router, opslag, geluid, podium)
├─ spel/       regels en rekenwerk, zonder graphics: draait ook op de server
├─ data/       inhoud: gebieden, verhaal, items, tegenstanders, modi
├─ schermen/   titel, proloog, maker, kamp, winkel, uitrusting, reis, gevecht, meer, ranglijst
└─ ui/         bouwstenen voor schermen (zie ui.md)
worker/        de server (zie server.md)
scripts/       check.js en de balansrekenmachine (zie balans/)
```

## `src/kern/`

| Bestand | Rol |
|---|---|
| `schermen.js` | De router: `registreer(naam, open)`, `ga(naam, ...args)`, `bijVertrek(f)` (opruimen), `hier()` (is dit scherm nog open?), `paneel()` |
| `opslag.js` | De save (versie 5: `voortgang` per gebied, spullen als exemplaren, `vlaggen`, `overleven`), `migreer()`, `bewaar()`, `wolk` (exportcode en kopie op de server) |
| `instellingen.js` | Geluid, stemmen en trillen: per apparaat, niet in de save |
| `geluid.js` | Web Audio: effecten (`speel`), sfeer (`sfeer("bos"\|"arena")`), ingesproken regels (`zeg`). `public/audio/auw/1..20.mp3` zijn de kreten als jij geraakt wordt |
| `podium.js` | Het 640×360 podium (geschaald), figuren, poses, portretjes |
| `slag.js` | Speelt een beweging uit `spel/aanvallen.js` af: houding, stap naar het doelwit, spoor |
| `baastoneel.js`, `baasdecor.js` | Het toneel en de achtergronden voor de raidbazen; nog niet aangesloten (zie raidbazen.md) |
| `verteller.js` | Verteltekst onderin beeld, gelijk met de stem |
| `menu.js` | Menuknop ☰ op elk podium (geluid, stemmen, Meer, per scherm extra). Ook met Esc |
| `app.js` | App-modus op telefoon en tablet, staand/liggend |
| `toetsen.js` | Sneltoetsen (zie ui.md) |
| `scheidsrechter.js`, `handel.js`, `raid.js`, `uitdagingen.js` | De kant van het spel van de server (zie server.md) |
| `dom.js` | Kleine hulpjes (`el`, `tween`, …) |

## `src/spel/`: puur en voorspelbaar

Alles hier werkt zonder graphics, zodat de server precies hetzelfde kan narekenen. **Al het toeval komt uit een seed** (`toeval.js`, mulberry32); nooit `Math.random` voor iets dat de uitkomst bepaalt.

| Bestand | Rol |
|---|---|
| `regels.js` | De bouwstenen: `SOORTEN`, `WAPENS`, `PANTSER`, `ZONES`, `AANVALLEN`, `GRADEN`, `maakStrijder` |
| `strijd.js` | De gevechtsmotor (zie gevecht.md) |
| `ai.js` | Hoe een computerstrijder kiest; karakter uit `BREINEN` |
| `vaardigheden.js` | Speciale aanvallen (`VAARDIGHEDEN`) |
| `balans.js` | Het balansmodel (zie balans/) |
| `naspel.js` | `speelNa(opzet, acties, { ai })`: speelt een gevecht precies na |
| `inventaris.js`, `winkel.js`, `mods.js`, `handelingen.js` | Spullen (zie uitrusting.md) |
| `skills.js`, `kenmerken.js`, `moves.js` | Progressie (zie progressie.md) |
| `grootboek.js` | Welke delen van de save de server bijhoudt |
| `uiterlijk.js` | Alles wat een speler aan zijn uiterlijk kan kiezen (maker, dobbelsteen, ranglijst) |
| `figuur.js`, `kapsels.js`, `gezicht.js`, `bouw.js`, `modellen.js` | De 3D-pixelfiguren (three.js; bouw in `STIJL`) en andere lijven (de draak) |
| `pixel.js` | Hun materialen en renderer: vaste tinten, omtrek en binnenlijnen |
| `aanvallen.js` | Hoe een aanval eruitziet: bewegingen (`SLAGEN`) per wapen, aanval en zone (`PER_WAPEN`) |
| `raidbazen.js`, `baasaanvallen.js` | De vier raidbazen en hun zestien aanvallen; nog niet aangesloten (zie raidbazen.md) |
| `vlaggen.js` | `heeftVlag`/`zetVlag` voor dingen die maar één keer mogen |

## `src/data/`

| Bestand | Inhoud |
|---|---|
| `gebieden.js`, `gebied/*.js` | De gebieden (zie wereld.md) |
| `kaart.js` | Plekken en paden op `/bg/kaart.webp` |
| `verhaal.js`, `stemmen.json` | Alle verteltekst en welke opnames er zijn |
| `tegenstanders.js`, `monsters.js` | Wie je tegenkomt |
| `items.js`, `spullen.js`, `geschiedenis.js`, `winkels.js` | Spullen en winkels (zie uitrusting.md) |
| `missies.js`, `raids.js`, `modi/` | Spelmodi (zie wereld.md) |
| `gevechten.js` | De regels van een gevecht voor spel én server (zie server.md) |
