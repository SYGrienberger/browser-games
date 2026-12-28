# spraak

Tekst die wordt **uitgesproken** in plaats van opgeschreven. Zolang er iemand praat zie je drie bewegende streepjes, met "Nog eens" en "Tekst". Een regel zonder opname, of met het geluid uit, staat er gewoon als tekst.

```js
const K = menukaart(scherm, "DE DOBBELAAR", spraak(W.tekst), menuknoppen(…));
K.bijSluiten(zwijg);                 // niemand praat door als de kaart weg is
const g = praatgolf();               // alleen de streepjes; klasse praat: ze bewegen
leesMee();                           // het knopje "Tekst": zet de instelling "ondertitels" aan
```

Alles wat iemand zegt gaat hierdoor of door de `verteller`. Uitleg, prijzen en regels blijven `uitlegregel`.
