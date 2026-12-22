# wijzer

Een tip bij één knop, met een ring eromheen. Het spel gaat gewoon door; druk je op de knop zelf, dan is de tip ook weg.

```js
wijzer({ tekst: "Loop naar hem toe.", bij: () => knop, oke: (gedrukt) => …, uit: () => …, kant: "links", blijf: true })
```

`bij` is een functie, want een scherm tekent zijn knoppen vaak opnieuw; geeft hij `null`, dan is de tip even weg. Zolang er een laag over het beeld ligt ook. Met `blijf` blijft hij staan tot je hem zelf weghaalt (`weg()`). `hoog: () => 80` hangt hem op een vaste hoogte, los van de knop (`null`: gewoon ernaast). Voor de tutorial gebruik je dit niet zelf: zet een les in `data/lessen.js` en roep `toonLes` aan (`kern/les.js`). Moet de speler antwoorden: `menukaart`.
