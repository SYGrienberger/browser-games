# filterknoppen

Een rij kleine knoppen (icoon met naam) om een lijst te filteren (de tas). Ook met 1, 2, 3 …

```js
filterknoppen([{ id: "alles", naam: "Borstpantser", kort: "Borst", icoon: "pantser" }], actief, (id) => …)
```

`kort` staat onder het icoon (hoogstens zeven letters), `naam` in de tooltip.

Afdelingen van een heel scherm: gebruik `rail`. Keuzes met tekst: gebruik `keuzes`.
