# oordeel

Eén zin die zegt wat je kunt verwachten, met daaronder de paar dingen die het verschil maken.

```js
oordeel({ tekst: "Een eerlijk gevecht", kleur: "goud", punten: [
  { tekst: "Hij slaat harder", sub: "10–14 schade, jij 8–12", beter: false },
  { tekst: "Hij heeft een truc", sub: "Let op wat hij van plan is." },
] })
```

`kleur`: groen, goud of rood. `beter`: true (▲, in jouw voordeel), false (▼) of weg (!, om op te letten). Hou het bij hoogstens vier punten; voor alle getallen is er `stattabel`.
