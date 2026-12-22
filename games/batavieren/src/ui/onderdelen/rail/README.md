# rail

De afdelingen rechts in beeld, elk een icoon. Krijgt vanzelf de toetsen 1, 2, 3 …

```js
zet(ui.rail, rail([{ id: "zwaard", naam: "Zwaarden", icoon: "zwaard" }], actief, (id) => …));
```

De naam staat in de tooltip. Staand wordt het een rij onder het beeld. Reken op hooguit tien; heb je er meer, gebruik dan een lijst.
