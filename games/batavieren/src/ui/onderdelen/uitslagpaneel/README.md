# uitslagpaneel

Het eindscherm van een gevecht: titel, wat je kreeg en de knoppen.

```js
uitslagpaneel(stage, { titel: "OVERWINNING!", sub: "+45 sestertii · Nieuw: Gladius", goed: true, knoppen: [["Verder", f, true, "enter"]] })
```

Een knop kan een regel eronder krijgen: `["Laat hem gaan", f, false, "1", () => volkskant(-10)]`. `sub` wordt bij elke ` · ` een eigen regel. `vermijd`: elementen (de schaduwen van de strijders) waar de kaart niet overheen mag. Staand staan de knoppen in het pult. Bekijk hem met `?demo&galerij=uitslagpaneel`.
`ervaringregel({ xp, level, erbij }, levelBalk(save))` is voor `chips`: wat je aan ervaring kreeg, met de balk eronder.
