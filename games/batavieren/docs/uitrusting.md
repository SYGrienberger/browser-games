# Uitrusting

## Winkels

- `data/winkels.js`: per gebied een smid en kleermaakster, met interieur (`public/bg/winkel/*.webp`), de plek van de toonbank en de verkoper.
- Elke verkoper heeft een uiterlijk en **15 ingesproken regels**: welkom (5), niks (3, als je de vorige keer niks kocht), gekocht (3), duur (2), dag (2). Elke regel is uniek: de opname hangt aan de tekst.
- `schermen/winkel.js` (`ga("winkel", gebied, "smid" | "kleermaker")`): de verkoper staat achter de toonbank, een uitsnede van de achtergrond die over hem heen ligt.
- Kopen: nog eens kopen kan (munt-knop). Verkopen: ongeveer een derde (twee keer tikken: "Zeker?").

## Magie

Bij Wiske (de Venen) en Gunna (het Hoogland) betover je je eigen wapen of pantser: `data/betovering.js` (welke spreuk, waarop, prijs), handeling `betover` (`spel/betoveren.js`), scherm `schermen/magie.js`. Een ding draagt één gekochte spreuk; een nieuwe vervangt hem. De eerste spreuk van Wiske is gratis.

## Legendarische wapens

Eén exemplaar, met eigen betoveringen, verstopt achter een missie die je pas ziet als je een andere hebt gedaan. Nu onder meer: het Zwaard van de Laatste Wacht (Castellum, missie `wacht`). De rest staat in `VERSTOPT` (`data/items/legendes.js`).

Aan het einde van het verhaal krijg je een legendarisch sieraad dat bij jouw einde hoort (`EINDBUIT`, uitgedeeld door `gebied/vetera.regels.js`). Je krijgt er één; versloeg je Calvus al voordat dit bestond, dan krijg je het bij je volgende overwinning op hem.

Elke raidbaas heeft een eigen legende (`RAIDBUIT`) die je nergens anders vindt: 10% kans per kist, en zeker bij de vijfde overwinning ([server.md](server.md#raids)).

## Epische stukken en sets

120 stukken met een eigen naam, die je alleen in kisten vindt: per gebied een set van acht, drie losse epische stukken en één legendarisch stuk (`data/items/episch/`, gebouwd door `bouw.js` daar).

- **Setbonus**: bij 2, 4, 6 en 8 gedragen stukken (`SETS`, `spel/sets.js`). 2 is een beetje stat, 4 een speelstijl, 6 en 8 een bijzondere eigenschap uit `spel/mods/bijzonder.js`. Die eigenschappen loot je nooit als betovering.
- **Eigen truc**: elk los episch stuk kan één ding dat niets anders kan (`KUNSTEN`, `spel/mods/kunsten.js`, met het id van het stuk). Je kunt erop spelen ("loop, dan is je volgende treffer harder") en je ziet hem in het gevecht. Hij hoort bij het item (`it.kunst`), dus ook wie het stuk al had, heeft hem.
- **Epische kans**: ongeveer 10% per kist van een gebied, 11% van een raidbaas en 30% uit de kist van een grote raid. Heb je pech, dan zit er in elke 8e kist (raid: elke 3e) zeker iets episch: `zeker`, geteld in `save.pech` per soort kist. Je krijgt eerst wat je nog niet hebt.
- **Legendarische kans**: 1 op 200 per kist van dat gebied, 1 op 50 uit een raidkist (`VONDSTKANS` in `data/kisten/gebieden.js`). Zonder grens: dit moet zeldzaam blijven.
- **Inruilen** (`schermen/kisten/ruilen.js`, handeling `ruil` in `spel/slopen.js`): in de Verzameling lever je drie epische stukken in voor een setstuk dat je zelf kiest. Ze moeten uit het gebied van die set komen of van later, en je mag ze niet dragen. Losse stukken en legendes krijg je zo niet.
- **Verzameling** (`schermen/verzameling.js`, knop bij Kisten en Spullen): `save.gevonden` onthoudt wat je ooit had, ook als je het verkoopt. Een legendarisch stuk is geheim tot je het vindt. Waar iets te vinden is, volgt uit de data (`data/vondsten.js`).
- `pech` en `gevonden` komen van de server (`VAN_SERVER`).

Bekijken: `?demo&ver=rijn:4&kamp&set=runenzang` (elk gebied vanaf Castellum) en `?demo=4&kamp=noviomagus&verzameling`.

## Items

`data/items.js` is de catalogus: naam, prijs, look, `waar` (in welke gebieden te koop, of bij `buit` te vinden), `tab`, eventueel `eis`, `bonus`, `aanpassingen`, `zwaar`, `uniek`. De items staan per soort in `data/items/`.

- **Uiterlijk en waarden zijn los.** `look: { id, stof }` kiest een model en een stof (`data/stoffen.js`); `wapen` of `pantser` op het item zijn de waarden. Weggelaten: die van het model (`WAPENS`, `PANTSER`). Lees ze altijd met `wapenVanItem(it)` / `pantserVanItem(it)` of `waarden(x)`, nooit rechtstreeks op de look.
- **Klasse, stof en stijl.** Een look heeft drie delen: `id` is de klasse (daar rekent en beweegt het gevecht mee), `stof` de kleur en `stijl` het model. Van elke soort zijn er minstens twintig verschillende modellen (`spel/figuur/stijl/`); `data/stijlen.js` zegt welk model in welk gebied hoort. Een item krijgt zijn stijl vanzelf van zijn gebied (`EIGEN` voor de uitzonderingen), een tegenstander, verkoper of kok van zijn `streek`, en in het vrije spel wordt er geloot uit wat daar gedragen wordt. Een stijl verandert nooit een waarde.
- **Een heel gebied tegelijk**: `reeks()` (`data/items/reeks.js`) maakt 27 items met waarden uit het balansmodel. Alleen de negen gewone (A) zijn te koop.
- **Afstandswapens** (`data/items/afstand.js`): drie per gebied, uit één tabel. De waarden komen van het model (`AFSTANDSWAPENS`) maal dezelfde groei per gebied als gewone wapens, prijs en eis uit `gebied/trappen.js`; alleen de schade groeit, nooit de munitie.

### Winkel of kist

- **Toverkleding** (`data/items/tover.js`): vanaf Noviomagus per gebied een gewaad (borst), een kap (helm) en een amulet (sieraad), uit één tabel, bij de kleermaakster en in de kist van dat gebied. Ze geven spreukkracht (`bonus: { spreuk }`), vragen punten in spreukkunst, en houden driekwart tegen van licht pantser. De betovering Betoverd (`bezeten` in `spel/mods.js`) legt spreukkracht op kap, borst, mantel of sieraad; Wiske en Gunna verkopen hem.
- **De winkels verkopen de basis**: vanaf gebied 3 van elke soort wapen en pantser één gewone, zonder extra's behalve leven, plus drie afstandswapens, drie stukken toverkleding en van elke soort kleding een paar snitten (de tweede staat in `data/items/stijlkleren.js`: zelfde prijs en waarden, ander model). In het Woud en Noviomagus zijn het er een paar meer (twee speren, twee zwaarden).
- **De kisten hebben de rest**: de zware (B) en lichte (C) varianten, en wat bijzonders. Die hebben `buit: true`; `waar` zegt dan in de kisten van welk gebied ze zitten. Wat een speler al had, houdt hij.

Alles uit de winkel is `gewoon`. Uit een kist krijgt een exemplaar zijn eigen zeldzaamheid (`goed`, `zeldzaam`), met betoveringen. `episch` en `legendarisch` zijn alleen stukken met een eigen naam.

### Verbeteren (level 2 tot 6)

De smid verbetert wapens, schilden en pantser, de kleermaakster kleren en sieraden: de afdeling Verbeteren (`schermen/winkel/smeden.js`), handeling `verbeter` (`spel/smeden.js`), getallen in `spel/niveau.js`. In beeld heet niveau 0 level 1, en niveau 5 level 6.

- Het lukt altijd. De stappen kosten 30, 50, 80, 120 en 170% van de prijs van het ding: samen vier en een half keer de prijs.
- Per stap: 5% schade (samen minstens 1 erbij), 3% bescherming, 14% stevigheid, 4% minder schade door je schild, 10% leven. Je ziet dus elke stap verschil.
- Een basiswapen op niveau 5 is ongeveer zo goed als een los episch wapen. Epische stukken en legendes kunnen ook beter, maar zijn duurder. Basisspul dat helemaal af is, wint van een hele set waar nog niets aan gedaan is: ook een set moet dus langs de smid.
- Bij verkoop krijg je er weinig van terug: je geld zit erin.
- **Schroot** (`spel/slopen.js`, `save.schroot`, in het grootboek): een ding slopen (handeling `sloop`) geeft anderhalf keer de verkoopprijs. Een stap betaal je vanzelf tot de helft met schroot (`betaling` in `smeden.js`). Verkopen geeft minder, maar geld kun je overal voor gebruiken: dat is de keuze. Kopen of verbeteren om te slopen loont nooit (`scripts/check/slopen.js`).
- Het balansmodel speelt dit na in hoofdstuk 9 ([balans/README.md](balans/README.md)).  `data/geschiedenis.js` geeft per item een of twee zinnen echte geschiedenis.

### Een extra kiezen (Lv 4 en Lv 6)

Op Lv 4 en op Lv 6 kiest de speler voor een wapen, schild of stuk pantser één van drie extra's: gratis en voorgoed. Kleren en sieraden hebben ze niet.

- Alles staat in `spel/extras.js`: `EXTRAS` (wat hij doet) en `KEUS` (welke drie, per soort ding). Op het exemplaar staat `extra: [id, id]`, de handeling is `extra` (`spel/smeden.js`).
- Wie iets al verder verbeterd had, mag alsnog kiezen: in de lijst staat dan "kies een extra".
- De drie wegen ongeveer even zwaar: een strijder met tegen zonder zo'n extra wint 50 tot 56% (op alle stukken waar hij past). Let op bij leven dat elke beurt terugkomt: op vier stukken pantser tegelijk loopt dat uit de hand.
- Een nieuwe extra: een regel in `EXTRAS`, hem in `KEUS` zetten, en `npm run balans`. `scripts/check/verbeteren.js` kijkt of hij op elk ding iets doet.

### Het smeedmoment

Een stap zetten opent een kaart (`schermen/winkel/smeedkaart.js`, onderdeel `smeedstuk`): drie klappen met vonken, dan het level en elk getal van oud naar nieuw (`beterRegels` in `ui/stats/beter.js`). Vanaf die kaart zet je meteen de volgende stap; een tik slaat het hameren over. Op Lv 4 gaat een ding glanzen, op Lv 6 gloeien (`glansVan` in `spel/inventaris.js`).

### Trek het beste aan

Boven je tas, als er iets beters in zit. `besteAan(save)` (`ui/stats/beste.js`) kiest per plek met hetzelfde oordeel als de + en −, probeert ook elke hele set, neemt alleen wat je mag dragen en laat elke move werken die nu werkt. Met Terug draag je weer wat je had. `check.js beste` bewaakt dat.

### Leven op pantser

Helm, borst, armen, benen en schild geven vanaf Castellum leven, elk gebied een kwart meer (`pantserLeven` in `data/items/gebied/bouw.js`). Episch pantser geeft 30% meer, een legende 50%.

### Oud spul

Een wapen, schild of stuk pantser uit een eerder gebied telt minder mee: schade, bescherming, stevigheid en blokken gaan omlaag (`spel/achterstand.js`). Leven, bonussen, sets en betoveringen blijven heel.

- Eén gebied terug kost 9%, twee een kwart, drie bijna de helft. Vijf stappen bij de smid schelen een half gebied, episch een kwart en legendarisch driekwart.
- Alleen op je tocht (`blijvend` in `spel/tocht.js`): niet in een raid, een tweegevecht of bij de stropop.
- De schermen rekenen met het gebied waar je nu bent (`nrNu`), dus de + en − in je tas kloppen met het gevecht. De tekst "Oud spul" komt uit `ui/stats/oud.js`.
- Een item zonder `waar` of `vondst` (een legende achter een missie) heeft `tier`: het nummer van zijn gebied. `check.js achterstand` controleert dat.

### De trap: waar spullen van gemaakt zijn

Elk gebied heeft een eigen materiaal, dat bij je rang in het verhaal past: `TRAP` in `data/spullen.js` (hout en steen, koper en brons, legerijzer … verguld staal). `reeks()` neemt daar vanzelf de stof van; `check.js balans` controleert dat elk gebied een bestaande stof heeft en op de goede plek staat.

- Wat je in een gebied koopt, wint of bij een vrije tegenstander ziet, is van het materiaal van dat gebied of eerder. IJzer krijg je pas in gebied 3. Alleen soldaten van Rome dragen het eerder.
- De wapens van steen hebben eigen modellen (`spel/figuur/stenen.js`). De id's van oude items bleven gelijk (`framea` heet nu Steenspeer), dus oude saves houden hun spullen.

`data/spullen.js` heeft de namen van alle spullen per gebied (tier 1–10, A/B/C). De getallen komen uit het balansmodel: zie [balans/schaal.md](balans/schaal.md).

## Inventaris

- `save.inventaris`: alle exemplaren, `{ uid, basis, verf?, niveau?, zeldzaam?, mods? }`. Het eerste exemplaar van een soort heeft het item-id als `uid`, een volgende `basis~xxxx` (`basisVan(uid)` werkt overal).
- `save.aan`: per slot de `uid` van wat je draagt. "Niks" is geen exemplaar: daar staat het item-id (`LEEG`). Gratis spul heb je altijd.
- Elk exemplaar heeft eigen kleuren (`verf`). Pantser dat in een gevecht kapot gaat, is daarna weer heel.
- Er passen `MAX_TAS` spullen in je tas (kopen en kisten openen stopt daar; een beloning krijg je altijd).
- **`waarden(x)`** in `spel/inventaris.js` is de enige plek waar de waarden van een exemplaar ontstaan: catalogus + `niveau` (`spel/niveau.js`) + `mods`.
- Oude saves (v3: `bezit`, `slijt`, één `verf`) worden bij het laden exemplaren (`naarExemplaren`).

## Mods

`spel/mods.js`: eigenschappen van uitrusting (betoveringen, elementen). `pas` past de waarden aan; `beurt`, `bijRaak` en `bijGeraakt` worden aangeroepen vanuit `strijd.js` (alleen `g.rnd` voor toeval). Een element is een regel in `SOORTEN`, weerstanden in `PANTSER` en een mod die een deel van de klap omzet (`meng`). Voorbeeld: `drakenvuur` op de drakentand.

Met `op`, `gewicht` en `rol` is een mod ook als betovering te vinden. `ZELDZAAM` (`spel/inventaris.js`) zegt hoeveel er op een exemplaar passen: goed 1, zeldzaam 2. Epische en legendarische stukken hebben hun eigen, vaste mods (`mods` op het item).

## Buit

Een kist (`data/kisten.js`) heeft een kans per zeldzaamheid en een lijst `vast` met losse stukken met een heel kleine kans. `save.kisten` zijn je dichte kisten.

Je verdient een kist (de soort hoort bij het gebied, `gebied` in `data/kisten.js`) met:

| Gevecht | Kist |
|---|---|
| Vrij spel | elke 5e overwinning in dat gebied (`KIST_PER`) |
| Overleven | elke 5e golf |
| De baas van een gebied | de eerste keer |
| Missie | de eerste keer, als `beloning.kist` er staat |
| Raid | elke keer dat je wint, als `beloning.kist` er staat |

Welk gevecht een kist geeft, staat dus vast: `verdienKist` in de `verwerk`-functies, hetzelfde in spel en server. Verloren gevechten en tweegevechten geven niets. Je bewaart er hoogstens `MAX_KISTEN`; daarna krijg je er geen bij, en dat staat op het eindscherm (`data/gebied/kistregel.js`).

### Kisten kopen

De kistenkoopman staat in elk kamp (bordje Kisten, toets V): `data/koopman.js` (wat hij heeft, kansen, grens per dag), `spel/koopman.js` (prijs en loten, handeling `gok`), `schermen/koopman.js`.

- Alles komt uit het gebied van dat kamp, ook wat de winkels verkopen, maar altijd met minstens één betovering. Nooit een legende: die verdien je met vechten.
- De prijs is een aantal keer wat zo'n ding daar gemiddeld kost: 1,2 keer voor een gewone kist, 3 keer voor de pronkkist (30% episch).
- Per dag drie gewone samen en één pronkkist (`PER_DAG`, geteld in `save.koopman`). Zo blijft vechten de moeite waard.
- Verkopen wat erin zat levert altijd minder op dan de kist kostte (`scripts/check/koopman.js`).

### Kisten openen

- Openen: het scherm Kisten (`schermen/kisten.js`, via Spullen, of toets C in het kamp), met de kansen erbij. De kaart met wat erin zat: `schermen/kisten/openen.js`.
- Iets bijzonders brengt bij verkoop meer op (`waard` in `ZELDZAAM`).
- `spel/buit.js` loot: eerst `vast` (legendes), dan de zeldzaamheid (of zeker episch, bij pech), dan het ding, dan de betoveringen.
- **Alleen de server loot**, met toeval dat niemand kent, bij de handeling `open`. Gebruik nooit de seed van het gevecht: die kent de speler al. Het spel wacht op het antwoord (`vraag` in `kern/handel.js`).
- Kisten komen nooit uit de save van de speler (`VAN_SERVER` in `spel/grootboek.js`).

## Het scherm Spullen

`schermen/uitrusting.js`, achter het kistje op het scherm Strijder. De gedragen vakken staan om je strijder heen, in het paneel zit de tas met filterknopjes per soort. Tik op een gedragen vak om alleen die plek te zien.

- Elk vakje toont het **level** (`lvTekst`: niveau + 1), de zeldzaamheid (de rand) en een groene **+** of rode **−**: beter of slechter dan wat je draagt (`weger` in `ui/stats/weegt.js`). Die kijkt naar je hele strijder, dus met je punten en je sets erbij.
- Het gekozen ding staat er kort, met wat er verandert. **Details** (`uitrusting/details.js`) zet alle getallen naast die van wat je nu draagt.
- **Verkopen of slopen** (`uitrusting/verkopen.js`): aantikken wat weg mag, dan kiezen tussen geld en schroot, en twee keer bevestigen. "Kies gewone slechtere" kiest nooit iets zeldzaams. Dezelfde handeling en prijs als in de winkel.
