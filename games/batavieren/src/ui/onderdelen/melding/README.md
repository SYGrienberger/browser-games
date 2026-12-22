# melding

Een balkje boven elk scherm waar je op kunt antwoorden, terwijl het spel doorgaat: een uitdaging, en
straks een bericht of een uitnodiging voor een groep.

```js
const m = melding({ naam: "Hilde", tekst: "daagt je uit!", knoppen: [["Vecht!", f, { hoofd: true, toets: "enter" }], ["Nee", g]] });
m.weg();
```

Een knop sluit hem vanzelf. `naam` komt van een andere speler en is altijd gewone tekst. Moet de speler
eerst antwoorden voor hij verder kan: gebruik `menukaart`.
