# Server

Een Cloudflare Worker met Durable Objects. Tegen valsspelen: zie ook de kop van `worker/index.js`.

| Bestand | Rol |
|---|---|
| `index.js` | Begin: alle adressen op een rij, en de exports |
| `api.js` | De adressen (`ROUTES`): controleert het verzoek en roept een Durable Object aan |
| `speler.js` | `Speler`: save, grootboek en het lopende gevecht van één speler |
| `api/sociaal.js` | De adressen voor spelers onder elkaar (vrienden, uitdagen, meevragen) |
| `api/berichten.js` | Berichten, blokkeren, melden en de beheerder |
| `api/clans.js` | Clans: beginnen, erbij, leden, geven, bouwen, de weekkist |
| `api/clanchat.js`, `api/clanoorlog.js` | De clanchat; een oorlog zoeken, aanvallen en de buit |
| `filter.js` | De zeef voor wat spelers typen: `schoneNaam`, `schoonBericht` |
| `ranglijst.js` | `Ranglijst`: de lijst, unieke items |
| `sociaal.js`, `sociaal/` | `Sociaal`: één voor iedereen, met per onderwerp een module: `mensen.js` (kaarten, wie is online), `vrienden.js`, `inbox.js`, `toezicht.js` (blokkeren, melden, stilzetten), `oproepen.js`, `clans.js` (leden en rollen), `clanvragen.js` (verzoeken, uitnodigingen), `clandorp.js` (kas, bouwen, weekkist), `clanchat.js`, `clanoorlog.js` met `oorlogsbeeld.js` en `vechters.js`. `delen.js` zet ze bij elkaar |
| `kaart.js` | De kaart van een strijder: wat anderen van je zien, gezeefd (`kaartVan`); `werkBij` brengt hem naar ranglijst en vrienden |
| `raid.js`, `raid/tafel.js` | `Raid`: één lobby, met WebSockets |
| `scheidsrechter.js` | Een gevecht naspelen (zonder HTTP of opslag) |
| `gemeen.js` | Codes, fouten, en hoe je bij de andere Durable Objects komt |

## Opslag

- De voortgang staat in localStorage en (op de achtergrond) op de server, bij een **exportcode** (een Durable Object per speler, alleen een hash van de code).
- Bij de eerste keer opslaan krijg je ongemerkt een code; die staat in **Meer** (☰). Op een ander apparaat: "Code van een ander apparaat invoeren". Bij het opstarten wint de nieuwste versie.
- `POST /api/nieuw`, `GET/PUT /api/spel` met header `X-Code`.

## Scheidsrechter

Elk gevecht heeft twee lagen: de **regels** (zonder beeld, ook op de server) en het **beeld** (intro, animaties, eindscherm).

1. `data/gevechten.js`: `soortVan(gebied, n)`, `bouwOpzet(save, gebied, n, seed)`, `uitkomstVan(g, ik)`. Regels per gebied in `data/gebied/<id>.regels.js`, per modus in `data/modi/<modus>.regels.js`; de beeldbestanden nemen ze over (`...regels`).
2. Het spel vraagt de opzet (`kern/scheidsrechter.js` → `POST /api/gevecht`); de server bouwt hem met een eigen seed.
3. Na afloop stuurt het spel de actielog (`POST /api/gevecht/klaar`); de server speelt na (`speelNa`, de AI kiest hij zelf) en rekent beloning en ervaring uit (`worker/scheidsrechter.js`). Wat verder meetelt (prikbord, moves, vete, prestaties, ronde) doet `telGevecht` in `spel/tellers.js`, in het spel en op de server op dezelfde plek.

- Het **grootboek** (`GROOTBOEK` in `spel/grootboek.js`): winst, verlies, voortgang, verhaal, vlaggen, overleven, vrij spel, tweegevechten, geld, spullen, level, punten, Soulpoints, kisten, je keuzes in het verhaal, je makkers (`band`), je moves, je vete, je prestaties, je ronde, het prikbord en wat je clan je geeft. De eerste save van een speler telt één keer als beginstand, behalve wat in `VAN_SERVER` staat (moves, xp, kisten, keuzes, vete, prestaties, ronde …). De ranglijst kijkt alleen daarnaar.
- **Een gewonnen gevecht raakt niet kwijt.** Het spel bewaart hem meteen na de laatste klap. Deelde de server het gevecht niet uit (geen verbinding, te laat), dan gaan de seed en de acties in de rij met handelingen en speelt hij het achteraf na (`POST /api/gevecht/na`, `begonnen`). Bij het opstarten gaat eerst alles wat de server nog niet weet naar hem toe, dan pas nemen we zijn stand over.
- De proloog is een gewoon gevecht voor de server (`proloog` in `woud.regels.js`); een nieuwe speler krijgt daarvoor eerst zijn code. `herstelProloog` maakt spelers los die vastzaten toen dat nog niet zo was.
- Afbreken telt als opgegeven. Een melding die niet aankomt, gaat mee bij het opstarten of met het volgende gevecht. Wie een tweegevecht opgeeft, krijgt geen xp.
- Je **tocht** (`save.tocht`: waar je bent, je wonden, eten, dranken, bedden) staat ook in het grootboek. De server laat een gevecht alleen toe op de plek waar je bent (`plaatsBij`), en telt een niet afgemaakt gevecht als opgegeven; het spel doet bij het opstarten hetzelfde (`weggelopen` in `kern/scheidsrechter.js`). Stond er bij een nieuw gevecht nog een open, dan betaal je daarvoor, maar blijf je staan waar je intussen bent (`sluitOud`): anders zou de server elk volgend gevecht weigeren.
- **Handelingen** (`spel/handelingen.js`): reizen, kiezen bij een ontmoeting onderweg (`weg`), een kracht kiezen bij Overleven (`kracht`), vluchten, slapen, eten, een bed, eten of dranken kopen, spullen kopen, verkopen, verven, aantrekken, punten verdelen (`verdeel`), een kist openen, kiezen in het verhaal, alles met je makkers, een move kopen, een prestatie ophalen, opnieuw beginnen. Het spel voert ze meteen uit (`kern/handel.js`), zet ze in een wachtrij (`batavieren-handelingen`) en stuurt ze naar `POST /api/handeling`; de server weigert wat niet mag (422). Uids zijn voorspelbaar (`save.teller`). Een handeling met toeval (`LOOT`) wacht op de server.
- **De server wint**: is de wachtrij leeg, dan neemt het spel het grootboek over (`neemOver`), ook als hij een handeling afkeurde. Ben je daardoor ergens anders, dan tekent `bijVerplaatst` (`main.js`) de kaart of het kamp opnieuw. Offline of zonder code blijft alles in de rij tot er weer verbinding is; in de demo speel je alleen lokaal.
- **Unieke items** (`uniek: true`): er bestaat er maar één; de eerste krijgt hem (tabel `uniek`).

## Ranglijst

Wie Noviomagus heeft uitgespeeld (`ranglijstOpen()`, `STAD_KLAAR`) staat erop: naam, uiterlijk, uitrusting, level, overwinningen, gebied, laatst gespeeld. Uitzetten: **Meer → Instellingen → Op de ranglijst**.

- Eén Durable Object `Ranglijst` met SQLite. `GET /api/ranglijst?soort=level|sterk|actief|online`.
- Publiek id: hash van de code (`pidVan`, `mijnPid`); de code zelf komt nooit op de lijst. `kaartVan()` (`kaart.js`) schoont op.

| Tegen valsspelen | |
|---|---|
| Schrijven | alleen vanaf de site zelf (Origin), max 30× per minuut |
| Overwinningen | hooguit 3 + 2 per minuut sinds je code of je vorige plek |
| Namen | letters, cijfers en `' - .`; scheldwoorden worden "Batavier" (`schoneNaam()`) |
| Bron | overwinningen en voortgang uit het grootboek, niet uit de save |

Een nieuwe lijst: een `soort` in `Ranglijst.lijst()` (met de juiste `ORDER BY`) en een regel in `SOORTEN` (`schermen/ranglijst.js`).

## Raids

Twee tot vier spelers samen tegen een sterke vijand, om de beurt. Een raidbaas staat als paarse speld op de kaart van zijn gebied zodra hij `open` is; daar, of in het kamp bij Raids, maak je een raid (code van 5 tekens) of doe je mee. Wie hem maakte, begint, en nooit alleen. Je mag een raid zo vaak doen als je wilt.

Elke overwinning geeft een kist met 10% kans op de legende van die baas. Bij de vijfde overwinning krijg je hem zeker (`ZEKER` in `raid.regels.js`; de telling staat in `save.raids`, in het grootboek).

| Bestand | Rol |
|---|---|
| `data/raids.js` | De raids; de vijand groeit mee met het aantal spelers, en met het level van de sterkste |
| `data/modi/raid.regels.js` | Opzet uit alle saves, beloning (`verwerk`) |
| `spel/gelijk.js` | Iedereen op het level van de sterkste (hieronder) |
| `spel/raidtafel.js` | Verloop zonder netwerk: lobby, beurt, klok (30 s per zet plus kijktijd voor wat er net gebeurde, daarna verdedig je) |
| `schermen/raid/oproep.js` | De raidbaas op de kaart: zijn buit, en je vrienden verzamelen |
| `worker/raid.js` | Durable Object `Raid` per code, WebSocket per speler (hibernation) |
| `kern/raid.js`, `schermen/raid.js` | Verbinding en lobby; andere spelers hebben besturing `"afstand"` |

- **Eén level**: iedereen vecht alsof hij het level van de sterkste heeft, alleen in dit gevecht; in een tweegevecht ook. Wie lager zit, krijgt punten bij, verdeeld zoals hij zelf verdeelt, en zijn wapen, pantser en schild tellen alsof ze uit het gebied van de sterkste komen (`verjong` in `achterstand.js`). Zeldzaamheid, stappen bij de smid, betoveringen en moves blijven van jezelf. Een raid moet je nog wel zelf open hebben. Getest in `scripts/check/gelijk.js`.
- **Voornemens** gaan mee met de stand (`plannen`): alle spelers zien wat de vijand van plan is.
- **Verbinding kwijt**: alleen je eigen beurt wordt korter. **Weg**: de computer speelt je strijder verder zolang er nog iemand is; kom je terug, dan krijg je hem weer.
- **Kreten** (`roep`): alleen een nummer uit `KRETEN` (`data/raids.js`) gaat over de lijn, nooit vrije tekst, hooguit één per 1,5 s.

### Samen overleven

Een tafel op de raid-server (`raid: "golven"`): twee tot vier spelers, golf na golf, tot iedereen ligt. In elk kamp waar je het Woud hebt gehaald: Raids, Samen overleven.

- `data/modi/samen.regels.js`: de vijanden per golf en de beloning. Hoe zwaar het is volgt uit het verste gebied van de spelers, de golf en hoeveel jullie zijn (`ZWAAR`).
- `spel/golftafel.js`: na een gewonnen golf staat de tafel op `"tussen"`. Iedereen kiest een kracht (bericht `kracht`), hoogstens een minuut; wie niet kiest, krijgt er een door het lot. Je krachten en je leven gaan mee naar de volgende golf.
- Verloren: goud per golf, per vijf golven een kist, en het record in `save.overleven.samen` (los van je eigen record).
- Controle: `node scripts/check.js golven`. Kijken: `?demo&samen=lobby`, `kies` of `gekozen`.

## Tweegevechten

Live 1 tegen 1 met iemand die **online** is (groen bolletje op de ranglijst en bij je vrienden): **Uitdagen**, de ander krijgt een balkje (niet midden in een gevecht).

- Een tafel op de raid-server (`raid: "duel"`, `DUEL` in `data/raids.js`; `duelRegels`, `tafelRegels(id)`). Uitdager links (`"a"`); de ander staat rechts, en zijn naam, leven en loopknoppen draaien mee (`loopZet` in `ui/hud/keuzes.js`).
- Telt **apart** (`save.duel = { w, v }`, ⚔ w–v op de lijst); winnen geeft 25 sestertii.
- Weglopen is verliezen; verbinding kwijt → na 8 s verdedig je vanzelf.
- Een uitdaging is een oproep (hieronder): 2 minuten open, hooguit 3 tegelijk. Een vriend kun je ook uitdagen als hij niet op de ranglijst wil staan.

## Vrienden en oproepen

| Bestand | Rol |
|---|---|
| `worker/sociaal/` | De regels, met SQLite; getest in `scripts/check/vrienden.js` (zonder Cloudflare) |
| `kern/oproepen.js` | "Ik ben er" (`GET /api/hier`, elke 8 s; wie nog geen tweegevechten doet elke 20 s; online = afgelopen 30 s) en het balkje. Een nieuwe soort oproep: een regel in `SOORTEN` |
| `kern/vrienden.js`, `schermen/vrienden.js` | Opvragen en het scherm Vrienden |
| `schermen/raid/meevragen.js` | Vrienden meevragen vanuit de lobby van een raid |
| `schermen/spelers/` | Een andere speler laten zien (rij, bordje op het podium): voor ranglijst en vrienden |

- Je vraagt iemand met zijn **vriendcode** (6 tekens; niet de exportcode) of vanaf de ranglijst. De ander moet ja zeggen. Wie niet op de ranglijst staat, is alleen met zijn code te vinden.
- **Nee** hoort de vrager niet; hij kan het 14 dagen niet nog eens vragen. Hoogstens 50 vrienden en 20 open verzoeken, 10 pogingen per minuut.
- Een **oproep** (`duel`, `raid`) hoort bij een lobby en vervalt als die begint of leeg raakt. Meevragen kan alleen vrienden die online zijn en de raid al mogen doen.
- Elk adres controleert eerst de code; een pid alleen bewijst niets.

## Berichten

Vrienden sturen elkaar berichten (vrije tekst). Ze staan op de server, dus ze komen ook aan als de ander er niet is.

| Bestand | Rol |
|---|---|
| `worker/sociaal/inbox.js`, `toezicht.js` | De regels; getest in `scripts/check/berichten.js` |
| `kern/berichten.js`, `schermen/gesprek.js`, `schermen/vrienden/berichten.js` | Opvragen, het gesprek (kijkt elke 4 s) en de lijst |
| `schermen/spelers/praatvak.js` | De berichten met het tikvak, ook voor de clanchat |

- Alleen tussen vrienden; hoogstens 300 tekens en 15 per minuut. Per gesprek blijven er 200 staan, hoogstens 90 dagen.
- **De zeef** (`schoonBericht`): scheldwoorden worden `***`; links, mailadressen en telefoonnummers gaan eruit. Wat bewaard wordt, is al gezeefd.
- **Blokkeren**: geen vrienden meer, en geen verzoeken of uitdagingen. De ander hoort dat niet. Terugdraaien: onderaan de lijst met vrienden.
- **Melden**: de laatste 20 berichten gaan naar de beheerder. Die ziet in Vrienden het deel Meldingen, en kan iemand een week stilzetten (`STIL_MS`).
- **De beheerder**: zet zijn vriendcode in `BEHEER` (`wrangler.jsonc`). Zolang dat leeg is, blijven meldingen staan en leest niemand ze.

## Clans

Een clan bouwt samen een dorp. Leden geven sestertii aan de kas, de leider en de oudsten bouwen, en iedereen krijgt daar voordeel van.

| Bestand | Rol |
|---|---|
| `data/clandorp.js` | De gebouwen: wat ze kosten, hoe lang het duurt, wat ze geven. Voor spel en server |
| `worker/sociaal/clans.js`, `clanvragen.js`, `clandorp.js` | De regels; getest in `scripts/check/clans.js` |
| `spel/clan.js` | Wat de clan in een gevecht geeft: `metClan` (geld) en `clanXp` (ervaring) |
| `spel/dorp.js`, `spel/dorp/` | Het dorp in 3D, een bestand per gebouw |
| `kern/clan.js`, `schermen/clan.js`, `schermen/clan/` | Opvragen en het scherm, een bestand per deel op de rail |

- **Rollen**: leider, oudste, lid. Oudsten nemen mensen aan, zetten leden eruit en bouwen; alleen de leider deelt rollen uit en verandert het schild. Gaat de leider weg, dan volgt de oudste op die er het langst is (anders het lid). Is de laatste weg, dan is de clan er niet meer.
- **Erbij**: met de clancode of bij een open clan meteen; anders vraag je het. Een nee hoort de vrager niet. Uitnodigen kan alleen vrienden. Wie eruit is gezet, komt er niet zomaar weer in, en de clan krijgt een nieuwe code.
- **Bouwen**: één gebouw tegelijk, nooit hoger dan de grote hal. Er loopt geen klok op de server: is de tijd om, dan maakt `stand()` de bouw af zodra iemand kijkt.
- **Het voordeel**: aan het begin van elk gevecht vraagt de server het op (`clanVan`) en zet hij het in het grootboek (`save.clan = { id, naam, goud, xp }`). Het spel krijgt hetzelfde terug, dus beide rekenen gelijk. Elke `verwerk` in `data/` gaat door `metClan`, behalve het tweegevecht.
- **Weekkist**: wie deze week (maandag tot en met zondag) minstens `MIN_GIFT` gaf, haalt er een op. Ook wie van clan wisselt, krijgt er hoogstens één keer per week.
- **Geld en kisten** staan bij de speler, de clan bij `Sociaal`. Betalen gaat dus in twee stappen; mislukt de tweede, dan komt het geld terug (`betaal`, `api/clans.js`).

### Clanchat

`worker/sociaal/clanchat.js` (getest in `scripts/check/clanchat.js`), `worker/api/clanchat.js` en `schermen/clan/chat.js`.

- Dezelfde zeef, grenzen en stilstand als berichten tussen vrienden. Per clan blijven er 200 staan, hoogstens 90 dagen.
- Je leest wat er geschreven is sinds je bij de clan kwam. Van wie je blokkeerde, zie je niets.
- Een melding gaat over één iemand: de beheerder leest de laatste 20 berichten tot en met zijn laatste, met de namen erbij.
- Er komt één balkje per keer dat er iets nieuws is, niet bij elk bericht (`ongelezen` geeft het eerste dat je niet las).

### Clanoorlog en ghosts

Twee clans vechten een dag lang tegen elkaars **ghosts**. Een ghost is een speler zoals hij nu is: zijn uitrusting, zijn level en zijn speelstijl.

| Bestand | Rol |
|---|---|
| `data/clanoorlog.js` | De getallen (duur, aanvallen, beloning), sterren tellen, wie wint |
| `data/nepclans.js` | De clans van het spel zelf, met hun vaste spelers |
| `spel/speelstijl.js` | De opname van hoe iemand vecht: `noteer`, `voegBij`, `kiesStijl`, `stijlTekst` |
| `worker/sociaal/clanoorlog.js`, `oorlogsbeeld.js`, `vechters.js` | De regels, wat een clan ervan ziet, en de ghost van elke speler |
| `worker/api/clanoorlog.js` | `POST /api/clan/oorlog/{zoek,stop,meedoen,gevecht,buit}`; de stand zit in `GET /api/clan` |
| `data/modi/oorlog(.regels).js`, `schermen/clan/oorlog.js` | Het gevecht en het scherm |

- **Zoeken**: de leider of een oudste begint. Een clan past als het level gemiddeld hoogstens `MAX_VERSCHIL` scheelt en geen van beide twee keer zo groot is. Is er na `ZOEKTIJD` geen echte clan, dan komt er een uit `nepclans.js`.
- **Aanvallen**: twee per strijder. Een aanval is op zodra hij begint, dus afbreken levert niets op. Per vijand telt het beste gevecht. De server kiest de tegenstander (`/api/gevecht` weigert `oorlog`) en speelt het gevecht na; zonder server is er geen gevecht (`viaServer`).
- **De speelstijl** leert de server bij elk nagespeeld gevecht: per situatie wat je deed en wat je had kunnen doen (opslag `stijl` bij de speler, ongeveer je laatste vijftien gevechten). Is er weinig gezien, dan kiest de gewone AI mee. Een ghost laat zijn plan niet zien.
- **Een kopie**: bij het begin legt de oorlog elke strijder vast. Vechtwaarden en de stijl zelf blijven op de server; anderen zien alleen een paar woorden.
- **Nepclans**: vaste namen, gezichten en karakters. Hun kracht komt van jullie eigen strijders, zodat het op elk level spannend is (`scripts/check/nepclans.js`: je wint ongeveer 50 tot 75%). In beeld staat dat ze bij het spel horen.
- **Geen klok**: `stand()` begint en beëindigt een oorlog zodra iemand kijkt.
