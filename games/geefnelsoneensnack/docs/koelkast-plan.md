# Koelkast: a grid, cooking and temporary buffs

Plan for the rework that ships after the reset on Sunday. Built in this PR: the Koelkast with versheid, cooking with options (56 recipes), Koksniveau, the Winkel (basics plus rotating offers, no reroll or pity rule yet) and the draak as sous-chef (`shared/keuken.ts`, `src/screens/Keuken.tsx`). Not built yet: phase 0 (everything in production time), the Winkel reroll and pity rule, beestjes that take or bring ingredients.

**Change after playtesting**: the Koelkast is no longer the grid. It is a list (9, 16, then 25 places by Koksniveau), and you drag ingredients onto a 5x5 **Aanrecht** to cook; whatever you don't cook goes back by itself, so the save holds no Aanrecht. Spoiling works on the whole Koelkast: every Koelelement makes all of it ×0.75, and anything almost bedorven in it makes all of it ×1.5. The receptenboek shows only the recipes you know, plus how many are left to find. Where the sections below talk about cells in the Koelkast, read places on the Aanrecht.

## Decisions (from the user)

- **A real grid**, called the **Koelkast**, in the Keuken, with a real inventory screen. The kitchen systems come together there.
- **Cook and eat.** Ingredients lie in the Koelkast; a recipe cooks them into a dish, and eating it gives a buff. The buff is always **temporary**, never permanent.
- **Buffs come in different kinds**: production, tapping, golden kroket, meeuwen, tuin, beestjes.
- **Versheid limits hoarding.** Ingredients spoil, so nobody keeps an endless stock.
- **Koksniveau.** The more you cook, the higher your level, and the better the recipes you unlock.
- **A detox keeps everything kitchen.** A reïncarnatie empties the Koelkast and resets the Koksniveau and the Frituurdraak; the recipes (and options) you know stay.
- **Ingredients spoil while you're away, but slower.**
- **Frituurvet is the fuel of the pan.**
- **The draak grows on spoiled and almost spoiled ingredients.**
- **Recipes have options.** A recipe's ingredients touch in the grid in any shape, and most recipes have choices: which sauce, which extra. Each option changes the buff.
- **The Receptenboek goes into the Keuken.** The Keuken is everything we do with items; the frituurvet spells stop being separate.
- **The Frituurdraak helps with cooking.** His options (auras) give different buffs to your recipes.
- **The Keuken opens after about 20 minutes of play.** In the simulation (5 taps/s) that's at 1 mln snacks ever, which is `LAB_AT` today.
- **Play it as much as you like.** An active cook gets more out of it; it isn't a chore for someone who isn't.
- **The reset on Sunday wipes everything except the oorkondes**: no old saves to migrate, the Frituurlab can go as it is.
- **Everything follows production, nothing follows your bank.** Rewards, losses and prices are seconds of production. Players see time ("+10 min productie"), not snack amounts.

## The loop

1. **Collect.** Ingredients come from the Moestuin, from things you already do (meel from tapping, kruim from golden kroketten, friet from meeuwen, saus from an Eetwedstrijd) and later the Winkel. Each one lands in a free cell of the Koelkast. A full Koelkast takes nothing more: room is the first limit on hoarding.
2. **Arrange.** Move ingredients around. Where they lie decides two things: which recipes you can cook (a recipe's ingredients must touch each other) and how fast they spoil (neighbours change versheid).
3. **Cook.** The screen outlines every group of touching ingredients that makes a recipe you know. Tap one to cook it: the ingredients are used up and you get the dish.
4. **Eat.** The dish's buff starts. How strong it is depends on how fresh its ingredients were.
5. **Level up.** Every dish cooked gives kookpunten; the Koksniveau opens new recipes, more cells and later Winkel offers.

Trying an unknown group (one that isn't a recipe you know) is how you discover recipes, like baking in the Frituurlab now. If it's a recipe, you learn it and get its first dish. If not, it's a mislukte bak: the ingredients are gone and you get a few kookpunten for trying.

## Versheid

- Each ingredient has a houdbaarheid (crops 1-4 h, saus and meel longer, friet short).
- **Neighbours change the pace.** A Koelelement (a Winkel item that never spoils) makes the four cells next to it spoil at half speed. Something going off (under 25% fresh) or bedorven makes its neighbours spoil 1.5× faster, like a rotten apple.
- **Fresher is better.** A dish's buff is `base × (0.5 + 0.5 × average versheid of its ingredients)`, so cooking fresh is worth up to 2×. That's a reason to cook regularly instead of waiting.
- **While you're away** (no action for `AWAY_MS`, the same moment production drops to the offline rate) ingredients spoil at `AWAY_SPOIL` (say a quarter) of their pace. The away moment is known from `seen`, so this stays deterministic.
- **Spoiled is not gone.** At 0% an ingredient turns **bedorven**: it keeps its cell, can't be cooked, and makes its neighbours spoil faster. Feed it to the draak or throw it out. A full fridge of rot is the push to keep cooking.
- **How it's computed.** Versheid doesn't touch production, so nothing has to be cut into `advance()`: a cell stores `[item, vers, at]` and its versheid is worked out when an action needs it. Every action that changes the grid first brings every cell up to that moment and then fixes each cell's pace from its current neighbours. Between two actions the pace doesn't change, even if a neighbour spoils in between; the next action picks that up. That keeps it deterministic for the replay, at 25 cells per grid action.

## Dishes and buffs

| Kind | Example buff | Example dish |
|---|---|---|
| Productie | +x% production | Patatje oorlog (friet, mayo, satésaus, uitje) |
| Tikken | +x% per tap | Pittige bamischijf (meel, friet, pepertje) |
| Goud | golden kroket x% sooner, good golden effects x% longer | Kroket XXL (kruim, meel, meel) |
| Meeuwen | meeuwen eat x% less | Uitjessoep (uitje, uitje, peterselie) |
| Tuin | crops grow x% faster | Groentekroket (groente, kruim) |
| Beestjes | the wasbeer goes for the bait, the kat stays longer | Kaasstengel (kaas, meel) |
| Instant | N seconds of production, a golden kroket now, vet full | today's 'cash', 'gold' and 'vet' snacks |

- Buffs live in `boostAt(s, t)` (time-dependent, like the Vreetbui), not in `sps()`. Rewards that pay "N seconds of production" don't grow with a running dish buff.
- One running buff per kind. A new dish of the same kind replaces it if it's stronger, otherwise adds its time on top, so eating two in a row never stacks into something huge.
- Every kind gets a cap, tuned with `sim.ts`, so a dish × Vreetbui × tempel god stays in bounds.

## Recipes with options

A recipe is a base plus slots. Which ingredient fills a slot decides the buff; extras tune it. The ingredients only have to touch each other, in any shape.

| Recipe | Base | Slot | Option → buff | Extras |
|---|---|---|---|---|
| Patatje | friet | saus | mayo → productie, curry → tikken, satésaus → goud, oorlog (mayo + satésaus) → productie and goud | uitje: buff +50% longer; pepertje: +50% stronger, half as long |
| Broodje | meel | beleg | kroket → productie, kaas → beestjes, groente → tuin | peterselie: ingredients count as fully fresh |
| Kroket | kruim + meel | vulling | ragout → productie, groente → tuin, ruimte → a golden kroket now | |

- The screen shows a known recipe with its slots, and what each option you have would do, before you cook.
- Unknown recipes, and options you haven't tried yet, are discovered by cooking them. A combination that fits nothing is a mislukte bak.
- In the save a recipe is `{ base, slots: [{ options: { ingredient: effect } }], extras }`; `apply()` matches the cooked cells against it and refuses anything that doesn't touch, isn't open or isn't there.

## Frituurvet and the Receptenboek

The Receptenboek becomes the Keuken's list of known recipes and their options. Frituurvet stays as the **fuel of the pan**: it fills by itself (as now, up to `VET_MAX`), koolzaad tops it up, and every dish costs vet, bigger recipes more. That caps how fast you can cook without a hard timer. The three spells (Extra bakken, Rekken, Lokken) become recipes:

- Extra bakken → an instant dish (N seconds of production).
- Rekken → an extra (a running buff of that kind lasts longer).
- Lokken → the ruimte option in the Kroket (a golden kroket now).

## Frituurdraak: the sous-chef

He stays a pet you raise, but he works in the kitchen now:

- **Growing up:** he eats bedorven and almost bedorven ingredients (under 25% fresh) instead of buildings: rot is his food, so nothing is wasted. Fresh ingredients he refuses. Each level needs more food than the one before.
- A reïncarnatie resets him to level 0 (he stays hatched); a detox doesn't.
- **Auras become kitchen options:** one at a time, the first is free, switching costs vet. Each one changes your dishes:

| Aura (sketch) | Level | Does |
|---|---|---|
| Vuuradem | 1 | dishes cook 25% stronger |
| Koelbloed | 2 | ingredients in the Koelkast spoil 25% slower |
| Proever | 3 | a mislukte bak gives half the ingredients back |
| Schrokop | 4 | buffs last 50% longer |
| Gouden adem | 5 | one in ten dishes also brings a golden kroket |

- The Drakenei stays an upgrade you buy; it opens with the Keuken or a bit later.

## Koksniveau

- Kookpunten per dish: more for bigger recipes, a few for a mislukte bak.
- Levels open recipes in tiers (2 ingredients, then 3, then 4, then the special ones), and later Winkel offers. (The Koelkast once grew with the level; it now has no limit, and only spoiling punishes hoarding.)
- The level is progress, not a buff: being level 10 doesn't add production by itself, it opens better dishes.
- A new level, the first dish of each recipe and a full recipe book earn oorkondes.

## Where things come from

| Source | From | What |
|---|---|---|
| Moestuin | Keuken open | crops; the Moestuin moves earlier (now `TUIN_AT` = 100 mln, ~50 min) to open with the Keuken |
| Things you already do | Keuken open | meel, kruim, friet, saus, broccoli, as the Frituurlab drops now |
| Winkel | phase 2 | three offers per 30 min, priced in production time; refreshing gets dearer; sells sauzen, kaas, the Koelelement |
| Beestjes | phase 4 | the ufo drops a ruimte ingredient, the wasbeer steals one from your Koelkast |

Randomness (drops, Winkel offers) is seeded with `rnd(seed ^ SALT, n)` so the worker can replay it.

## Save and actions (sketch)

- `kast: ([item: string, vers: number, at: number] | null)[]` (25 cells), `kook: number` (kookpunten), `known: string[]` (recipes learned), `dish buffs` as `Buff` kinds in `buffs`.
- `[ms, 'schuif', from, to]` moves or swaps; `[ms, 'kook', cells: number[]]` cooks the group in those cells (must be open, filled, touching, at most 4); `[ms, 'weg', cell]` throws one out.
- Cooking eats right away (no dish stock). That's one less thing to hoard and spoil.
- Detox keeps `kast`, `kook`, `known` and the draak; reïncarnatie empties `kast`, sets `kook` and the draak's level to 0 and keeps `known`.
- `[ms, 'voer', cell]` feeds a bedorven or almost bedorven ingredient to the draak.
- No extra worker requests or writes: actions ride the checkpoint log.

## Phase 0: everything in production

| Effect | Now | Becomes (numbers to tune) |
|---|---|---|
| Meevaller | 15% of your snacks, max 15 min | `MEEVALLER_SEC` of production |
| Kroketketting, per link | max 1 h and half your snacks | max `CHAIN_CAP_SEC` (1 h) |
| Brandje | lose 5% of your snacks, max 10 min | lose `BRAND_SEC` (never more than you have) |
| Wasbeer at the bakje | 3% of your snacks, max 10 min | `WAS_STEAL_SEC` (never more than you have) |
| Extra bakken (receptenboek) | 15% of your snacks, max 30 min | `BAK_SEC` |
| Snackwonder | 30 min, max 30% of your snacks | `WONDER_SEC` |

Roulette stakes and beurs buys stay limited by what you have: that's paying, not an effect.

**Tuning:** in a quick test with a fixed 10 min Meevaller the simulation reached 1 mld after **54 min instead of 69**: early in a run "15% of your snacks" was small, a fixed production time isn't. The fixed values need to come down until the pacing tests pass again.

In the UI every "+X snacks" in a toast becomes the time it equals, and every price that is production time shows as time.

## Phases

1. **Phase 0** (everything in production) and **the Koelkast with cooking**: grid, versheid, drops from the Moestuin and from what you already do, recipes with options, frituurvet as fuel, Koksniveau with the first tiers, the draak as sous-chef. The Frituurlab and the separate Receptenboek go.
2. **Winkel**: offers per slot, pity rule, Koelelement, sauzen.
3. **More recipes and tiers**: 4-ingredient and special recipes, buff kinds beyond production and tapping.
4. **Beestjes and the Koelkast**: the wasbeer steals an ingredient, the ufo drops one, the kat sleeps on a cell.

Every phase ships with a patch note, a section in Uitleg and tests; after changing numbers run `npm test` and `node shared/sim.ts`.

## Complications

1. **Coming back to a rotten fridge.** If ingredients spoil at full speed while you're away, a player who sleeps finds an empty Koelkast every morning. Open question 1.
2. **Cooking as a chore.** If spoiling is fast and buffs short, you have to cook every few minutes to keep up. Houdbaarheid and buff length are the knobs; buffs of 10-30 min with ingredients lasting hours feel right.
3. **Stacking.** One buff per kind plus a cap per kind keeps dish × golden effect × god in bounds; check the records and the leaderboard numbers in the sim.
4. **Prestige pacing.** A full Koelkast and a high Koksniveau after a detox make the start of the next run faster. Buffs are temporary, so it should stay small; check run 2 vs. run 1 in the pacing test.
5. **Luck on the leaderboard.** Seeded drops and Winkel offers differ per player; a pity rule and production-time prices keep it close.
6. **Replay time.** Each grid action brings 25 cells up to date: cheap, but time a full replay after building it (now ~4 ms).
7. **Phone UI.** A 5×5 at ~65 px cells fits. Each cell needs icon and versheid (a bar or colour); cookable groups need an outline that's clear on a small screen; tapping to move needs a clear selected state.
8. **Explaining it.** The Uitleg gets a Koelkast section with numbers from `game.ts`; the screen has to teach the first cook itself.

## Navigation (phone)

The bottom bar changes with this PR, so the Keuken (and the Koelkast in it) is one tap away:

```
Nelson · Automatiek · Upgrades · [ Meer ] · Keuken · Dieet · Tempel
```

- **Nelson, Automatiek, Upgrades** on the left: the Winkel splits into its two shop tabs, each its own page (`#automatiek`, `#upgrades`). The upgrades badge moves to Upgrades.
- **Meer** in the middle, a bigger button: a page with four tiles: Ranglijst, Oorkondes, Productie, Uitleg (and settings/account below them, as now).
- **Keuken, Dieet, Tempel** on the right. Dieet is the Detox screen. The Tempel only shows once it opens (`GODEN_AT` or after the first reïncarnatie); until then the bar has six items.
- Desktop keeps the nav in the front; it gets the same items (the shop stays next to Nelson there).
- `Nav.tsx` (`PHONE`), `useScreen` (`SCREENS` gets `automatiek` and `upgrades`; `#winkel` keeps working and opens Automatiek), `Meer.tsx` (tiles), `DESIGN.md` (layout section), icons for Automatiek, Upgrades and Dieet in `ui/Icon.tsx`.
- Check at iPhone 13 width: seven items is ~55 px each, so labels stay one short word and the icons carry them.

## Content

Every ingredient, the 56 recipes, sauces, extras, buff numbers, Koksniveau, the draak, the Winkel and the names to choose: `docs/koelkast-recepten.md`.

## Open questions

0. Navigation: is Dieet the Detox screen (renamed), where does the Beurs go (a tab under Upgrades, or a tile in Meer), and does the bar show a locked Tempel to keep Meer centred?

1. The names marked **(kies)** in `docs/koelkast-recepten.md`.
2. The numbers there are a first guess; they get checked with the simulation once the rules are built.
