# kistbeeld

Een schatkist als plaatje: in een kaartje, of groot terwijl hij opengaat.

```js
kaartje({ naam: "Woudkist", inhoud: kistbeeld({ kleuren: K.kleuren }), voet: [knop("Openen", f)] })
kistbeeld({ maat: "groot", schud: true })     // rammelt, terwijl de server loot
kistbeeld({ maat: "groot", open: z.kleur })   // het deksel vliegt eraf, met licht in die kleur; duurt 0,75 tel
```

De kleuren van een soort kist staan in `data/kisten.js`. Wie "minder beweging" aan heeft, ziet hem stilstaan.
