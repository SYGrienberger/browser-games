# Geef Nelson een snack → idle clicker

How to turn the game into a Cookie Clicker-style game with real progression and an online leaderboard, on the Cloudflare free tier.

Decided: everything Cookie Clicker doesn't have goes: the live lobby (WebSockets, cursors, emoji, hunger meter, teamhap, frenzies, group goals, cravings), Trolls and bad snacks, and speedrun rooms. The lobby also costs most of the free-tier budget (see 4.6). The social part becomes a leaderboard ranked by all-time snacks, cloud save and a shared world counter. The feel of a feed stays (drag or tap, chewing, crumbs, sauce, hot snacks, burps, voice lines): that's the click feedback.

Dutch names: the user approved the proposals below; where a list had options, the first one ships.

## 1. What makes Cookie Clicker work

| # | System | How it works in Cookie Clicker | Why it hooks |
|---|---|---|---|
| 1 | **Big click** | Clicking the cookie gives 1 cookie (later +1% of CpS per click, ×777 during Click Frenzy). | Instant feedback; the only thing to do in minute one. |
| 2 | **Buildings** | 20 producers (Cursor 15 → Grandma 100 → Farm 1.1k → Mine 12k → Factory 130k → Bank 1.4M …). Each costs `base × 1.15^owned`; each tier is ~10× the price and ~6-8× the output of the previous one. | Something affordable is always a few seconds or minutes away. Exponential costs balance exponential income. |
| 3 | **Upgrades** | One-off purchases that unlock when a condition is met: building ×2 at 1/5/25/50/100… owned, click +1% CpS, synergies (grandmas boost other buildings), flavoured cookies (+% everything). | Lots of small goals, and "this one purchase doubled my income" moments. |
| 4 | **Golden cookies** | Spawn every ~5-15 min, gone after ~13 s. Random effect: Frenzy (×7 CpS 77 s), Lucky (+15% of bank, capped at 15 min of CpS), Click Frenzy (×777 clicks 13 s), Building Special. | Variable rewards: the reason to keep the tab in sight. |
| 5 | **Achievements + milk + kittens** | ~600 achievements; each adds 4% "milk"; kitten upgrades multiply CpS by milk. | Collecting turns into production, so completionism pays. |
| 6 | **Prestige (Ascension)** | Reset everything; gain prestige levels = cube root of all-time cookies / 1e12. Each level is +1% CpS forever, and heavenly chips buy permanent upgrades (offline production, golden cookies more often, keep upgrades). | The second run goes much faster. Turns a finite game into an endless loop. |
| 7 | **Offline production** | Earn a share of CpS while away (unlocked via prestige upgrades). | "Welcome back, you made X." Return hook. |
| 8 | **Sugar lumps** | One ripens every 24 h of real time; spent to level buildings (+1%, unlocks minigames). | Daily return hook that cannot be ground out. |
| 9 | **Wrinklers / Grandmapocalypse** | Optional dark storyline; wrinklers drain 5% CpS each but give back 110% when popped. Wrath cookies can be bad. | Risk/reward, a choice between a safe and a greedy path, and lore. |
| 10 | **Minigames** | Garden, Stock market, Pantheon, Grimoire on levelled buildings. | Depth for late-game players. |
| 11 | **Flavour** | News ticker that changes with progress, number names (million → quindecillion), shadow achievements, "???" silhouettes for unknown buildings. | Humour and discovery: you want to see what comes next. |
| 12 | **Store UX** | Buy ×1/×10/×100, items grey when unaffordable, upgrades sorted by price, the next locked building shown as "???". | Removes friction; always shows the next goal. |

The core pacing rule: a new purchase about every 30-60 s in the first hour, then stretching to minutes, with a golden cookie or upgrade regularly giving a big jump. Costs and income both grow exponentially, so progress feels steady on a log scale.

## 2. Where Nelson is now

- One action: drag or tap a snack into his mouth. Every snack is worth the same (1).
- **Nelson refuses snacks while chewing** ("Mond vol!", about 1.8 s per snack outside frenzy). That kills the core clicker loop and has to go first.
- Personal progress: one session counter (`eaten`, not even saved). No spending, no unlocks.
- Shared progress: global `total`, costumes at 500 / 5.000 / 25.000 world snacks.
- Live layer over one WebSocket per player: hunger meter, teamhap, frenzy, group goal, craving, Trolls and bad snacks, emoji, cursors, speedrun rooms. All of it gets removed (section 4.6).

## 3. The game

### 3.1 Currency and the tap

- Currency: snacks fed. Display: `1,2 miljoen snacks` and `34,5 per seconde`.
- Tap value: 1, plus click upgrades (+1% of SPS per tap, like Cookie Clicker's mouse upgrades).
- **Tapping Nelson's face feeds the selected snack**: a big tap target on phones. Drag still works.
- The chew animation becomes cosmetic: taps always count; a tap during chewing just restarts the chew.
- Taps are capped at 20 per second (the leaderboard check in 4.4 uses the same cap, so an honest player never hits a rejection).

### 3.2 Buildings (producers)

Same curve as Cookie Clicker (`cost = base × 1.15^owned`, roughly ×11 price and ×6 output per tier). v1 ships 10; the list is data, so more is one line each.

| # | Building (proposal) | Base cost | Snacks/s | Joke |
|---|---|---|---|---|
| 1 | Helpende hand | 15 | 0,1 | A hand that pokes snacks in (cursor) |
| 2 | Oma | 100 | 1 | Oma who keeps frying "want je bent zo mager" |
| 3 | Frituurpan | 1.100 | 8 | Home deep fryer |
| 4 | Snackbar | 12.000 | 47 | The local snackbar |
| 5 | Snackwagen | 130.000 | 260 | Fair truck |
| 6 | Snackmuur | 1,4 mln | 1.400 | Snacks out of the wall |
| 7 | Bezorger | 20 mln | 7.800 | Scooter delivery |
| 8 | Frikandellenfabriek | 330 mln | 44.000 | |
| 9 | Frituurvetraffinaderij | 5,1 mld | 260.000 | |
| 10 | Frituurportaal | 75 mld | 1,6 mln | Portal to the frying dimension |
| later | Tijdmachine, Ragoutreactor, Nelson-kloon … | | | Last one: Nelson feeds himself (Cookie Clicker's "You") |

Avoid real brands (FEBO).

### 3.3 Upgrades

All of these are rows in a data table, each with an unlock condition and an effect:

- **Building tiers**: ×2 for a building at 1, 5, 25, 50, 100 owned. One upgrade per building per tier, so this alone is 50 upgrades.
- **Snacks on the menu** (reuses the 10 existing snacks): start with only the frikandel in the tray; each other snack is an upgrade (`Kroket op het menu`: +5% all production) that also adds it to the tray. Collection and progression in one, with art that already exists.
- **Tap upgrades**: two that double the tap (100 and 500 snacks, like Cookie Clicker's first cursor upgrades), then five that each add 1% of SPS to every tap.
- **Oma synergies**: each building ×2 and "+1% per X oma's", like Cookie Clicker's grandma types (`Snackbar-oma`, `Fabrieksoma`).
- **Sauces** (`Mayo`, `Curry`, `Pindasaus`, `Oorlog`): +% everything, scaled by achievements (the milk/kitten role, see 3.5).

### 3.4 Golden snack

A golden snack flies over Nelson every 5-15 min and lasts 13 s. Tap it for one effect:

| Effect | Value | Name |
|---|---|---|
| Production ×7 for 77 s | most common | `Vreetbui` |
| +15% of your snacks (max 15 min of production) | common | `Meevaller` |
| Tap ×777 for 13 s | rare | `Klikgekte` |

The snack itself: `Gouden kroket`.

Spawn times and effects come from a seeded random sequence per player (`hash(seed, n)`), so the server can check them (4.4). Knowing the seed lets a cheater predict golden snacks, not create extra ones.

### 3.5 Achievements and Nelson's belly

- Achievements for: snacks all-time, SPS, buildings owned, golden snacks tapped, taps, leaderboard rank, secrets (e.g. tap Nelson 1.000 times in a minute).
- Each achievement adds 4% **belly** (the milk analogue). The sauce upgrades multiply production by belly. Show the belly on the photo: the costume layer can already draw on the canvas.
- The three costumes become personal unlocks (at all-time snack milestones) instead of world-total unlocks.

### 3.6 Prestige: Nelson goes on a detox

- Button unlocks at 10 mld all-time snacks. Nelson goes on a `Detox`: everything resets.
- You earn **extra stomachs** (cows have four): `floor(cbrt(all-time / 1e6))`. Each stomach is +10% production forever; spent stomachs buy permanent upgrades: more offline earnings, golden snacks more often, start with the snack menu, keep 1 building tier.
- Scale (`1e9`) is tuned by the simulation in 4.5. Target: first detox after about 2-3 h of active play, the second run reaching the same point in about half that.

### 3.7 Offline earnings

On return: "Terwijl je weg was heeft Nelson 4,2 miljoen snacks gegeten". Start at 10% of SPS, capped at 8 h; stomach upgrades raise both. This is the most important return hook for a phone game, so it's in v1 (Cookie Clicker locks it behind prestige; on a phone that's too harsh).

### 3.8 Social without sockets

- **`Ranglijst`**: top 50 ranked by all-time snacks (including past detoxes); each row shows name, avatar, snacks per second and stomachs. Plus your own rank.
- **Wereldteller**: the sum of every player's all-time snacks, kept by the server as a running total. Shown in the header like now.
- **Cloud save**: your save lives on the server too, so the export code (account token) moves it to another phone.

## 4. Technical shape

### 4.1 Economy module

Pure functions in `shared/game/` (shared now, because the worker replays it to verify the leaderboard):

```ts
interface Save { v: 1; seed: number; snacks: number; allTime: number; taps: number; owned: Record<string, number>; upgrades: string[]; achievements: string[]; stomachs: number; golden: number; t: number }
type Action = [ms: number, 'taps', count: number] | [ms: number, 'buy', building: string, amount: number]
  | [ms: number, 'up', upgrade: string] | [ms: number, 'gold', n: number] | [ms: number, 'detox'];
apply(save, action): Save | null      // null: not allowed (unaffordable, too many taps, golden snack n isn't up at ms)
advance(save, ms): Save              // production between actions, closed-form (snacks += sps × dt), no per-frame stepping
sps(save): number
```

The client runs the game through `apply` and `advance` and appends each action to a log. Data tables (`buildings.ts`, `upgrades.ts`, `achievements.ts`) hold the content.

### 4.2 Loop and rendering

- The client ticks the economy every 100 ms in a small store read with `useSyncExternalStore`; only the counter, shop rows and buttons re-render. The canvas already runs outside React. Taps are logged as one `taps` action per second.
- Numbers: plain JS doubles (up to 1e308, enough). Format in Dutch, which uses the long scale: `miljoen` 1e6, `miljard` 1e9, `biljoen` 1e12, `biljard` 1e15, `triljoen` 1e18.

### 4.3 Saving

- `localStorage` key `nelson:save` (save + action log since the last checkpoint), written every 5 s and on `pagehide`.
- Every 5 minutes while the tab is visible, plus on `pagehide` via `navigator.sendBeacon`, the client sends a checkpoint (4.4).
- Export code = player id + token: restores the account on any device.

### 4.4 Leaderboard: server-verified checkpoints

An idle game's score can't be checked by looking at it, but it can be **replayed**. The server stores the last verified save per player and accepts only what it can reproduce:

```
POST /api/checkpoint { id, token, seq, log: Action[] }
```

1. Look up the player (one SQLite row: `id, name, av, token_hash, seq, save, all_time, server_t`). Reject a wrong token or `seq` (two tabs or devices: the second one reloads from the server).
2. Time check: the log's span must be ≤ server time since the last checkpoint (+ a little slack). Clients can't fast-forward their clock.
3. Replay: `advance` and `apply` each action from the stored save. Any `null` (unaffordable purchase, more than 20 taps in a second, a golden snack that isn't due) rejects the whole log.
4. Offline earnings are computed from the server's own clock.
5. Save the new row, update the world total, reply `{ ok, save, top, rank }`. On rejection the reply carries the server's save and the client continues from that.

What a cheater can still do: run an autoclicker at 20 taps/s. That's a known Cookie Clicker trait and is bounded. They can't edit the save, buy what they can't afford, speed up time, or reroll golden snacks.

Costs on the free tier (Workers: 100k requests/day, 10 ms CPU per request; Durable Objects: 100k requests/day, 100k SQLite rows written/day, 5M rows read/day; going over makes calls fail, never a bill):

| Per checkpoint | Cost |
|---|---|
| Requests | 1 Worker + 1 DO |
| Rows written | ~4 (player row, its `all_time` and `ever` index entries, world total), plus once a month a season's end: one UPDATE over every player row and one `seasons` row. The weekly koning count rides on the player row (`week_score`, no index), so it adds no writes; opening Deze week on the Ranglijst counts your rank with a table scan |
| CPU | Replaying 5 min of actions (~300 tap seconds plus a few purchases, closed-form between them) takes well under 1 ms |

At 12 checkpoints per player-hour, writes are the limit: ~33k checkpoints/day, about **2.700 player-hours per day**. Checkpointing every 10 minutes doubles that. The top 50 is kept in memory and returned with each checkpoint, so playing costs no extra reads. Opening the leaderboard tab is one `GET /api/top`; the rank uses `COUNT(*) WHERE all_time > ?` on the index, fine below ~10k players for the 5M reads/day.

When the budget runs out, checkpoints fail, the client keeps playing on its local save, and it retries with the longer log after the 00:00 UTC reset. Nobody loses progress.

One Durable Object (`Board`) holds everything: single-threaded, so no races between a player's checkpoints, and the SQLite table is its storage.

### 4.5 Balance simulation

A node script that plays greedily (always buys the best cost / SPS-gain) with N taps per second, and prints the time to each building, upgrade, and the first detox. Targets: first building < 30 s, a purchase every 30-60 s in the first hour, first detox at 2-3 h. Run it on every change to the data tables; it doubles as the test for the economy module. Add a test that replays a recorded log through `apply` and checks it reaches the same save as the client did.

### 4.6 Why the lobby goes

Incoming WebSocket messages cost 1/20 of a request. The client now sends a feed batch and a cursor update every 100 ms: up to 20 messages per second per active player, about 1 DO request per second, **3.600 per player-hour**. 100k requests/day covers about 28 player-hours of lobby. A checkpoint every 5 minutes is 12 requests per player-hour: 300× cheaper.

What gets deleted: the `Nelson` Durable Object's sockets, ticks and events, `useLive`, cursors, `Lobby`, `RoomPanel`, `PlayersDialog`, `FactionSwitch`, `HungerMeter`, `EventBar` (or reused for golden-snack effects), speedrun rooms (`?room=`, `useSway`, wind), bad snacks (`BAD_IDS`, `BAD_SNACKS`, gag, shield), and the matching `ServerMsg` types. The Durable Object migration needs a `deleted_classes` entry for `Nelson` (or rename it to `Board`) in `wrangler` config. That drops the old global total; seed the new world total with it once.

## 5. Phases

1. **Core loop, local only** (done): remove the chew gate and add tap on Nelson; economy module with the action log, plus the simulation; 10 buildings; tier, snack-menu and tap upgrades; golden snack; offline earnings; local save; shop UI. Delete the lobby (keep the world counter as a read-only `GET /api/stats` until phase 2).
2. **Online** (done): `Board` Durable Object with checkpoints, leaderboard, world total, cloud save, export code. Worker deploys before the site (protocol change). As built: the world total shows in the 🏆 dialog, not the header; a checkpoint holds at most 500 actions (CPU); the leaderboard refreshes through a checkpoint when the dialog opens instead of a separate `GET /api/top`; the client always continues from the server's save.
3. **Depth** (done): achievements, belly and sauces; detox prestige and stomach upgrades; news ticker (`Snacknieuws`, lines change with progress); personal costumes. As built: 65 achievements (no leaderboard-rank or secret ones: the server can't replay a rank, and a secret needs its own counters); the belly shows as a percentage in the 🏅 dialog, not drawn on the photo; first detox at 10 mld all-time (about 2.5 h), stomachs = cbrt(all-time / 1e6) at +10% each, so the second run gets back there in about 40% of the time; perks cost 5-30 stomachs.
4. **Long tail** (done, minus the minigame): seagulls (`Meeuwen`, the wrinkler analogue: each eats 5% of production, popping one gives back 110%), daily `Gouden saus` (sugar lump: one per 24 h, levels buildings), more buildings, maybe one minigame (a `Frituurvetbeurs` stock market). A weekly leaderboard next to the all-time one. As built: meeuwen from 10 mln all-time, at most 5, one lands every 3-8 min; gouden saus from 1 mld all-time; three more buildings (Tijdmachine, Ragoutreactor, Nelson-kloon); weekly board Monday to Monday UTC, scored from your last checkpoint before the week; ~4 rows written per checkpoint now. The Frituurvetbeurs minigame is not built.

5. **Content without a grind** (done): synergy upgrades; Vreetbui and Klikgekte stack (a combo); meeuwen give back more the longer they sit, and a golden one carries a golden kroket; the Eetwedstrijd (a challenger every 20-40 min, tap 120-210 times in a minute); Feestweek (a weekly golden kroket goal for everyone, counted by the server); the Frituurvetbeurs; a Productie screen with every share and boost. Taps beyond 6 a second count for a quarter and the tap % upgrades went from 1% to 1.5%, so a steady tapper beats a fast one less than before. Pacing at 5 taps/s: 1 mld after ~62 min (was ~81), first detox after ~2 h 7 min (was ~2 h 35); at 20 taps/s it barely moved (1 mld 54 min, 10 mld 1 h 47).

6. **More Cookie Clicker** (done): more golden kroket effects including burnt ones; the Frituurdraak with auras; a 15-perk stomach tree; challenge runs; gelukskoekjes in the news; the Moestuin; the Receptenboek; 12 sausjes; secret oorkondes and records; the Vrijdagfinale (weekly champion buff). Seasons were left out at first; they came later as one week each (Sunday 20:00 Dutch time), with All-Time-Highs showing each player's best season. Later: the Groenteverse, a minute every 2-4 h (with a frituurportaal) where Nelson loves vegetables; tap him back for snacktrek, plus its own headlines. Pacing at 5 taps/s, median over 8 seeds: first detox ~2 h 7 (was ~2 h 5).

7. **Oma-onrust** (done; Cookie Clicker's grandmapocalypse, our own way): three upgrades from 50/100/150 oma's double the oma's each and make golden kroketten burn more often. Breiende oma's sit next to Nelson (one per upgrade) and make burning likelier still; left 20 min they finish a trui (15 min of production), sent home early they give an ingredient and a geheim recept's hint. A bloemetje (15 min of production) or oma's own cooking calms them for an hour. No new requests or storage writes: it all runs in `apply`/`advance`.

8. **Plekken and past the Oerknal** (done): Nelson can be at the vijver, stal, polder or kermis, free to change. Each plek drops its own ingredients every 150 taps, keeps them on offer in the Winkel, has three streekgerechten cooked only there, and a catch (meeuwen, wasbeer or mollen 1.5× as often; at the kermis golden kroketten burn 10% more often). Five buildings past the Oerknal, each 2x the one before (on the full ~6.5x curve a month's smart player made 74 reïncarnaties instead of 14; at 2x it makes 20), from the 6th reïncarnatie (from the 5th, the week's smart player had 9 reïncarnaties instead of 5) and 17/19/21/23/25 Levens (the Reuzenelson at 25), with synergies but no oorkondes of their own, so a season's oorkondes stay reachable in a week.

9. **After the fifth** (done): Levensloop (from the 6th reïncarnatie Nelson is reborn as Meeuw-, Oma-, Draak- or Spook-Nelson, each changing one rule and bringing 1-2 Levens on top when you leave it), three plekken in space after 5 reïncarnaties (maan, Mars, Mayoweg, with maankaas, marspieper and nine streekgerechten). Filialen in eight cities were built too and taken out again: they did too little.

10. **Weg is weg** (done): away, production also halves every 4 h (offline boosts included), and back after an hour Nelson is chagrijnig: production ×0.5 until 100 taps or a dish. Spook-Nelson is exempt. A 2 h half-life made the week's smart player faster (6 reïncarnaties: it detoxed more), 4 h keeps it at 5.

## 6. Decisions

1. Dutch names: the proposals above ship as written.
2. Everything Cookie Clicker doesn't have is removed, speedrun rooms included.
3. Leaderboard: ranked by all-time snacks, snacks per second shown in each row.
4. Seasons last a month and end on the last Sunday of the month at 20:00 Dutch time; the leaderboard is the season, the Feestweek and the koning van de week (most eaten since the last Friday deadline) run Friday to Friday, and All-Time-Highs show each player's best season, so a grinder's record stays on a board.
5. A season is the whole game: a smart player who plays 4 hours a day has every oorkonde but the month's and 5 reïncarnaties after 7 days, not after 6 (`shared/week.ts`, asserted in `game.test.ts`); after that each reïncarnatie asks a flat `REINC_LATE` × the fifth, so the month holds about 15 (oorkondes at 8, 12 and 15; `node shared/week.ts 42 4 28`). Each reïncarnatie asks 3000× the last; the ladders of snacks, snacks per second and space buildings stop where that player gets in a week.
