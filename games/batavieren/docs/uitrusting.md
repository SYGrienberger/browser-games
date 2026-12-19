# Uitrusting

## Winkels

- `data/winkels.js`: per gebied een smid, kleermaakster en restaurant (nog dicht), met interieur (`public/bg/winkel/*.webp`), de plek van de toonbank en de verkoper.
- Elke verkoper heeft een uiterlijk en **15 ingesproken regels**: welkom (5), niks (3, als je de vorige keer niks kocht), gekocht (3), duur (2), dag (2). Elke regel is uniek: de opname hangt aan de tekst.
- `schermen/winkel.js` (`ga("winkel", gebied, "smid" | "kleermaker")`): de verkoper staat achter de toonbank, een uitsnede van de achtergrond die over hem heen ligt.
- Kopen: nog eens kopen kan (munt-knop). Verkopen: ongeveer een derde (twee keer tikken: "Zeker?").

## Items

`data/items.js` is de catalogus: naam, prijs, look, `waar` (in welke gebieden te koop), `tab`, eventueel `eis`, `bonus`, `aanpassingen`, `zwaar`, `uniek`.

| Zeldzaamheid | Volgt uit de prijs |
|---|---|
| gewoon | tot 60 |
| goed | tot 150 |
| zeldzaam | daarboven |

Een item kan `zeldzaam` zelf zetten; een exemplaar kan het overschrijven. `data/geschiedenis.js` geeft per item een of twee zinnen echte geschiedenis.

`data/spullen.js` heeft de namen van alle spullen per gebied (tier 1–10, A/B/C). De getallen komen uit het balansmodel: zie [balans/schaal.md](balans/schaal.md).

## Inventaris

- `save.inventaris`: alle exemplaren, `{ uid, basis, duur?, verf?, niveau?, zeldzaam?, mods? }`. Het eerste exemplaar van een soort heeft het item-id als `uid`, een volgende `basis~xxxx` (`basisVan(uid)` werkt overal).
- `save.aan`: per slot de `uid` van wat je draagt. "Niks" is geen exemplaar: daar staat het item-id (`LEEG`). Gratis spul heb je altijd.
- Elk exemplaar heeft eigen slijtage (`duur`) en kleuren (`verf`). Het gevecht krijgt de `uid` mee (`stuk.ref`), zodat `naGevecht` het juiste exemplaar bijwerkt.
- **`waarden(x)`** in `spel/inventaris.js` is de enige plek waar de waarden van een exemplaar ontstaan: catalogus + `niveau` (+8% schade en weerstand per niveau) + `mods`.
- Oude saves (v3: `bezit`, `slijt`, één `verf`) worden bij het laden exemplaren (`naarExemplaren`).

## Mods

`spel/mods.js`: eigenschappen van uitrusting (betoveringen, elementen). `pas` past de waarden aan; `beurt`, `bijRaak` en `bijGeraakt` worden aangeroepen vanuit `strijd.js` (alleen `g.rnd` voor toeval). Een element is een regel in `SOORTEN`, weerstanden in `PANTSER` en een mod die een deel van de klap omzet (`meng`). Voorbeeld: `drakenvuur` op de drakentand.

## Het scherm Uitrusting

Zoals een RPG-inventaris: de gedragen vakken om je strijder heen, in het paneel de tas als raster met filterknopjes per soort. Elk vakje toont de zeldzaamheid (rand, `zeldzaamVan`) en de belangrijkste waarde (`kernWaarde` in `ui/stats.js`). Het gekozen ding toont alle getallen, het verschil als je het aantrekt en een stukje geschiedenis. Verkopen en repareren doe je in de winkels.
