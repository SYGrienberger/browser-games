# uitslagpaneel

Het eindscherm van een gevecht: titel, wat je kreeg en de knoppen.

```js
uitslagpaneel(stage, { titel: "OVERWINNING!", sub: "+45 sestertii · Nieuw: Gladius", goed: true, knoppen: [["Verder", f, true, "enter"]] })
```

Een knop kan een regel eronder krijgen: `["Laat hem gaan", f, false, "1", () => volkskant(-10)]`. `sub` wordt bij elke ` · ` een eigen regel; begint die met een getal (`+45 sestertii`), dan telt het op, en je geld staat groot met een munt. `beeld`: het ding of de kist die je kreeg (`itemplaatje`, `kistbeeld`). `links: true` zet hem links, voor een beeld dat zelf opzij schuift. `vermijd`: elementen (de schaduwen van de strijders) waar de kaart niet overheen mag. Met `pult: true` zie je hem staand niet: dan zet het pult dezelfde inhoud (`uitslagdeel({ titel, sub, beeld, chips, goed })`) groot onder het beeld, met de knoppen. Bekijk hem met `?demo&galerij=uitslagpaneel`.
`ervaringregel({ xp, level, erbij }, levelBalk(save))` is voor `chips`: wat je aan ervaring kreeg, met de balk eronder.
