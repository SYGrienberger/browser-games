# tekstballon

Een ballon boven iemand die praat.

```js
const b = tekstballon(stage, [520, 300]); b.zeg("Welkom!"); b.stil();
```

Het punt is waar het staartje naar wijst. De ballon blijft in beeld en schuift opzij voor een open zijpaneel. Hoe langer de tekst, hoe langer hij blijft staan (`ms` om dat zelf te kiezen).

Hoor je hem? Geef de belofte van `S.zeg` mee: `b.zeg(t, undefined, S.zeg(t))`. Dan staan er bewegende streepjes in de ballon in plaats van de tekst (behalve met `ondertitels` aan, of als de stem niet lukt).
