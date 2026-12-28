# Ontwerp: schaal

Hoe sterk spullen en strijders worden van het woud tot Rome. Alle constanten staan in `src/spel/balans.js`; de tabellen in [rapport.md](rapport.md) en [spullen.md](spullen.md) komen eruit.

## Het idee in één zin

**Een gevecht duurt in elk gebied ongeveer even lang** (8 à 9 treffers), terwijl alle getallen groeien: beter spul en hogere levels voelen als vooruitgang, maar een gevecht in Vetera is net zo spannend als in het woud.

## Twee assen

| As | Wat | Bron | Groei |
|---|---|---|---|
| **Tier** `T` | Het gebied waar een stuk vandaan komt, 1–10. Zelfde tier = zelfde prijsklasse | Geld | ×1,12 per tier op schade en stevigheid |
| **Level** `L` | Je level, 1–100, met één punt per level (progressie.md) | Xp | lineair, per stat |

Het model hieronder rekent met een strijder die in elke stat even ver is; `L` is daarin de kracht van één stat. Een punt in het spel is ongeveer vier van die levels. Een nieuw gebied moet je dus met de echte motor en een verdeling van `level − 1` punten narekenen (`scripts/check.js`, hoofdstuk 6 van het rapport).

Elk gebied verwacht een level: `L = 10·T − 5` (woud 5, Noviomagus 15, … Vetera 95).

| T | Gebied | Level |
|---|---|---|
| 1 | Woud | 5 |
| 2 | Noviomagus | 15 |
| 3 | Castellum | 25 |
| 4 | De Venen | 35 |
| 5 | Brandend dorp | 45 |
| 6 | De Kust | 55 |
| 7 | Het Hoogland | 65 |
| 8 | Over de Rijn | 75 |
| 9 | Colonia | 85 |
| 10 | Vetera | 95 |

## Formules

| Grootheid | Formule |
|---|---|
| Leven | `60 · (1 + 4% · (Gezondheid − 1))` |
| Uithouding | `60 · (1 + 1% · (Uithouding − 1))` |
| Kosten van een klap | `basis · (1 + gewicht) · (1 + 1% · (level − 1))` |
| Wapenschade | `basis · variant · 1,12^(T−1) · zeldzaam · (1 + 5% · smid)` (elke stap minstens 1 erbij) |
| Schade van een schot | `modelschade · groei van het gebied + 60% van de krachtbonus van een klap`; munitie en bereik groeien niet |
| Schade van een klap | `wapenschade · (1 + 0,8% · (Kracht − 1)) · aanval · zone · graad · krit · open · publiek` |
| Trefkans | `aanval + 0,25% · (Aanval − Behendigheid ander) + zone + 8% · woede + 5% wissel + 15% open − 15% verdedigt − voorspelbaar − gewicht`, tussen 10% en 95% |
| Bescherming pantser | `basis + 1,5 procentpunt · (T − 1)`, max 75% |
| Stevigheid pantser | `S · 1,12^(T−1) · zeldzaam · (1 + 1% · (Pantserdracht − 1))` |
| Blok schild | `basis + 2 procentpunt · (T − 1)`, max 85% |

In het spel zelf doen de smid (`PER` in `spel/niveau.js`), leven op pantser en de korting op oud spul er nog iets bovenop: zie [uitrusting.md](../uitrusting.md#oud-spul). De kracht van de vijanden vanaf de Venen staat los in `RIJ` (`data/gebied/niveau.js`).

## Waarom deze getallen

- **Leven groeit sneller per level dan schade** (4% tegen 0,8%), maar schade krijgt er ×1,12 per tier bij. Samen houdt dat het aantal treffers per gevecht vlak:

  | Gebied | Leven | Wapenschade | Treffers per gevecht |
  |---|---|---|---|
  | 1 | 70 | 8,3 | ≈ 8 |
  | 5 | 166 | 17 | ≈ 9 |
  | 10 | 286 | 39 | ≈ 8 |

- **Kosten groeien mee met je level**: wie Uithouding hoger traint dan de rest, houdt het langer vol; wie het verwaarloost, rust vaker.
- **Bescherming groeit langzaam en heeft een plafond** (75%): pantser blijft belangrijk zonder dat een wapen ooit nutteloos wordt.
- **Een tier hoger** (≈ 1 gebied rijker) moet ongeveer 2 van de 3 gevechten winnen; **10 levels hoger** iets meer in het begin en minder aan het eind, zodat grinden helpt maar spul ook telt.
- **Trefkans** schaalt bijna niet met level (0,25% per verschil): raken is vooral tactiek (mikken, wisselen, focus), niet grinden.

## Drie stukken per categorie per gebied

`src/data/spullen.js`: in elk gebied per categorie (speer, zwaard, knots, bijl, afstand, helm, borst, armen, benen, schild) drie stukken:

| Variant | Karakter |
|---|---|
| **A** gebalanceerd | het ijkpunt |
| **B** zwaar | meer schade of bescherming, kost uithouding (gewicht) |
| **C** specialist | minder ruw, maar een eigenschap (doorslag, krit, trefkans, andere schadesoort) |

Zo heeft elk gebied 30 stukken met dezelfde prijsklasse, en kiest een speler op stijl, niet op "de beste".

## Stand

Het pantser in de motor (`strijd.js`, `PANTSER` in `regels.js`) volgt het model: bescherming in procenten per schadesoort en stevigheid die slijt met ruwe schade × breek. Wapens en items zijn nog de spullen van gebied 1 en 2, met eigen getallen; hoofdstuk 6 van het rapport rekent ze met de echte motor door. Een nieuw gebied krijgt zijn getallen uit het model (`wapenVan`, `pantserVan`, `schildVan`).
