# bladzijden

Een lijst die lang kan worden (de winkel, de tas) in stukken, met ‹ 2 / 7 › eronder. Past alles op één
bladzijde, dan is er geen balk en merk je er niets van.

```js
const { deel, balk } = bladzijden(lijst, 12, blad, (n) => { blad = n; teken(); });
P.vul(waren(...deel.map(tegel)), balk);
```

- `bladVan(i, per)`: de bladzijde waar nummer `i` op staat. Gebruik hem als iets anders dan een tik iets
  kiest (pijltjes, een filter), zodat het gekozen ding in beeld blijft.
- Toetsen: PageUp en PageDown.
- Teken alleen `deel`: honderden plaatjes tegelijk maken elk scherm traag.
