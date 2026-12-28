# Batavieren

Nederlands: code, commentaar, commits en docs. Wat het spel wil zijn: [docs/bedoeling.md](docs/bedoeling.md). Kaart van alle docs: [README.md](README.md).

## Altijd

- **Tussendoor** alleen `npm run snel`: alle controles, en de snelle balans als er getallen veranderd zijn. Bezig met één ding: `node scripts/check.js moves`. UI: alleen de schermen die je aanraakt (`npm run ui -- tas,kamp`).
- **Eén keer, als alles af is** en voor je pull request: de volle runs die `npm run snel` nog noemt (`npm run balans`, `npm run ui`), dan `npm run check`. Draai die niet na elke stap.
- Geen grote bestanden: hoogstens 200 regels en 14 kB. Te groot → splitsen in een map ([hoe](docs/architectuur.md)).
- Wapens, pantser, schilden, items of gevechtsregels aangeraakt → aan het eind `npm run balans` en commit `docs/balans/`. Werkwijze: [docs/balans/README.md](docs/balans/README.md).
- In `src/spel/` nooit `Math.random` voor iets dat de uitkomst bepaalt: `toeval.js`.
- UI: alleen onderdelen uit `src/ui/onderdelen.js` (elk een eigen map met README), ook voor alles over het beeld heen. Lijkt iets op een onderdeel, geef dat een optie erbij; bouw het niet na. Inhoud met `el()`/`vulMet()`. Iets in de UI aangeraakt → aan het eind `npm run ui`, bekijk de plaatjes in `.ui/` en commit `scripts/ui/stempel.json`. Regels: [docs/ui.md](docs/ui.md).
- Iets toevoegen: volg het recept in [docs/toevoegen.md](docs/toevoegen.md), en draai `npm run inhoud` na elke regel (een paar tellen).
- Verandert er iets aan hoe het werkt, werk dan het document erover bij in dezelfde commit.
- Merkt een speler iets van je wijziging? Zet er één zin over bovenaan in `src/data/nieuws.js`: spelers zien dat één keer, als "Wat is er nieuw".

## Waar het staat

| Je wilt iets aan … | Begin bij |
|---|---|
| Spullen, stoffen, buit | `src/data/items/`, `stoffen.js`, `kisten.js`, `koopman.js` · [uitrusting.md](docs/uitrusting.md) |
| Hoe iets eruitziet (3D) | `src/spel/figuur/`, `src/spel/modellen/` |
| Betoveringen, vaardigheden, gevecht | `src/spel/mods.js`, `vaardigheden.js`, `strijd.js` · [gevecht.md](docs/gevecht.md) |
| Verhaal, keuzes, kampvuur, stemmen | `src/data/verhaal/`, `keuzes/`, `kampvuur/`, `node scripts/stemmen.js` · [wereld.md](docs/wereld.md) |
| Je makkers: gesprekken, band, missies, hulp | `src/data/gesprekken/`, `verhaallijnen/`, `mening.js`, `src/spel/makkers.js` · [makkers.md](docs/makkers.md) |
| Gebieden, bazen, missies, raids | `src/data/` · [wereld.md](docs/wereld.md) |
| De kaart, reizen, hinderlagen, je leven, bed en drankjes | `src/data/plaatsen.js`, `kaart.js`, `hinderlaag.js`, `src/spel/tocht.js`, `reizen.js` · [tocht.md](docs/tocht.md) |
| Eten, dranken, runenstenen en de koks | `src/data/eten.js`, `buidel.js`, `koks.js`, `kokpraat.js`, `src/spel/proviand.js`, `strijd/buidel.js` · [eten.md](docs/eten.md) |
| De tips voor een nieuwe speler | `src/data/lessen.js`, `src/kern/les.js` · [tutorial.md](docs/tutorial.md) |
| Level, moves, prestaties, nieuw spel+ | `src/spel/level.js`, `moves.js`, `prestaties.js`, `data/ronde.js` · [progressie.md](docs/progressie.md) |
| Wat er nieuw is, voor de spelers | `src/data/nieuws.js`, `src/schermen/nieuws.js` · [toevoegen.md](docs/toevoegen.md) |
| Schermen en knoppen | `src/schermen/`, `src/ui/onderdelen/` · [ui.md](docs/ui.md) |
| De server | `worker/api.js` · [server.md](docs/server.md) |
| Vrienden, berichten, clanchat, online, uitdagen | `worker/sociaal/`, `src/kern/oproepen.js` · [server.md](docs/server.md) |
| Clans en hun dorp | `src/data/clandorp.js`, `worker/sociaal/clan*.js`, `src/schermen/clan/`, `src/spel/dorp/` · [server.md](docs/server.md#clans) |
| Clanoorlogen, ghosts, nepclans | `src/data/clanoorlog.js`, `src/data/nepclans.js`, `src/spel/speelstijl.js` · [server.md](docs/server.md#clanoorlog-en-ghosts) |
| Iets groots (20 gebieden, meer bazen) | eerst [groei.md](docs/groei.md) |

## Valkuilen

- De server doet alles na. Wat de speler sterker maakt, loopt via een gevecht of een handeling, en staat in `GROOTBOEK`. Zet het nooit los in de save.
- Code in `src/spel/`, `src/data/*.regels.js` en `src/data/modi/*.regels.js` draait ook op de server: geen scherm, geluid of `localStorage`.
- Waarden van een item lees je met `waarden(x)` (of `wapenVanItem`), niet via zijn look.
