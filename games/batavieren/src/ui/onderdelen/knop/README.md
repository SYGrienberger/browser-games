# knop

Elke knop in het spel. `knop` is wat je bijna altijd wilt.

```js
knop("Training", f, { icoon: "vuist", hoofd: true, sub: "niveau 3", toets: "t" })
knop("Kaart", f, { icoon: "kaart", stapel: true })     // het icoon boven de naam
```

| Optie | |
|---|---|
| `icoon` | Naam uit `ui/pixel.js` |
| `stapel` | Icoon boven de naam: voor balken met veel knoppen naast elkaar |
| `hoofd` | De rode knop: één per scherm |
| `aan`, `uit` | Gekozen, of niet te gebruiken |
| `sub` | Een klein regeltje onder de tekst |
| `toets` | Sneltoets: `"k"`, `"enter 1"` |
| `spiegel` | Het icoon omgedraaid |
| `klas` | `vol` (hele breedte), `gevaar`, `tip` (gele stip), `start` |

**Een knop heeft altijd een naam in beeld.** Een icoon alleen begrijpt niemand, en een tooltip bestaat niet op een telefoon. `scripts/check.js ui` houdt een `knop("")` in een scherm tegen; alleen het ✕ van een venster heeft er geen.

`terugKnop(f)` heeft ⌫ als toets, `overslaanKnop(f)` heeft O, `linkknop(tekst, f)` lijkt op een link. `drukknop` is de kale basis: alleen voor een **nieuw onderdeel**, nooit in een scherm.
