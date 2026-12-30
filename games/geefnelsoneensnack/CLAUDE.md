# Geef Nelson een snack

Geef Nelson een snack: a Cookie Clicker-style idle game where players feed fried snacks to a photo of Nelson. The plan, with phases, is `docs/clicker-plan.md`. Layout, run, test and deploy commands live in `README.md`.

## Language

Player-facing text is Dutch; code, comments and commits are English.

Write Dutch the way a Dutch friend says it in a group chat: colloquial and idiomatic (`Nelson valt flauw`, `Hou hem samen vol!`). Literal translations ("Nelson smelt", "Plasje") read as wrong to players. When a new phrase is a judgement call, offer the user 2-3 options before shipping it.

## Worker (`worker`)

Runs on the Cloudflare free tier: 100k Durable Object requests and 100k storage row writes per day.

- Persist through `save()`, which only marks state dirty; `persist()` writes at most every `SAVE_MS`. Every storage write holds back all outgoing socket messages until it commits (the output gate), so a write in the message path lags every player.
- Use in-memory timers (`setInterval`, `setTimeout`). A storage alarm costs a request plus a write each time it fires.
- Every client request crosses a trust boundary: validate it in the worker. `apply()` already rejects malformed or impossible actions; names still need sanitising.
- A checkpoint replays up to `LOG_MAX` actions inside the Board object (30s CPU limit per request, but its run time is billed as duration): time a full replay (`node -e` loop over `apply`) after making `apply` or `sps` slower; it's ~4ms now.
- Count what a change costs per player-hour in requests and rows written before adding it (`docs/clicker-plan.md` 4.4 has the budget).

## Protocol changes

Message types live in `shared` and both apps import them. Site and API deploy together.

## Game rules (`shared/game.ts`)

- Change the save only through `apply()`: the worker will replay the same actions to verify the leaderboard, so a rule that exists only in the UI is a rule the server can't check.
- After changing numbers, run `node --test shared/game.test.ts` (the pacing test; `npm run check` skips the slow simulations) and `node shared/sim.ts` to see what moved.

## UI

Follow `DESIGN.md` (tokens, components, layout); new UI reuses its pieces instead of new one-off styles.

Most players are on phones. Check UI changes at phone width (Playwright `devices['iPhone 13']`) and at desktop width (1440×900). To reach a state like a running Vreetbui or a golden kroket on screen, write a save to `localStorage['nelson:game']` with `addInitScript` before the page loads (the page saves over it on unload). With an API configured, the first visit's join replaces that save: answer `**/api/*` with `page.route` instead. Screens open by hash: `#ranglijst`, `#oorkondes`, `#meer`, `#detox`, `#productie`, `#keuken`, `#uitleg`.

## Patch notes

A change players will notice gets an entry in `src/data/notes.ts` (`v` one higher, Dutch, one line per change). Returning players see it once on their next visit.

## Uitleg

`src/screens/Uitleg.tsx` explains every mechanic to players with numbers read from `game.ts`. A new mechanic gets a section there.

## Code style

Mark a known limit with a one-line comment: `// shortcut: <the limit>, <when to upgrade>`.

## The photo

`public/nelson.jpg` is a photo of a real person. Only his lower jaw moves (`src/engine/mouth.ts`, calibrated by `JAW` in `constants.ts`): chewing and opening, nothing else. Never repaint the photo or change his face in other ways; anything more is drawn on top as an obvious cartoon (`costume.ts`).
