# Groeien: veel spullen, gebieden, bazen en samen spelen

Wat er klaarstaat om het spel veel groter te maken, wat nog niet, en welke keuzes er dan eerst gemaakt moeten worden. Recepten staan in [toevoegen.md](toevoegen.md).

## Wat er staat

| Onderwerp | Klaar | Nog niet |
|---|---|---|
| **500 wapens, 500 pantsers** | Een item heeft eigen waarden, los van zijn model. `reeks()` maakt 27 stuks per gebied, stoffen geven één model veel uiterlijken. `npm run inhoud` proeft het met 600 wapens en 750 stukken pantser | De spullen zelf; meer modellen; namen voor tier 11 en hoger (`data/spullen.js`) |
| **Betoveringen** | `MODS` met slot, gewicht en worp; ze werken in het gevecht en staan bij de getallen van een item | Een plek om te betoveren, en een prijs |
| **Zeldzame buit** | `data/kisten.js`, `spel/buit.js`; de server loot. Je verdient ze met vechten en opent ze in het scherm Kisten ([uitrusting.md](uitrusting.md)) | Meer legendarische dingen (`data/items/buit.js`) |
| **20 gebieden** | Een gebied is drie bestanden en een regel in vier lijsten; de keuring zegt wat er mist | De gebieden; keuzes hieronder |
| **20 bazen** | `MONSTERS` met fases, eigen lijf per bestand in `spel/modellen/` | De bazen |
| **Kapsels** | Een regel in `haar.items` (`spel/figuur/haar.js`); de maker toont hem vanzelf | – |
| **Berichten, groepen, clans, chat** | Vrienden, meevragen voor een raid, tweegevechten, wie er online is, vaste kreten | Alles hieronder onder Samen |

## Eerst beslissen

- **Levels bij 20 gebieden.** Nu is elk gebied 10 levels (`LEVELS_PER_GEBIED`, `data/ervaring.js`) en stopt het bij level 100 (`MAX_LEVEL`, `spel/level.js`): dat past bij 10 gebieden. Voor 20: `MAX_LEVEL` naar 200, of 5 levels per gebied (dan ook `levelVoorGebied` in `spel/balans.js`). Bij 200 krijg je ook twee keer zoveel punten: kijk naar `MAX_PUNTEN`.
- **Sterker per gebied.** Schade groeit 12% per tier (`GROEI`). Bij tier 20 is dat bijna 9 keer zoveel als bij tier 1; de levens moeten dan mee. Reken het door met `npm run balans` voor je tier 11 invult.
- **De kaart.** `/bg/kaart.webp` is één beeld van 640×360, met ruimte voor ongeveer tien plekken. Voor 20 komt er een tweede kaart: een veld `kaart` op een plek en een knop om te wisselen in `schermen/reis.js`.
- **Hoe zeldzaam.** Een kans van 1 op 500 per kist is bij één kist per dag ruim een jaar. Wie speelt, krijgt er nu ongeveer een per vijf gewonnen gevechten. Bekijk kansen altijd met `npm run inhoud -- --kisten`.

## Samen (ontwerp, niet gebouwd)

Bouw in deze volgorde; elke stap is los bruikbaar.

| Stap | Opslag | Adressen (`ROUTES`, `worker/api.js`) |
|---|---|---|
| 1. **Vrienden en meevragen** | Klaar: `worker/sociaal/` ([server.md](server.md)) | `/api/vriend…`, `/api/meevragen` |
| 2. **Inbox** (ook als iemand offline is) | Een module `worker/sociaal/inbox.js` met een tabel `bericht`; een regel in `DELEN` (`sociaal/delen.js`) en een deel op de rail van `schermen/vrienden.js` | `GET /api/berichten`, `POST /api/bericht` |
| 3. **Clans** | Nieuw Durable Object `Clan` per clan: leden, rol, wapen (kleuren en patroon van een schild), kas. De speler bewaart alleen `clan: id` | `POST /api/clan`, `…/lid`, `GET /api/clan/*` |
| 4. **Chat** | In het `Clan`-object: de laatste 100 berichten, WebSocket zoals `worker/raid.js` | `GET /api/clan/*` (WebSocket) |

- **De code blijft geheim.** Andere spelers zien alleen het `pid`. Een vriendcode is dus nooit de exportcode.
- **Wat je sterker maakt** (clanbonus, kas) hoort in het grootboek en loopt via een handeling of de server, nooit via de save.
- **Een nieuw Durable Object** heeft een binding én een regel in `migrations` nodig (`wrangler.jsonc`), en een export in `worker/index.js`.
- **Chat: begin met vaste zinnen** (zoals `KRETEN`: alleen een nummer over de lijn). Vrije tekst kan pas met: blokkeren, melden, een filter (`schoneNaam` is alleen voor namen), een limiet per minuut, en iemand die meldingen bekijkt. Er spelen misschien kinderen mee.
- **Namen van clans** gaan door `schoneNaam`.
