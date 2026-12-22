# verteller

De verteltekst onderin beeld, letter voor letter, met de ingesproken stem erbij als die er is.

```js
const V = verteller(stage, scherm);
await V.zeg("Je wordt wakker …");     // klaar als hij uitgepraat is, of na een tik, spatie of enter
V.weg(); V.slaOver(); V.stop();
```

Een regel die met `"` begint, is een personage (goudgeel). De teksten staan in `data/verhaal.js`.
