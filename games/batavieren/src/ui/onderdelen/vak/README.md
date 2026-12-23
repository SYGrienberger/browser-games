# vak

Een vierkant vakje met een ding erin, en het raster eromheen (`vakken`, de tas).

```js
vakken(vak({ beeld: canvas, kleur: "#4a8ad8", niveau: 2, titel: "Gladius", onclick: f, gekozen: true }))
```

| Optie | |
|---|---|
| `beeld` | `itemplaatje(…, { maat: "vak" })` of een icoon |
| `hoek` | Iets linksonder: `vakwaarde("zwaard", "12", "Schade")` |
| `niveau` | `+2` rechtsboven |
| `kleur` | De rand (zeldzaamheid) |
| `schaduw` | Alleen de vorm: dit heb je nog niet (de verzameling) |
| `gekozen`, `past`, `leeg` | De standen; zonder `onclick` is het een lege plek |

Een ding dat te koop is, heeft een naam en prijs nodig: gebruik `waar`.
