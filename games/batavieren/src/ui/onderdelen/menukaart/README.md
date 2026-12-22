# menukaart

Een kaart midden in beeld met een vaandel erboven: het menu ☰, en straks alles waar je even op moet
antwoorden. Gebouwd op `overlaag` (Esc, tikken, opruimen).

```js
const L = menukaart(scherm, "MENU", instelrij("Geluid", schakelaar(…)), menuknoppen(knop("Verder", () => L.sluit(), { hoofd: true })));
```

`L.vul(…)` zet er iets anders in. Een gevaarlijke knop krijgt `klas: "gevaar"`. Veel inhoud: gebruik `venster`.
