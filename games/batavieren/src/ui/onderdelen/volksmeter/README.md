# volksmeter

De meter Germaan ↔ Romein uit het verhaal, met je bijnaam erboven.

```js
volksmeter({ stand: meter(save), naam: bijnaam(save) })   // spel/keuzes.js
volksmeter({ stand, kansen: [-10, 10] })                  // bij een keuze: waar elke optie je brengt
volksmeter({ stand, van })                                // na een keuze: schuift van `van` naar `stand`
```

`stand` loopt van -100 (Germaan, wolfskop) tot 100 (Romein, adelaar). `volkskant(schuif)` is het regeltje
"Germaan +10" of "Romein +10" voor op een keuzeknop. Een gewone balk: `meter` of `balk`.
