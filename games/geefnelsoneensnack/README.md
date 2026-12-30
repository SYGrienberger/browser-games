# Geef Nelson een snack

An idle clicker in the style of Cookie Clicker: tap Nelson (or drag fried snacks into his mouth), buy things that feed him for you, catch golden kroketten. The UI is Dutch, the code is English.

A standalone copy of `maxgerritsen/geefleoneensnack` (commit 51fecd7, copied with permission), with Nelson in the lead. It has its own server, leaderboard and saves, and shares nothing with the original site.

```
src       React + Vite; the canvas engine (src/engine) runs outside React
worker    the Worker's API + Durable Object (Board): POST /api/join, /api/checkpoint, ...
shared    the game rules (game.ts) and API types, shared by the site and the worker
public    the photo (nelson.jpg) and the recorded voice lines (stem/)
```

His own mouth chews: the lower jaw of the photo is stretched up and down (`src/engine/mouth.ts`, calibration `JAW` in `constants.ts`). Costumes are drawn on top (`costume.ts`).

## Run (from the root of the repo)

```sh
npm run dev -- geefnelsoneensnack                 # site + API
npm run check geefnelsoneensnack                  # config and the quick tests
cd games/geefnelsoneensnack && node --test shared/game.test.ts   # all tests, week simulation included (minutes)
node shared/sim.ts 5 4                        # pacing for a player tapping 5x/s over 4h
```

## Deploy

Site and API are one Worker on https://geefnelsoneensnack.grienberger.net, deployed like every other game (see the README in the root).

## Design

The snackbar look (tokens, components, phone and desktop layout) is described in `DESIGN.md`.

## Game

Rules live in `shared/game.ts` as pure functions: every change is `apply(save, action)` and production between actions is `advance(save, t)`, so the worker can replay a player's log. The site keeps the save, the log of actions the server hasn't confirmed and the account in `localStorage` (`nelson:game`, every 5s and on page hide).

- Tap: 1 snack, more with upgrades (tap:3-7 add 1.5% of production each). The first 6 taps a second count in full, the rest (up to 20) for a quarter, so steady tapping pays and mashing hardly adds.
- Zin in (`zinIn`): with two or more snacks on the menu Nelson wants one of them, a new one every 45s (seeded per player, never the same twice in a row). A tap sends the bakje's snack (`[ms, 'tap', n, snack]`); one with the snack he wants counts x1.5 (not during a Klikgekte, which snowballed). The bakje marks it with `zin!` and the value. A streak of slots in a row adds `ZIN_STEP` (0.1) up to `ZIN_TOP` (x1.8); a skipped slot starts over.
- Nelson verveelt zich (`verveelt`): 3 min without a tap while present (not away). The next tap starts `wakker`: taps x2 for 30s.
- Gangenmenu (`gangAt`): dishes of 3+ kinds eaten within 5 min make everything x1.5 for 3 min (4 kinds x1.75, 5 x2), the `gang` buff.
- 13 buildings, cost x1.15 per one owned. Upgrades: each building's at 1/5/25/50/100 owned, its rarity drawn per run from the seed (`RARITIES`: gewoon x2, zeldzaam x4, episch x8, legendarisch x16, dearer the rarer; a season's first run is all gewoon, then every dieet and reïncarnatie draws again), snacks "op het menu" (+5% each, and the snack joins the tray), tap upgrades, synergies (with 15 of both: the higher building +0.5% per lower one).
- Golden kroket every 5-15 min for 13s, from a seeded sequence: Vreetbui (x7 for 77s), Meevaller (+15% of your snacks, max 15 min of production) or Klikgekte (taps x777 for 13s). A Vreetbui and a Klikgekte can run together (a combo). More effects: Spits (one building ×1 + owned/10 for 30s) and Snackregen (each tap also brings 10s of production). One in seven is burnt and can go wrong: Maagpijn (half production), Brandje (lose some snacks), or the wild Vreetkoorts (×666 for 6s). Upgrades goud:1-3 make them come sooner, stay longer and last longer.
- Away (no tap, purchase or heartbeat for 90s): 10% production, up to 8h. Coming back shows what Nelson ate.
- Costumes at 10k / 10 mln / 10 mld all-time snacks.
- 180 achievements (all-time snacks, snacks per second, buildings, golden kroketten, taps, detoxes and much more), all reachable in one season: a smart player who plays 4h a day has every one, and 5 reïncarnaties, after 7 days (`week.ts`, asserted in the tests). Each reïncarnatie asks `REINC_STEP` (3000) times as much eaten in that life as the one before. Each fills Nelson's belly 2%, and they survive a season reset; the sauce upgrades (Mayo, Curry, Pindasaus, Oorlog) turn belly into production.
- Detox (prestige) from 10 mld all-time: everything but achievements, all-time and perks resets, for extra stomachs (+10% production each). Stomachs buy perks: more offline earnings, golden kroketten more often, keep the menu, keep the I upgrades.
- Meeuwen from 10 mln all-time: one lands every 3-8 min (max 5), each eats 5% of production (taps too); chase one off for 110% of what it ate, up to 150% after an hour of sitting. One in ten is golden: chasing it off also gives a golden kroket effect, the way to a combo.
- Gouden saus from 1 mld all-time: one ripens every 24 h; level n of a building costs n saus and adds 1% to that building.
- Eetwedstrijd from 100k all-time: a challenger shows up every 20-40 min and waits 3 min. Tap 120 times in a minute (+12 per win, at most 210: 3.5 a second) for 2 min of production; losing costs nothing.
- Feestweek: golden kroketten everyone caught this week, Friday 19:00 UTC to Friday (counted by the server); at 100 / 300 / 1000 everyone gets +5% production each until the next Friday deadline. The server writes the reached goals into the save (`feest`) after replaying a checkpoint.
- Frituurvetbeurs from snackbar level 1: four goods whose price swings between ~50 and ~150; put up to 10 min of production per snackbar level into each, 2% fee both ways. Only profit counts as all-time snacks; a detox empties it. What you hold raises production by 1% per hour of production held (`beursBonus`); units are priced without that bonus (`beursSps`).
- Keuken (`#keuken`): the Frituurdraak (an egg upgrade from 500 mln; feed it 25 of a building per level, 5 levels, one aura at a time), the Moestuin (from 100 mln: 4 plots, seeds ripen in 10 min to 4 h, pay out at harvest or help while ripe; a seed opens after 3 harvests of the one before) and the Receptenboek (from 10 mln: frituurvet fills to 100, recipes for extra snacks, longer effects, or a golden kroket now). A cooked dish goes on Nelson's plate (`bord`, at most `BORD_MAX` 5, each spoils after `BORD_MS` 48h; a reïncarnatie clears it) and works when you eat it (`eet`). One dish per kind runs at a time (`k_<kind>` buff, kind = its first timed effect, with the recipe, tier and all its effects); a new one of that kind replaces it. Nelson's screen and the Keuken list them (`Gerechten.tsx`).
- Gelukskoekjes from 100k: a tappable headline in the Snacknieuws every 8-16 min for 30s; the first 10 add +1% production each, forever.
- Erfstuk of inleveren: at a dieet each legendarisch building upgrade bought that run is traded in for 10% of the stomachs that count in full (`INRUIL_PCT`; traded stomachs always count in full and a later dieet doesn't eat them), except one the player picks (`erf` action) to keep: legendarisch, episch, zeldzaam in the next three runs (`erfstukken`, `erfTier`), one at a time, for half of what their stomachs add (`ERF_KOST`; the lost ones, `kwijt`, don't come back with a dieet, only a reïncarnatie ends it). `week.ts` keeps one when its three runs beat three runs of the halving.
- Stomach perks are a tree of 15 (each but the first ones needs another first). A detox can also start a challenge (no tap income, or no upgrades) with its own oorkonde at 1 mld snacks in that run.
- Sausjes: 12 small upgrades, +2% production each. Secret oorkondes show as ??? until earned; records are on the Oorkondes screen.
- Groenteverse: with a frituurportaal, every 2-4 h Nelson spends a minute in a universe where he loves vegetables (green photo, a bakje of vegetables, a golden spruitje). 100 taps in that minute pull him back: snacktrek, ×3 production for 3 min. Missing it costs nothing.
- Vrijdagfinale (koning van de week): the worker counts what each player ate since the last Friday 19:00 UTC deadline (`week_score` on their row, the `koning` board in the reply); the first request after the deadline crowns that week's #1, who gets +10% production until the next Friday (`save.kampioen`, set by the server like `feest`).
- Snackvontuur (`#snackvontuur`, from Meer): a tree of missions (`TOCHT`), new every run (season start, each dieet and reïncarnatie). A mission opens when the ones in its `na` are done, and its goal counts from then (`missies` in the save). Claiming one (`tocht` action) pays seconds of production and a souvenir: +2% production for the rest of the run. Klussen (`klus`) can be claimed again and again for ingredients.
- Patch notes (`src/data/notes.ts`): players who played before see what they missed once, on their next visit; Meer → "Wat is er nieuw?" shows them all.
- In a background tab the title blinks with what's going on (golden kroket, challenger, Groenteverse, gelukskoekje, five meeuwen); otherwise "Nelson heeft honger…".
- Easter eggs (site only, no effect on the game): hold Nelson for 1.5s, the Konami code, typing "frikandel", the name "Nelson", night-time lines, Halloween and Friday headlines.
- Uitleg screen (`#uitleg`, from Meer): every mechanic explained to players, numbers read from `game.ts`.
- Productie screen (`#productie`, from Meer): each building's share, what every boost adds, what taps, golden kroketten and meeuwen are worth now.
- Snacknieuws in the tray after 50 taps: headlines unlocked by progress (`src/data/news.ts`).

## Leaderboard

One Durable Object (`Board`, `worker/board.ts`) with a SQLite row per player: name, avatar, token hash and the last verified save.

- First visit: `POST /api/join` creates the account and the starting save (server clock, server-chosen seed for golden snacks).
- Every 5 minutes, at 250 unconfirmed actions and when the tab hides (`sendBeacon`), `POST /api/checkpoint` sends the log (max 500 actions; taps within a second are one action). The server replays it with `apply()`, saves the result and answers with its save, the top 50, the world total and, when asked, your rank. The client continues from the server's save, so an edited local save snaps back.
- A wrong `seq` (another device, or importing a code) changes nothing and returns the server's save.
- Limits: one checkpoint per player per 5s, 10 joins per IP per hour, 100 kB bodies, actions at most 10s ahead of the server clock.
- Requests are `text/plain` so browsers skip the CORS preflight; the worker checks the `Origin` itself.
- The code in the 🏆 dialog (`id.token`) moves an account to another device.
- Players show up on the boards from 1.000 snacks ever (`TOP_MIN`), so accounts that tapped twice and left stay off; you always see your own rank.
- Seizoenen: a season is a month, ending on the last Sunday of the month at 20:00 Dutch time (summer time too), so four or five weeks. Then everyone starts over; the top five get a medal and everyone who took part a production bonus for the next season.
- Three boards: this week (the koning), this season (all-time snacks of the save, which restarts at every season) and All-Time-Highs (`ever`: each player's best season, the most they ate in one). The Feestweek counts golden kroketten per week.


## Adding a snack

Add its id to `SNACK_IDS` (`shared/game.ts`, which also makes its menu upgrade) and an entry to `SNACKS` (`src/data/snacks.ts`). Run the tests: the pacing test catches a menu that got too cheap or too expensive.
