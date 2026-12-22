# zijpaneel

Een paneel naast je strijder, met een kop en een inhoud die scrollt als het niet past.

```js
const P = zijpaneel(scherm, { titel: "MISSIEBORD", kant: "rechts", sluit: () => P.weg() });
P.vul(kaartjes(…));
```

| | |
|---|---|
| `kant` | `links` of `rechts`: waar je strijder niet staat |
| `sluit` | Geeft een ✕ |
| `P.kop(tekst, …extra)` | Andere titel, met eventueel knoppen erbij |
| `P.vul(…dingen)` | Vervangt de inhoud; je blijft op dezelfde plek gescrold |
| `P.weg()` | Haalt het paneel weg |
