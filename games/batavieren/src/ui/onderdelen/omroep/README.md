# omroep

De teksten over het podium tijdens een gevecht.

```js
const O = omroep(stage);
O.roep("Hilde is weg");              // boven, verdwijnt vanzelf
O.regel("JOUW BEURT · 12", haast);   // onderin, blijft staan
O.groot("VECHT!<small>…</small>");   // midden; O.groot("") haalt hem weg
```

Tekst bij één strijder: `zweef` (getal) of `kopballon` (woorden).
