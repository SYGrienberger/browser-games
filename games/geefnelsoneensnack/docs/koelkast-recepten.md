# Koelkast: ingredients, recipes and numbers

The content for `docs/koelkast-plan.md`: every ingredient, 56 recipes, the sauces and extras that make the options, the buff numbers, Koksniveau, the draak and the Winkel. Built in `shared/keuken.ts`; the numbers there are the source of truth (tuned with the 7-day season test). Winkel prices ended up about a quarter of the ones below, so a dish pays for its ingredients. Names marked **(kies)** have options at the bottom; the snack names are just the snacks.

Player-facing names are Dutch; this doc is English.

## How a dish's buff is worked out

1. The recipe sets the **kind** and the **tier**. The tier gives strength and length (table below).
2. **Sauce slot** (most recipes have one; some recipes need a specific sauce): every sauce does the same thing in every recipe, so players learn them once. A sauce adds its own effect at half the tier's strength, or changes the buff (see Sauzen).
3. **Extras**: ingredients that may touch the group but aren't required (ui, pepertje, peterselie, kaas, goudknol, ruimtestof). At most two extras per dish.
4. **Versheid**: everything times `0.5 + 0.5 × average versheid` of the ingredients used.
5. **Draak aura**: changes the result (see Frituurdraak).
6. **One buff per kind** runs at a time. A new one of the same kind replaces it if it's stronger, otherwise its time is added on, up to `BUFF_MAX_MS` (1 h).

### Tiers

| Tier | Koksniveau | Ingredients | Vet | Kookpunten | Productie | Tikken | Goud | Meeuwen | Tuin | Beestjes | Instant | Length |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 Snel uit het vet | 1 | 2 | 10 | 2 | +20% | +30% | sooner 10% | eat 25% less | grow +25% | see recipe | 5 min production | 10 min |
| 2 Snackbar | 3 | 3 | 20 | 5 | +35% | +60% | sooner 20% | eat 50% less | grow +50% | see recipe | 10 min | 15 min |
| 3 Specialiteit | 5 | 4-5 | 30 | 10 | +60% | +100% | sooner 30% | eat 75% less | grow +100% | see recipe | 20 min | 20 min |
| 4 Meesterwerk | 8 | 5-7 | 50 | 20 | +100% | +160% | sooner 45% | eat nothing | grow +200% | see recipe | 45 min | 30 min |

"Goud" is golden kroketten coming sooner; tier 3 and up also make good golden effects last 25% / 50% longer. "Instant" pays production seconds right away, no buff.

### Caps (all buffs from dishes together)

| Kind | Cap |
|---|---|
| Productie | +150% |
| Tikken | +300% |
| Goud | 50% sooner, effects 50% longer |
| Meeuwen | they eat nothing |
| Tuin | ×4 speed |

## Ingredients (36 and a tool)

Houdbaarheid is at full pace (you're there). Away it runs at a quarter of that.

### From what you already do

| Ingredient | Comes from | Houdbaarheid |
|---|---|---|
| Meel | every 500 taps (now 2000 for the lab); 3 per ripe tarwe | 24 h |
| Paneermeel | 1 in 3 golden kroketten | 24 h |
| Ragout | 1 in 3 golden kroketten (the other third: both) | 3 h |
| Friet | a meeuw you chase off (1 in 2) | 1 h |
| Vis | a meeuw you chase off (the other half) | 1 h |
| Kaas | the wasbeer, chased off: he drops what he stole | 6 h |
| Saus (random, from the Sauzen list) | a won Eetwedstrijd | 12 h |
| Pieper | every mole you hit has 1 in 3 | 12 h |
| Ruimtestof | the ufo, shot down | 72 h |
| Chocoreep | a gelukskoekje (1 in 2) | 48 h |

### Moestuin

| Ingredient | Seed (grow time) | Houdbaarheid |
|---|---|---|
| Pieper ×2 | pieper (30 min) | 12 h |
| Peterselie | peterselie (10 min) | 2 h |
| Ui ×2 | ui (1 h) | 8 h |
| Pepertje ×2 | peper (2 h) | 8 h |
| Tomaat ×2 | tomaat (1 h) | 4 h |
| Broccoli | broccoli (2 h) | 4 h |
| Meel ×3 | tarwe (30 min) | 24 h |
| Appel | appelboompje, new (3 h) | 12 h |
| Zoete aardappel | new (1 h) | 12 h |
| Kool | new (90 min) | 8 h |
| Knoflook | new (1 h) | 24 h |
| Goudknol | goudknol (4 h) | 48 h |
| Ruimtestof | maanbloem (6 h) | 72 h |
| (frituurvet +25) | koolzaad (90 min) | fuel, not an ingredient |

### Winkel (Slager, Zuivel, Toko)

Prices are production time, shown as time. The basics are always there; three rotating offers per 30 min add the rest (see Winkel).

| Ingredient | Always / rotating | Price | Houdbaarheid |
|---|---|---|---|
| Gehakt | always | 2 min | 2 h |
| Kip | always | 2 min | 2 h |
| Ragout | always | 3 min | 3 h |
| Ei | always | 1 min | 8 h |
| Boter | always | 1 min | 12 h |
| Mayo, Ketchup, Curry | always | 30 sec | 12 h |
| Pindasaus, Knoflooksaus, Mosterd, Samurai, Appelmoes | rotating | 1 min | 12 h |
| Shoarma | rotating | 4 min | 2 h |
| Stoofvlees | rotating | 4 min | 3 h |
| Garnalen | rotating | 4 min | 1 h |
| Mie, Rijst | rotating | 1 min | 24 h |
| Rozijnen | rotating | 1 min | 48 h |
| Koelelement **(kies)** | rotating, zeldzaam | 30 min | never spoils (a tool) |

## Sauzen: the sauce slot

The same in every recipe with a sauce slot. A recipe that names a sauce needs exactly that one (Bitterballen need mosterd), and that sauce's effect counts too.

| Saus | In the sauce slot |
|---|---|
| Mayo | + productie, half the tier's strength |
| Ketchup | the buff lasts 50% longer |
| Curry | + tikken, half strength |
| Pindasaus | + goud, half strength |
| Knoflooksaus | + meeuwen, half strength (they stay away from the smell) |
| Mosterd | good golden effects last 25% longer, during the buff |
| Samurai | the buff is twice as strong and lasts half as long |
| Appelmoes | the ingredients count as fully fresh |

## Extras: optional ingredients that touch the group

| Extra | Does |
|---|---|
| Ui | the buff lasts 50% longer |
| Pepertje | + tikken, half strength |
| Peterselie | the ingredients count as fully fresh |
| Kaas | + beestjes: the wasbeer goes for the cheese this time |
| Goudknol | the whole dish counts double (strength) |
| Ruimtestof | a golden kroket appears now (on top of the buff) |

## Recipes (56)

"Groente" means any of: ui, tomaat, broccoli, peterselie, kool. "Saus" means the dish has a sauce slot. Bold kinds are the dish's base buff.

### Tier 1: Snel uit het vet (Koksniveau 1, 2 ingredients, 10 vet)

| # | Gerecht | Ingredients | Base buff | Saus |
|---|---|---|---|---|
| 1 | Frikandel | gehakt, meel | **Productie** | yes |
| 2 | Kroket | ragout, paneermeel | **Goud** | yes |
| 3 | Patatje | friet, saus | **Productie** | required (any) |
| 4 | Kaassoufflé | kaas, meel | **Beestjes**: the wasbeer goes for the cheese, the kat stays 50% longer | yes |
| 5 | Kibbeling | vis, meel | **Meeuwen** | yes |
| 6 | Uienringen | ui, meel | **Tuin** | yes |
| 7 | Gehaktbal | gehakt, paneermeel | **Productie** | yes |
| 8 | Kroepoek | garnalen, meel | **Instant** | no |
| 9 | Pittige poppers | pepertje, kaas | **Tikken** | no |
| 10 | Appelbeignet | appel, meel | **Beestjes**: the kat comes now | no |
| 11 | Zakje friet | friet, friet | **Keuken**: frituurvet +30 | yes |
| 12 | Groentekroket | groente, paneermeel | **Tuin** | yes |

### Tier 2: Snackbar (Koksniveau 3, 3 ingredients, 20 vet)

| # | Gerecht | Ingredients | Base buff | Saus |
|---|---|---|---|---|
| 13 | Bitterballen | ragout, paneermeel, mosterd | **Goud** | mosterd |
| 14 | Kipnuggets | kip, paneermeel, meel | **Productie** | yes |
| 15 | Kipstick **(kies)** | kip, paneermeel, pepertje | **Tikken** | yes |
| 16 | Loempia | groente, mie, meel | **Tuin** | yes |
| 17 | Bamischijf | mie, paneermeel, ui | **Productie** | yes |
| 18 | Nasibal | rijst, paneermeel, pepertje | **Tikken** | yes |
| 19 | Pikante gehaktstaaf **(kies)** | gehakt, pepertje, meel | **Tikken** | yes |
| 20 | Satéstokjes | kip, pindasaus, ui | **Productie** + goud | pindasaus |
| 21 | Berenklauw | gehakt, ui, pindasaus | **Tikken**: Snackregen (each tap also brings 2 sec of production) | pindasaus |
| 22 | Kaasstengels | kaas, meel, meel | **Beestjes**: the wasbeer goes for the cheese, the ufo waits twice as long | yes |
| 23 | Garnalenkroket | garnalen, ragout, paneermeel | **Meeuwen** | yes |
| 24 | Oliebollen | meel, ei, rozijnen | **Instant** | no |
| 25 | Appelflap | appel, meel, boter | **Beestjes**: the kat comes now and stays 50% longer | no |
| 26 | Lekkerbekje | vis, meel, ei | **Meeuwen** | yes |
| 27 | Kaasstick met tomaat | kaas, paneermeel, tomaat | **Beestjes** + productie | yes |
| 28 | Zoete-aardappelfriet | zoete aardappel, friet, peterselie | **Tuin** | yes |
| 29 | Saucijzenbroodje | gehakt, meel, ei | **Productie** | no |
| 30 | Gefrituurde chocoreep | chocoreep, meel, ei | **Keuken**: frituurvet full | no |

### Tier 3: Specialiteit (Koksniveau 5, 4-5 ingredients, 30 vet)

| # | Gerecht | Ingredients | Base buff | Saus |
|---|---|---|---|---|
| 31 | Frikandel speciaal | gehakt, meel, ui, mayo, curry | **Productie** + tikken | mayo + curry |
| 32 | Patatje oorlog | friet, mayo, pindasaus, ui | **Productie** + goud | mayo + pindasaus |
| 33 | Patatje speciaal | friet, mayo, curry, ui | **Productie** + tikken | mayo + curry |
| 34 | Patat stoofvlees | friet, stoofvlees, ui, mayo | **Productie**, lasts 50% longer | mayo |
| 35 | Kapsalon | friet, shoarma, kaas, groente, knoflooksaus | **Productie** + meeuwen | knoflooksaus |
| 36 | Shoarmabroodje | shoarma, meel, groente, knoflooksaus | **Meeuwen** + productie | knoflooksaus |
| 37 | Hamburger | gehakt, meel, tomaat, ui | **Productie** | yes |
| 38 | Kaasburger | gehakt, meel, kaas, ketchup | **Productie** + beestjes | ketchup |
| 39 | Broodje kroket | ragout, paneermeel, meel, mosterd | **Goud** | mosterd |
| 40 | Goulashkroket | stoofvlees, paneermeel, pepertje, ui | **Tikken** | yes |
| 41 | Kaaskroket | kaas, ragout, paneermeel, ei | **Beestjes** + goud | yes |
| 42 | Kipsaté met friet | kip, pindasaus, friet, ui | **Goud** + productie | pindasaus |
| 43 | Loaded friet | friet, kaas, gehakt, pepertje | **Tikken** + productie | yes |
| 44 | Broodje bal | gehakt, paneermeel, meel, ketchup | **Productie** | ketchup |
| 45 | Visbak | vis, garnalen, meel, knoflooksaus | **Meeuwen**: chasing one off pays double | knoflooksaus |
| 46 | Moestuinmand | broccoli, ui, tomaat, peterselie | **Tuin**: also ripens every plant 30 min | no |
| 47 | Tosti | meel, kaas, tomaat, boter | **Beestjes** + instant | ketchup |

### Tier 4: Meesterwerk (Koksniveau 8, 5-7 ingredients, 50 vet)

| # | Gerecht | Ingredients | Base buff | Saus |
|---|---|---|---|---|
| 48 | Kroket XXL | ragout ×2, paneermeel ×2, goudknol | **Goud**, and a golden kroket now | yes |
| 49 | Gouden kroket | ragout, paneermeel, goudknol, mosterd | **Goud**: the next three golden kroketten are never burnt | mosterd |
| 50 | Galactische frikandel **(kies)** | gehakt, meel, ruimtestof ×2 | **Instant**: 1 h production | no |
| 51 | Snackschotel | gehakt, kip, shoarma, friet, 2 sauzen | **Productie**, tikken and goud, each at tier 3 | two |
| 52 | Frituurmand **(kies)** | a plus shape: paneermeel in the middle, gehakt, ragout, kip and vis around it | **Every kind** at tier 2 | no |
| 53 | Broccolikroket | broccoli ×2, paneermeel, kaas | **Snacktrek**: production ×3 for 3 min | yes |
| 54 | Drakenvuur **(kies)** | gehakt, pepertje ×3, meel | **Tikken** ×10 for 1 min (a mini Klikgekte) | no |
| 55 | Maanoliebol | meel, ei, appel, ruimtestof | **Beestjes**: no wasbeer, mol or ufo for 1 h; the kat stays | no |
| 56 | Nelsonburger **(kies)** | gehakt ×2, kaas, ui, pepertje, tomaat, meel | **Productie** +100% for 30 min (counts toward the cap) | yes |

The Frituurmand is the only recipe with a fixed shape (a plus); every other recipe only needs its ingredients to touch.

### Mislukte bak

A touching group that isn't a recipe: the ingredients are gone, you get 1 kookpunt and Nelson eats it anyway: 1 min of production. After 5: the oorkonde *Dat is geen snack*. With the Proever aura, half the ingredients come back.

## Koksniveau

A reïncarnatie resets it to 1 (the recipes you know stay known, but you need the level again to cook them).

| Level | Kookpunten to get here (total) | Opens |
|---|---|---|
| 1 | 0 | tier 1, 3×3 Koelkast |
| 2 | 10 | Winkel: rotating offers |
| 3 | 35 | tier 2 |
| 4 | 85 | 4×4 Koelkast |
| 5 | 175 | tier 3 |
| 6 | 325 | Winkel: zeldzaam offers (Koelelement) |
| 7 | 555 | 5×5 Koelkast |
| 8 | 895 | tier 4 |
| 9 | 1375 | Winkel: a fourth offer |
| 10 | 2025 | the Nelsonburger; oorkonde *Chef-kok* |

Rough pace for an active player (vet is the limit, ~3 vet a minute plus koolzaad): level 3 in about 1 h, level 5 in 3-4 h, level 8 in about a day, level 10 in several days.

## Frituurdraak: the sous-chef

Hatches from the Drakenei (an upgrade from Koksniveau 3). Grows on bedorven and almost bedorven ingredients (under 25% fresh); fresh ones he refuses. A reïncarnatie sets him back to level 0 (he stays hatched).

| Level | Food (rotten ingredients) | Opens aura | Aura (kies) | Does |
|---|---|---|---|---|
| 1 | 4 | 1 | Vuuradem | dishes 25% stronger |
| 2 | 8 | 2 | Koelbloed | ingredients spoil 25% slower |
| 3 | 12 | 3 | Proever | a mislukte bak gives half the ingredients back; unknown groups show "lijkt op..." |
| 4 | 16 | 4 | Schrokop | buffs last 50% longer |
| 5 | 20 | 5 | Gouden adem | 1 in 10 dishes also brings a golden kroket |

One aura at a time; the first is free, switching costs 20 vet.

## Winkel

- Opens at Koksniveau 2. The basics (gehakt, kip, ragout, ei, boter, mayo, ketchup, curry) are always there.
- **Three rotating offers per 30 min** (four from level 9), from `rnd(seed ^ WINKEL_SALT, slot * 4 + k)`; at level 6 one of them can be zeldzaam (Koelelement).
- **Verversen**: 2 min production, doubling per refresh in the same slot.
- **Pity rule**: after 6 slots without a zeldzaam offer, the next slot has one.
- Bought ingredients land in a free cell; with a full Koelkast you can't buy.

## Oorkondes (kept forever)

First dish; 10 / 25 / 56 recipes known; Koksniveau 5 and 10; a draak at level 5; 5 mislukte bakken; a Frituurmand; a Nelsonburger; a Koelkast of 25 without anything bedorven.

## Names to choose

Proposals, the first one is my pick:

| Thing | Options |
|---|---|
| Koksniveau | Koksniveau · Kokslevel · Sterren (1 tot 10 sterren) |
| Kookpunten | Kookpunten · Kokspunten · Vetvlekken |
| Bedorven | Bedorven · Over de datum · Beschimmeld |
| Koelelement | Koelelement · IJsblok · Vrieskou |
| Tier 1-4 | Snel uit het vet / Snackbar / Specialiteit / Meesterwerk · Brons / Zilver / Goud / Diamant · Snackje / Snack / Maaltijd / Feestmaal |
| Kipstick (instead of a brand name) | Kipstick · Kipstaaf · Krokante kipreep |
| Pikante gehaktstaaf (instead of a brand name) | Pikante gehaktstaaf · Vurige staaf · Pittige rol |
| Galactische frikandel | Galactische frikandel · Ruimtefrikandel · Frikandel uit de ruimte |
| Frituurmand | Frituurmand · Snackmand · Vette mand |
| Drakenvuur | Drakenvuur · Vuurspuwer · Hete hap |
| Nelsonburger | Nelsonburger · De Nelson · Nelsons Lievelingsburger |
| Auras | Vuuradem / Koelbloed / Proever / Schrokop / Gouden adem · Heet / Koud / Fijnproever / Vreetzak / Goudklomp |
| Mislukt | Dat is geen snack · Aangebrand · Mislukt |

The game already uses the names Kipcorn and Mexicano, which are brands; the new list avoids them (see the rows above).

## Second batch: 100 more recipes, Sterrenkeuken, geheime recepten

The full list is `RECIPES` in `shared/keuken.ts` (after Nelsonburger), names in `GERECHT_TEXT`. In short:

- 16 more ingredients, all from the Winkel's rotating offers (now 5 at a time): spek, rookworst, haring, mosselen, paprika, champignon, augurk, zuurkool, ananas, banaan, stroopwafel, slagroom, pindakaas, hagelslag, joppiesaus (a sauce: beestjes at half strength) and bier.
- Tier 5, Sterrenkeuken: Koksniveau 10, 70 vet, 30 kookpunten, 40 min; 6-8 ingredients.
- No new recipe is an older one plus extras or a sauce, so every group that made a dish before still makes the same one (test `no recipe hides another`).
- Ten are geheim: ??? in the receptenboek without any ingredient, and left out of the "ruikt lekker" hint. A breiende oma sent home whispers the next one's hint (`GEHEIM_HINT`). Three of them are oma's own cooking (special `oma`): eating one calms restless oma's for an hour.
- Brand names stay out: Krokante kip and Mexicaanse staaf, not Kipcorn and Mexicano.

## Volle maag

Before: Kroepoek (garnalen + meel, ~26 s of production) gave 5 min of production, and a Gefrituurde chocoreep (~20 s) filled the pan, so two lucky Winkel offers paid back ten times over, without end. Now a dish that brings production at once (and a mislukte bak) brings half for each such dish eaten in the hour before it, frituurvet the same, counted apart; the chocoreep brings 50 vet, a mislukte bak costs 10.

## Open points for tuning

- Vet use and fill against how often players open the game; whether koolzaad needs to give more than 25.
- The caps against the Vreetbui (×7) and Klikgekte (×777): Drakenvuur on top of a Klikgekte is ×7770 for a minute, which can need its own cap.
- Whether 36 ingredients fit a 3×3 start; the Winkel basics and the meel/paneermeel drops keep tier 1 cookable from the start.
- Houdbaarheid of meat and fish (1-2 h): short on purpose, so you buy them when you're about to cook.
