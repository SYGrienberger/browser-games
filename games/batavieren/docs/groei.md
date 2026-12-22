# Groeien: veel spullen, gebieden, bazen en samen spelen

Wat er klaarstaat om het spel veel groter te maken, wat nog niet, en welke keuzes er dan eerst gemaakt moeten worden. Recepten staan in [toevoegen.md](toevoegen.md).

## Wat er staat

| Onderwerp | Klaar | Nog niet |
|---|---|---|
| **500 wapens, 500 pantsers** | Een item heeft eigen waarden, los van zijn model. `reeks()` maakt 27 stuks per gebied, stoffen geven één model veel uiterlijken. `npm run inhoud` proeft het met 600 wapens en 750 stukken pantser | De spullen zelf; meer modellen; namen voor tier 11 en hoger (`data/spullen.js`) |
| **Betoveringen** | `MODS` met slot, gewicht en worp; ze werken in het gevecht en staan bij de getallen van een item | Een plek om te betoveren, en een prijs |
| **Zeldzame buit** | `data/kisten.js`, `spel/buit.js`; de server loot. Je verdient ze met vechten en opent ze in het scherm Kisten ([uitrusting.md](uitrusting.md)) | Meer legendarische dingen (`data/items/buit.js`) |
| **20 gebieden** | Een gebied is twee bestanden, een eigen kaart (`data/plaatsen.js`) en een regel in een paar lijsten (stappen bovenin `data/gebieden.js`); de keuring zegt wat er mist | De gebieden; keuzes hieronder |
| **20 bazen** | `MONSTERS` met fases, eigen lijf per bestand in `spel/modellen/` | De bazen. De vier van de raids staan klaar ([raidbazen](raidbazen.md)) |
| **Kapsels** | Een regel in `haar.items` (`spel/figuur/kapsels.js`); de maker toont hem vanzelf | – |
| **Groepen, clans, chat** | Vrienden, berichten, blokkeren en melden, clans met een dorp en oorlogen, meevragen voor een raid, tweegevechten, clanchat, wie er online is, vaste kreten | – |
| **Clandorp** | Vier gebouwen van tien niveaus: een regel in `GEBOUWEN` (`data/clandorp.js`) en een model in `spel/dorp/` | Meer gebouwen; het podium heeft er plek voor vier, daarna moet het kunnen schuiven |

## Eerst beslissen

- **Levels bij 20 gebieden.** Nu is elk gebied 10 levels (`LEVELS_PER_GEBIED`, `data/ervaring.js`) en stopt het bij level 100 (`MAX_LEVEL`, `spel/level.js`): dat past bij 10 gebieden. Voor 20: `MAX_LEVEL` naar 200, of 5 levels per gebied (dan ook `levelVoorGebied` in `spel/balans.js`). Bij 200 krijg je ook twee keer zoveel punten: kijk naar `MAX_PUNTEN`.
- **Sterker per gebied.** Schade groeit 12% per tier (`GROEI`). Bij tier 20 is dat bijna 9 keer zoveel als bij tier 1; de levens moeten dan mee. Reken het door met `npm run balans` voor je tier 11 invult.
- **De kaart.** `/bg/wereld.webp` is 1280×720 kaartpixels en schuift mee; alle tien gebieden van het verhaal staan erop. Voor 20 komt er een tweede kaart: een veld `kaart` op een plek en een knop om te wisselen in `schermen/reis.js`.
- **Hoe zeldzaam.** Een kans van 1 op 500 per kist is bij één kist per dag ruim een jaar. Wie speelt, krijgt er nu ongeveer een per vijf gewonnen gevechten. Bekijk kansen altijd met `npm run inhoud -- --kisten`.

## Samen

Alle stappen zijn klaar. Elke stap is los bruikbaar.

| Stap | Opslag | Adressen (`ROUTES`, `worker/api.js`) |
|---|---|---|
| 1. **Vrienden en meevragen** | Klaar: `worker/sociaal/` ([server.md](server.md)) | `/api/vriend…`, `/api/meevragen` |
| 2. **Inbox** | Klaar: `worker/sociaal/inbox.js` ([server.md](server.md)) | `/api/gesprek/*`, `/api/bericht` |
| 3. **Clans en hun dorp** | Klaar: `worker/sociaal/clans.js` en twee ernaast ([server.md](server.md#clans)) | `/api/clan…`, `/api/clans` |
| 4. **Clanchat** | Klaar: `worker/sociaal/clanchat.js` ([server.md](server.md#clanchat)). Vraagt elke 4 s op; een WebSocket (`worker/raid.js`) kan later | `/api/clan/bericht(en)`, `/api/clan/meld` |
| 5. **Clanoorlogen** | Klaar: `worker/sociaal/clanoorlog.js` ([server.md](server.md#clanoorlog-en-ghosts)) | `/api/clan/oorlog/*` |

- **Eén `Sociaal` voor iedereen**, ook voor clans: zoeken op naam, uitnodigen van vrienden en blokkeren kijken in dezelfde tabellen. Wordt het te druk (duizenden spelers tegelijk), dan krijgt elke clan een eigen Durable Object; de modules praten alleen via `delen` met elkaar, dus die verhuizen heel.
- **De code blijft geheim.** Andere spelers zien alleen het `pid`. Een vriendcode is dus nooit de exportcode.
- **Wat je sterker maakt** (clanbonus, kas) hoort in het grootboek en loopt via een handeling of de server, nooit via de save.
- **Een nieuw Durable Object** heeft een binding én een regel in `migrations` nodig (`wrangler.jsonc`), en een export in `worker/index.js`.
- **Wat spelers typen** gaat altijd door `schoonBericht` en `toezicht.js` (melden, blokkeren, stilzetten). Er spelen misschien kinderen mee.
- **Namen van clans** gaan door `schoneNaam`.
