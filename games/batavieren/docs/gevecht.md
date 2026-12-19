# Gevecht

De motor staat in `src/spel/strijd.js`: puur, voorspelbaar, elke actie gaat in `g.log`.

## Het veld

- Twee teams (`"a"` links, `"b"` rechts) met elk één of meer strijders op een **baan** van vakken (standaard 9; een gebied kan een grotere arena geven, dan zoomt de camera uit).
- De teams wisselen om de beurt; binnen een team is steeds de volgende aan de beurt, wie knock-out is slaat over.
- Een strijder is gewone data (JSON): `id`, `team`, vak `x`, `grootte` (een groot monster neemt meer vakken in) en `besturing` (`"speler"`, `"ai"` of `"afstand"`).

## Acties

| Actie | Wat |
|---|---|
| Lopen / rennen | 1 vak / tot 3 vakken (`REN`) |
| Aanvallen | snel, normaal of zwaar (`AANVALLEN`), eventueel gemikt op een zone |
| Schoppen | duwt 2 vakken weg (`SCHOP`) |
| Verdedigen | blokken met je schild; niet geraakt → je komt op adem |
| Uitdagen | voor het publiek |
| Rusten | uithouding terug |
| Vaardigheid | van je wapen of een move (`VAARDIGHEDEN`) |

Elke actie heeft een `doel` (standaard de dichtstbijzijnde vijand).

## Raken

- **Zones** (`ZONES`): hoofd, romp, armen, benen. Je mikt zelf (`actie.zone`) of de klap valt willekeurig. Het hoofd is lastig te raken maar doet pijn.
- **Graden** (`GRADEN`, `graadVan`): hoe ver de worp onder de trefkans blijft.

  | Graad | Effect |
  |---|---|
  | `mis` | focus +1, je staat open |
  | `schampt` | halve schade, nooit kritiek of verdoving, minder slijtage |
  | `raak` | gewoon |
  | `voltreffer` | ×1,3 schade, pantser vangt de helft op |

- **Missen heeft gevolgen**: je bouwt focus op (tot 3, meer trefkans en kritiekkans voor je volgende treffer), maar je staat open tot je volgende beurt: de ander raakt je makkelijker en harder, en wie verdedigde slaat meteen terug.
- **Verdoofd**: `verdoofd`, je volgende beurt ben je `suf`.

## Wapens en pantser

- `SOORTEN`: schadesoorten (snijden, doorboren, stomp; elementen als vuur).
- `WAPENS`: `delen` (uit welke soorten een klap bestaat, samen 1), `door` (door pantser), `breek` (pantser breken), `schild`, `krit`, `verdoof`.
- `PANTSER`: elk stuk dekt een deel van een of meer zones (`dekt`), heeft per soort een **bescherming** (`weer`, max 75%) en een **stevigheid** (`houdt`). Zelfde model als [balans/schaal.md](balans/schaal.md).

  | Stap | Formule |
  |---|---|
  | Wat het tegenhoudt | Σ deel × bescherming × (1 − door); een voltreffer gaat er half doorheen |
  | Slijtage per treffer | ruwe schade × `breek` × graad (schampt ½, voltreffer 1¼) × pantserdracht |
  | Op 0 | het stuk ligt eraf tot het eind van het gevecht (`pantserweg`) |

- Onder de helft en onder een kwart van zijn stevigheid deukt het zichtbaar (`e.deuk`). Na het gevecht is alles weer heel.
- Kleding (`vast`) beschermt een beetje en slijt niet.
- De AI mikt op blote plekken: een los stuk pantser helpt weinig, een volle set veel.

| Wapen | Schade | Breek | Sterk tegen |
|---|---|---|---|
| Speer, pugio | doorboren | 0,6–1,2 | maliën en leer |
| Zwaard | snijden | 0,6–0,8 | licht pantser; ijzer houdt het tegen |
| Knots, hamer | stomp | 2,2–2,8 | ijzer: gaat erdoor en slaat het in een paar klappen kapot; een wambuis vangt het op |
| Bijl | snijden + stomp | 1,3 | schilden |

Elk wapentype geeft een vaardigheid (`WAPENSOORTEN`): speer → doorsteek, zwaard → flits, knots → verpletter, bijl → splijt.

## Het publiek

De derde speler: een meter van −100 tot +100. Treffers en combo's maken het blij, steeds hetzelfde en rusten niet.

## AI en bazen

- `ai.js` kiest actie en doelwit met een **eigen toevalsstroom**, zodat zijn keuzes de worpen van het gevecht niet verschuiven. Karakter: een `brein` uit `BREINEN` (standaard, woest, voorzichtig, showman, beest).
- **Verdedigen hangt af van het schild** (`SCHILD_AI`, `schildMaal`): ((1 − blok) / 0,4)². Zonder schild ×0,4, rond ×1,9, parma ×2,4, scutum ×3,2. Zo is een beter schild ook voor de AI meer waard.
- Bazen met **fases**: `fases: [{ onder: 0.35, naam, tekst, stats, vaardigheden, brein, herstel }]`. Zakt het leven onder de grens, dan verandert hij (één keer per fase) met een aankondiging.
- Een vaardigheid krijgt een klein, veilig gereedschap (`klap`, `duw`, `moe`, `publiek`, `vijanden`) en hoeft de motor niet te kennen. Monsters hebben eigen vaardigheden (vuuradem, staartzwaai, brul).

## Balans

Verander je hier een getal, volg dan [balans/README.md](balans/README.md).
