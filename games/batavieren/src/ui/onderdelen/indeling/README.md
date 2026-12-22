# indeling

De vaste plekken van elk scherm op het podium: links, rechts, paneel, rail en onder. `podium()` maakt ze; een scherm vult ze.

```js
zet(ui.links, terugKnop(f), titelbord("ARMAMENTARIUM"), geld(save));
zet(ui.onder, knop("Kaart", f, { icoon: "kaart" }));
```

| | |
|---|---|
| `zet(zone, …dingen)` | Vervangt wat er staat; `null` en `false` vallen weg |
| `indeling(scherm)` | Maakt de zones; alleen `kern/podium.js` roept dit aan |

- `ui.rechts` heeft de menuknop al: gebruik daar `ui.rechts.prepend(…)`.
- Een open paneel in `ui.paneel` duwt de actiebalk weg.
- Staand komt het beeld in de lege zone `beeld`. Klassen voor één stand: `.liggend`, `.alleenstaand`, en `.alleenruim` voor de computer.
`alleenStaand(e)` laat iets alleen zien op een telefoon rechtop.
