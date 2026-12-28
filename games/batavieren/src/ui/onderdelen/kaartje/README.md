# kaartje

Een kaartje in een paneel: naam, uitleg, en een voet met chips en knoppen. Voor een missie, raid of lobby.

```js
kaartjes(kaartje({ naam: "De schim", tekst: "…", voet: [chip("+400", "goud"), knop("Begin", f, { hoofd: true })] }))
```

`beeld` is een icoon voor de naam, `inhoud` komt tussen naam en uitleg. `klas`: `gedaan`, `raid`, `dicht`. `kaartvoet(…)` is een losse voet, `kaartjes(…)` zet ze onder elkaar.
`deelcode("K7QXW")` is een code om door te geven, groot en in één keer te kiezen.
