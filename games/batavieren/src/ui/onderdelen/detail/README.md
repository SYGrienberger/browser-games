# detail

Het gekozen ding uitgelicht, onder de waren in een winkel of de vakjes in je tas.

```js
detail({ naam: "Gladius", kleur: "#4a8ad8", chips: [chip("van jou")], knoppen: [knop("Kopen", f)] },
  detailtekst("Kort en scherp."), itemStats(x, save))
```

| Optie | |
|---|---|
| `naam`, `kleur` | De naam in de kleur van de zeldzaamheid |
| `titel`, `sub` | Uitleg bij hover; een regel onder de naam |
| `beeld` | Een canvas (`.detbeeld`): dan wordt het de grote versie, met de rand in de kleur |
| `chips`, `knoppen` | Lijsten; `null` mag ertussen staan |

Alles erachter komt eronder. De getallen maak je met `ui/stats.js`.
