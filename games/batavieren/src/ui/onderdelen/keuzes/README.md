# keuzes

Eén kiezen uit een paar: `keuzes` (knoppen), `tabs` (bovenin een paneel) en `stalen` (kleuren).

```js
tabs([["a", "Lichaam"], ["b", "Haar"]], actief, (id) => …)
stalen(KLEUREN, actief, (i) => …)
```

Een keuze is `[id, tekst]` of `{ id, tekst, titel, dicht }`. `dicht`: nog niet te kiezen; de titel (wat je ervoor moet doen) staat er dan klein onder. `stalen` geeft standaard de index terug; met `waarde: (kleur, i) => kleur` de kleur zelf.
