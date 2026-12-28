# ⚔ Batavieren

> Een Batavier vecht zich een naam bij elkaar in Germania Inferior: eerst het woud, dan de Romeinse arena van Nijmegen, en daarna steeds meer gebieden op de kaart, waar je echt naartoe reist.

Turn-based 1-tegen-1 (en meer) gevechten op een baan van vakken, een publiek als derde speler, één level tot 100 met punten die je zelf verdeelt, keuzes in het verhaal (Germaan of Romein), clans met een dorp, chat en oorlogen, en een server die elk gevecht naspeelt als scheidsrechter.

**Nieuw hier?** Lees eerst [De bedoeling](docs/bedoeling.md): wat je in het spel doet en waarom het zo werkt, zonder code.

![De kaart van het woud](docs/plaatjes/gebied.webp)

## Snel aan de slag

| Wat | Commando |
|---|---|
| Alleen de site (zonder `/api`) | `npx vite --config games/batavieren/vite.config.js` |
| Met de server | `npx wrangler dev -c games/batavieren/wrangler.jsonc` |
| Tussendoor: alles wat nu nodig is | `npm run snel` |
| Alles controleren (±25 s, de eerste keer ruim een minuut) | `node games/batavieren/scripts/check.js` |
| Inhoud keuren (een paar tellen) | `npm run inhoud` |
| Schermen nalopen (±10 minuten) | `npm run ui` |
| Balans doorrekenen | `npm run balans` |

**Demo** (slaat niets op): `?demo=0` (arena-gevecht 0, 1, 2…), `&kamp[=woud|noviomagus]`, `&vrij[=gebied]`, `&kaart[=gebied]` (wereld), `&gebied[=id]`, `&tegen=2` (ontmoeting; ook `vrij`, `overleven`, `rovers`), `&hinderlaag`, `&pop=lorica` (stropop), `&wond=30`, `&bed`, `&gevallen`, `&les` (de tips van de tutorial aan), `&meer`, `&verhaal` (proloog), `&bos` (eerste gevecht), `&woud=3` (de baas), `&sterk` (makkelijk winnen), `&veel` (honderden spullen in winkel en tas), `&galerij` (alle onderdelen), `&clan[=chat]` (ook `oorlog`), `&vergeten` (gemiste keuzes), `&band=9`, `&mee`, `&makker=titus:0`, `&vete`, `&roem`, `&ronde`. Alles: `src/demo.js`.
Uitrusting: `&winkel=woud:smid`, `&pantser`, `&kapot`, `&romein`, `&deuk`, `&lang`, `&kist`, `&strijder` (het scherm Strijder), `&spullen` (je tas), `&moves=vuurbal,speerdans` (leeg: alle geleerd), `&aan=torques`, `&mv` (het scherm Moves), `&reiziger=vuurbal`, `&geoefend`, `&kamp=noviomagus&aankomst`.

## Documentatie

| Document | Waarover |
|---|---|
| [De bedoeling](docs/bedoeling.md) | **Lees dit eerst**: het spel in gewone taal, het rondje, en waarom het zo werkt |
| [De tocht](docs/tocht.md) | Kaarten, reizen, hinderlagen, wonden, genezen en doodgaan, met alle getallen om aan te draaien |
| [Eten en dranken](docs/eten.md) | De koks, eten onderweg, dure dranken en runenstenen, met alle prijzen |
| [De tutorial](docs/tutorial.md) | Welke tips een nieuwe speler krijgt, en hoe je er een toevoegt |
| [Architectuur](docs/architectuur.md) | Mappen en modules, router, opslag, spel/ zonder graphics |
| [Gevecht](docs/gevecht.md) | De motor, acties, wapens en pantser, graden, het publiek |
| [Uitrusting](docs/uitrusting.md) | Winkels, items, materiaal per gebied, inventaris en exemplaren, betoveringen, buit |
| [Progressie](docs/progressie.md) | Level en xp, punten, Soulpoints en respec, kenmerken en aanpassingen, moves, prestaties en nieuw spel+ |
| [Makkers](docs/makkers.md) | De band met je makkers, gesprekken, hun missies, hulp in een gevecht, spelletjes |
| [Wereld](docs/wereld.md) | Gebieden, kampen, verhaal, keuzes en de meter, vrij spel, spelmodi |
| [Verhaal](VERHAAL.md) | Verhaalontwerp: tien gebieden, personages, keuzes en raids |
| [UI](docs/ui.md) | Vaste indeling, telefoon staand/liggend, groot scherm, sneltoetsen |
| [Server](docs/server.md) | Opslag, scheidsrechter, ranglijst, raids, tweegevechten, vrienden, berichten, clans, clanchat en clanoorlogen |
| [Toevoegen](docs/toevoegen.md) | Iets maken? Recepten voor een wapen, betovering, kist, baas, gebied, scherm … |
| [Groei](docs/groei.md) | Wat klaarstaat voor veel meer inhoud, en wat je dan eerst moet beslissen |
| [Raidbazen](docs/raidbazen.md) | De vier bazen en hun zestien aanvallen: klaargezet, nog niet in het spel |

### Balans

| Document | Waarover |
|---|---|
| [Werkwijze](docs/balans/README.md) | **Elke wijziging aan wapens of pantser**: zo balanceer je hem |
| [Schaal](docs/balans/schaal.md) | Ontwerp: tiers, levels, groei van schade, leven en pantser |
| [Balancing](docs/balans/balancing.md) | Ontwerp: doelen, de driehoek wapen–pantser, tactiek, grenzen |
| [Rapport](docs/balans/rapport.md) · [Spullen](docs/balans/spullen.md) | Gegenereerd door `npm run balans` |
