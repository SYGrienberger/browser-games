# Raidbazen

De vier raidbazen uit [VERHAAL.md](../VERHAAL.md#7-raids) staan klaar met elk vier eigen aanvallen. **Ze zitten nog niet in het spel:** geen scherm, missie of raid gebruikt ze. Dat komt als hun gebied in het verhaal wordt gebouwd.

| Bestand | Rol |
|---|---|
| `spel/raidbazen.js`, `spel/raidbazen/` | De modellen (`BAZEN`) en hun houdingen |
| `spel/baasaanvallen.js`, `spel/baasaanvallen/` | De aanvallen (`BAASAANVALLEN`): beweging, effecten, tekst |
| `kern/baastoneel.js`, `baaseffecten.js`, `baasbeweging.js` | Speelt ze af op 640×360, met de speler ertegenover (`Baastoneel`) |
| `kern/baasdecor.js` | Een getekende achtergrond per baas |

`scripts/check/raidbazen.js` speelt elke aanval helemaal af.

## Aansluiten

1. **Beeld:** `new Baastoneel(id, lookSpeler())` in een canvas op het podium. `begin(aanval)` als de baas aan de beurt is, `val({ soort, vaardigheid, zone, keren })` als de speler slaat; elke frame `stap(dt)` en `teken(canvas)`. Teksten in beeld staan in `roep`.
2. **Regels** ⚖: per aanval een regel in `VAARDIGHEDEN` (`spel/vaardigheden.js`), daarna `npm run balans`. De voorstellen hieronder zijn nog niet doorgerekend.
3. **Baas:** een regel in `MONSTERS` (`data/monsters.js`) en in `RAIDS` (`data/raids.js`).

Nog te maken: het toneel toont één speler, een raid heeft er tot vier. De baas valt nog niet om als hij verslagen is. Nidhögg heeft hier een nieuw model; de missie "De draak van de Veluwe" gebruikt nog `draak` uit `spel/modellen/draak.js`.

## De aanvallen

### Moerwortel (`moerwortel`)

| Aanval | Id | Voorstel voor de regel |
|---|---|---|
| **Wortelgreep** | `wortelgreep` | Je zit een beurt vast. Een maat met een bijl hakt je los. |
| **Gifvuist** | `gifvuist` | Vergiftigt: drie beurten lang kost het je leven. |
| **Moeraskuil** | `moeraskuil` | Wie wegloopt voor de stamp, zakt niet weg. Je krijgt een beurt waarschuwing. |
| **Wegzinken** | `wegzinken` | Zolang hij onder de grond zit, kan niemand hem raken. |

### De Wadworm (`wadworm`)

| Aanval | Id | Voorstel voor de regel |
|---|---|---|
| **Opslokken** | `opslokken` | Wie in zijn maag zit, kan alleen steken met een kort wapen. Je maten slaan hem eerder open. |
| **Vloedgolf** | `vloedgolf` | Raakt iedereen. Verdedigen halveert de schade, met een schild blijf je staan. |
| **Wurggreep** | `wurggreep` | Je kunt je loswrikken met kracht. Slaan op de staart laat hem ook los. |
| **Waterkanon** | `waterkanon` | Duwt je drie vakken weg en maakt je nat: vuur doet je dan minder, bliksem meer. |

### Nidhögg (`nidhogg`)

| Aanval | Id | Voorstel voor de regel |
|---|---|---|
| **Duikvlucht** | `duikvlucht` | In de lucht raak je hem alleen met een speer. Bukken (verdedigen) ontwijkt de klauwen. |
| **Vuurzee** | `vuurzee` | De vakken branden twee beurten door. Wie blijft staan, brandt mee. |
| **Hemelworp** | `hemelworp` | Alleen op wie het dichtst bij staat. Een treffer op zijn kop laat hem los. |
| **Vleugelstorm** | `vleugelstorm` | Drie keer een vak achteruit. Een zwaar pantser houdt je op je plek. |

### Magusanus (`magusanus`)

| Aanval | Id | Voorstel voor de regel |
|---|---|---|
| **Donderslag** | `donderslag` | De schok springt over op wie naast je staat. Verspreid je dus. |
| **Hemelvuur** | `hemelvuur` | De plekken lichten een beurt van tevoren op. Loop weg, of je vangt de derde. |
| **Knotsworp** | `knotsworp` | Twee treffers. Zolang de knots onderweg is, staat hij zonder wapen: sla nu toe. |
| **Leeuwensprong** | `leeuwensprong` | Gaat door je schild heen. Na de landing staat hij een beurt open. |
