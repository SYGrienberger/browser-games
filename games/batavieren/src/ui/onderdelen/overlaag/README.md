# overlaag

De basis van alles wat over het beeld heen ligt en wat je weer wegdoet. Gebruik hem niet los in een
scherm, maar bouw er een onderdeel op. Dit zijn ze nu:

| Onderdeel | Waarvoor |
|---|---|
| `venster` | Bijna het hele beeld, met een kop en ✕ (je strijder) |
| `menukaart` | Een kaart in het midden, het beeld eronder donker (menu ☰) |
| `paneel()` (`kern/panelen.js`) | Een hele pagina over het spel (Meer) |

```js
const L = overlaag(scherm, { klas: "mijnlaag", buiten: true }, inhoud);
L.bijSluiten(() => …); L.sluit();
```

Je krijgt er vanzelf bij: Esc sluit alleen de bovenste, tikken gaan niet door, sneltoetsen werken alleen
in de bovenste (`bovensteLaag()`), en bij een ander scherm is hij weg.

Hoe hoog iets ligt, kies je uit `--z-venster`, `--z-menu`, `--z-paneel` en `--z-melding` (`css/basis.css`).
