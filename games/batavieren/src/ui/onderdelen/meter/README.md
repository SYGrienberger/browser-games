# meter

Een balk die je blijft bijwerken: leven, uithouding, het publiek.

```js
const m = meter({ klas: "wbalk", getal: nr });
bord.append(m.el); m.zet(hp / maxHp);
const p = weegmeter({ klas: "pbalk" }); p.zet(-60);   // van het midden af
```

De kleur en de hoogte komen uit `klas`. Een balk die je één keer tekent (stats, ervaring): gebruik `balk`
of `voortgangsbalk`.
