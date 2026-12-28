# verteller

Een verhaal dat je **hoort**. Onderin zie je dan alleen dat er iemand praat (en wie), met een knopje "Tekst". Is er geen opname, staat het geluid uit of wil je meelezen (instelling `ondertitels`), dan staat de tekst er letter voor letter.

```js
const V = verteller(stage, scherm);
await V.zeg("Je wordt wakker …");     // of V.zeg(regel, "Decimus"): met zijn naam erbij; klaar als hij uitgepraat is, of na een tik, spatie of enter
V.weg(); V.slaOver(); V.stop();
```

Een regel die met `"` begint, is een personage (goudgeel). De teksten staan in `data/verhaal.js`.
