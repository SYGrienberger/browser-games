# vaandels

Het begin van een gevecht: twee vaandels slaan vanaf de zijkanten dicht, met de namen van wie er vechten.

```js
const V = vaandels(stage, { links: { naam: "Sjoerd" }, rechts: { naam: "Wolfgang", sub: "de Bataaf" } });
await wait(1100); V.open();     // weer uit elkaar, en opgeruimd
```

Een lange naam wordt kleiner en mag over twee regels. Bij "minder beweging" staan ze er meteen. In een gevecht: `ctx.vaandels()` (`schermen/gevecht/verhaal.js`), die weet de namen en maakt het geluid.
