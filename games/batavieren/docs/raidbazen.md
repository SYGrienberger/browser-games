# Raidbazen

De vier raidbazen uit [VERHAAL.md](../VERHAAL.md#7-raids) hebben elk vier eigen aanvallen. Moerwortel, de Wadworm en Nidhögg kom je eerst in het verhaal tegen (met je makkers), daarna als raid; Magusanus is alleen een raid. Raids: `data/raids/bazen.js`, de bazen: `data/monsters/raidbazen.js`, de regels van hun aanvallen: `spel/vaardigheden/bazen.js` en gif in `spel/strijd/gif.js`.

| Bestand | Rol |
|---|---|
| `spel/raidbazen.js`, `spel/raidbazen/` | De modellen (`BAZEN`) en hun houdingen |
| `spel/baasaanvallen.js`, `spel/baasaanvallen/` | De aanvallen (`BAASAANVALLEN`): beweging, effecten, tekst |
| `kern/baastoneel.js`, `baaseffecten.js`, `baasbeweging.js` | Speelt ze af in de arena: de baas, wie hij pakt en de effecten in één groep (`Baastoneel`) |
| `schermen/gevecht/animaties/baas.js` | Zet die groep neer waar de twee staan; de rest blijft eromheen staan |

`scripts/check/raidbazen.js` speelt elke aanval helemaal af.

## In het gevecht

- De modellen staan als `lijf` in `spel/modellen.js` en gebruiken dezelfde houdingen als hier; de aanval zelf speelt `schermen/gevecht/animaties/`.
- Een grote aanval gebeurt op de plek zelf. De baas neemt afstand van zijn doelwit (`lengte`), het toneel draait mee met waar die twee staan (`zetNeer`), en na afloop gaat hij terug naar zijn vak. Wie eromheen staat, blijft staan en duikt in elkaar bij een dreun. De camera kan gewoon draaien.
- Sterkte: `scripts/check/gebieden.js` (verhaal) en `scripts/check/raids.js` (raids met 2, 3 en 4 spelers).

## De aanvallen

De derde kolom was het ontwerp; de regels die echt gelden staan in `spel/vaardigheden/bazen.js`.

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
