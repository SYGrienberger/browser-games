# ⚔ Batavieren

> Een Batavier vecht zich een naam bij elkaar in Germania Inferior: eerst het woud, dan de Romeinse arena van Nijmegen, en daarna steeds meer gebieden op de kaart, waar je echt naartoe reist.

Turn-based 1-tegen-1 (en meer) gevechten op een baan van vakken, een publiek als derde speler, één level tot 100 met punten die je zelf verdeelt, spullen per exemplaar, en een server die elk gevecht naspeelt als scheidsrechter.

## Snel aan de slag

| Wat | Commando |
|---|---|
| Alleen de site (zonder `/api`) | `npx vite --config games/batavieren/vite.config.js` |
| Met de server | `npx wrangler dev -c games/batavieren/wrangler.jsonc` |
| Alles controleren (zo'n 20 s) | `node games/batavieren/scripts/check.js` |
| Inhoud keuren (een paar tellen) | `npm run inhoud` |
| Schermen nalopen | `npm run ui` |
| Balans doorrekenen | `npm run balans` |

**Demo** (slaat niets op): `?demo=0` (arena-gevecht 0, 1, 2…), `&kamp[=woud|noviomagus]`, `&vrij[=gebied]`, `&kaart[=gebied]` (wereld), `&gebied[=id]`, `&tegen=2` (ontmoeting; ook `vrij`, `overleven`, `rovers`), `&hinderlaag`, `&pop=lorica` (stropop), `&wond=30`, `&bed`, `&gevallen`, `&meer`, `&verhaal` (proloog), `&bos` (eerste gevecht), `&woud=3` (de baas), `&sterk` (makkelijk winnen), `&veel` (honderden spullen in winkel en tas), `&galerij` (alle onderdelen). Alles: `src/demo.js`.
Uitrusting: `&winkel=woud:smid`, `&pantser`, `&kapot`, `&romein`, `&deuk`, `&lang`, `&kist`, `&monnik`, `&kamp=noviomagus&aankomst`.

## Documentatie

| Document | Waarover |
|---|---|
| [Architectuur](docs/architectuur.md) | Mappen en modules, router, opslag, spel/ zonder graphics |
| [Gevecht](docs/gevecht.md) | De motor, acties, wapens en pantser, graden, het publiek |
| [Uitrusting](docs/uitrusting.md) | Winkels, items, inventaris en exemplaren, betoveringen, buit |
| [Progressie](docs/progressie.md) | Level en xp, punten, Soulpoints en respec, kenmerken en aanpassingen, moves |
| [Wereld](docs/wereld.md) | Gebieden, kampen, verhaal, vrij spel, spelmodi |
| [Verhaal](VERHAAL.md) | Verhaalontwerp: tien gebieden, personages, keuzes en raids |
| [UI](docs/ui.md) | Vaste indeling, telefoon staand/liggend, groot scherm, sneltoetsen |
| [Server](docs/server.md) | Opslag, scheidsrechter, ranglijst, raids, tweegevechten |
| [Toevoegen](docs/toevoegen.md) | **Begin hier**: recepten voor een wapen, betovering, kist, baas, gebied, scherm … |
| [Groei](docs/groei.md) | Wat klaarstaat voor veel meer inhoud, keuzes vooraf, en het ontwerp voor clanchat en clanoorlogen |
| [Raidbazen](docs/raidbazen.md) | De vier bazen en hun zestien aanvallen: klaargezet, nog niet in het spel |

### Balans

| Document | Waarover |
|---|---|
| [Werkwijze](docs/balans/README.md) | **Elke wijziging aan wapens of pantser**: zo balanceer je hem |
| [Schaal](docs/balans/schaal.md) | Ontwerp: tiers, levels, groei van schade, leven en pantser |
| [Balancing](docs/balans/balancing.md) | Ontwerp: doelen, de driehoek wapen–pantser, tactiek, grenzen |
| [Rapport](docs/balans/rapport.md) · [Spullen](docs/balans/spullen.md) | Gegenereerd door `npm run balans` |
