# rail

De afdelingen rechts in beeld, elk een icoon met zijn naam. Krijgt vanzelf de toetsen 1, 2, 3 …

```js
zet(ui.rail, rail([{ id: "zwaard", naam: "Zwaarden en messen", kort: "Zwaard", icoon: "zwaard" }], actief, (id) => …));
```

Onder het icoon staat `kort` (hoogstens zeven letters, zodat het op een telefoon past); de hele `naam` staat in de tooltip. Staand wordt het een rij onder het beeld. Reken op hooguit tien; heb je er meer, gebruik dan een lijst.
