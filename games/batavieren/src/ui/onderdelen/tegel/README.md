# tegel

Een grote knop naar een plek, met een beeld en een houten bord.

```js
tegel("TRAINING", f, { beeld: "/bg/kamp1.webp", focus: [200, 200], sub: "Level 12", toets: "t" })
```

`focus` en `zoom` tonen een uitsnede van de achtergrond (640×360). `dicht` zet er een stempel op, maar je kunt er wel op tikken.

`plekken(...tegels)` zet tegels naar plekken op het podium onder het beeld, alleen staand (daar zijn `bordje`s te klein): `ui.paneel.append(rij)`, en `rij.vul(...)` als er iets verandert. Gebruikt in het kamp en het clandorp.
