# knop

Elke knop in het spel. `knop` is wat je bijna altijd wilt.

```js
knop("Training", f, { icoon: "vuist", hoofd: true, sub: "niveau 3", toets: "t" })
knop("", f, { icoon: "kist", titel: "Uitrusting" })     // vierkant, alleen een icoon
```

| Optie | |
|---|---|
| `icoon` | Naam uit `ui/pixel.js`; zonder tekst wordt de knop vierkant (geef een `titel`) |
| `hoofd` | De rode knop: één per scherm |
| `aan`, `uit` | Gekozen, of niet te gebruiken |
| `sub` | Een klein regeltje onder de tekst |
| `toets` | Sneltoets: `"k"`, `"enter 1"` |
| `spiegel` | Het icoon omgedraaid |
| `klas` | `vol` (hele breedte), `gevaar`, `tip` (gele stip), `start` |

`terugKnop(f)` heeft ⌫ als toets, `overslaanKnop(f)` heeft O, `linkknop(tekst, f)` lijkt op een link. `drukknop` is de kale basis: alleen voor een **nieuw onderdeel**, nooit in een scherm.
