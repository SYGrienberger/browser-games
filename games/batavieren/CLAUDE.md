# Batavieren

Nederlands: code, commentaar, commits en docs. Kaart van alle docs: [README.md](README.md).

## Altijd

- `node scripts/check.js` groen voor je commit.
- Wapens, pantser, schilden, items of gevechtsregels aangeraakt → `npm run balans` en commit `docs/balans/`. Werkwijze: [docs/balans/README.md](docs/balans/README.md).
- In `src/spel/` nooit `Math.random` voor iets dat de uitkomst bepaalt: `toeval.js`.
- UI: alleen onderdelen uit `src/ui/onderdelen.js`, inhoud met `el()`/`vulMet()`. Iets in de UI aangeraakt → `npm run ui`, bekijk de plaatjes in `.ui/` en commit `scripts/ui/stempel.json`. Regels: [docs/ui.md](docs/ui.md).
- Iets toevoegen: volg het recept in [docs/toevoegen.md](docs/toevoegen.md).
