# kistbeeld

Een schatkist als plaatje: in een kaartje, of groot terwijl hij opengaat.

```js
kaartje({ naam: "Woudkist", inhoud: kistbeeld({ kleuren: K.kleuren }), voet: [knop("Openen", f)] })
kistbeeld({ maat: "groot", schud: true })     // rammelt, terwijl de server loot
```

De kleuren van een soort kist staan in `data/kisten.js`. Wie "minder beweging" aan heeft, ziet hem stilstaan.
