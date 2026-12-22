# itemplaatje

Het plaatje van een wapen, stuk pantser of kledingstuk, in 3D.

```js
itemplaatje(slot, lookExemplaar(save, x), { maat: "vak", snel: 0, yaw: 35 })
```

Maten: `tegel` (winkel), `klein` (lijst), `vak` (tas), `groot` (het gekozen ding). Heb je een save en een
exemplaar, dan is `itemPlaatje(save)(x, opties)` uit `ui/strijder.js` korter. Laat lange lijsten in
`bladzijden` zien: elk plaatje dat draait, kost rekentijd.
