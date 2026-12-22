# lijstrij

Een rij in een lijst: iets ervoor, een titel met een regel eronder, iets erachter.

```js
lijstrij({ voor: icoon("rol", 2), tekst: "Uitleg", sub: "Hoe werkt het?", na: "›", onclick: f })
```

Met `onclick` is de hele rij een knop, zonder is het tekst. Een te lange titel krijgt puntjes.
