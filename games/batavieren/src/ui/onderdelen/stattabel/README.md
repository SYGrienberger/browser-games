# stattabel

Getallen in een tabel, met ▲ of ▼ als je iets vergelijkt.

```js
stattabellen(stattabel("Lichaam", [["Leven", 62, { beter: true, uitleg: "…" }], ["Uithouding", 40]]))
bonusregel("+4 leven")                         // groen
bonusregel("Alleen voor de sier", "sier")      // grijs
```

Welke getallen er zijn, bepaalt `ui/stats.js`. Een waarde met een balkje: gebruik `balk`.
