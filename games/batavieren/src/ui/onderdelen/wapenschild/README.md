# wapenschild

Het ronde schild van een clan: twee kleuren en een patroon.

```js
wapenschild({ kleuren: ["#a8323a", "#e8dcc0"], patroon: "zon" })                       // in een kaartje
wapenschild(schild, { maat: "klein" })                                                 // voor in een lijstrij
wapenschild(schild, { maat: "groot" })                                                 // als je het kiest
```

Welke kleuren en patronen er zijn: `spel/wapenschild.js` en `spel/kleuren.js` (`PATTERNS`). Een nieuw patroon krijgt hier een regel in `VLAK`. Voor een schild dat iemand draagt, is er het 3D-model (`spel/figuur/wapens.js`).
