# Snackbar design

The game looks like a Dutch snackbar: a red front with an LED counter, a tiled wall behind Nelson, a steel counter with your bakje, automat doors in the shop. Source: the design canvas "Geef Nelson een snack" (phone and desktop artboards). Everything below lives in `src/index.css` (tokens and component classes) and `src/ui/` (shared React parts).

## Rules

- Colors, fonts, radii: only the tokens at the top of `index.css`. Need a new one? Add a token there first.
- Icons: stroke SVGs in `src/ui/Icon.tsx` (24px grid, round caps, `currentColor`). Never emoji in the UI.
- Type: `--font-display` (Bungee) for numbers, prices and big titles; `--font-label` (Barlow Semi Condensed, 600-700) for names, buttons and labels; `--font-body` (Barlow) for sentences.
- Touch targets at least 44px (`--tap`). Every control is a real `<button>`/`<input>`; icon-only buttons get an `aria-label`.
- Styling goes in a class in `index.css`, not in `style={...}`. Inline styles only for per-item data (a position, an avatar color).
- Text stays Dutch and short (see AGENTS.md).

## Textures and surfaces

| Class | Use |
|---|---|
| `.front` | Red snackbar front with an inner outline: the top of every screen. `.is-vreet` turns it orange during a Vreetbui. |
| `.grooves` | Black ribbed panel: the LED counter, the leaderboard, the belly meter, the menu list. |
| `.tiles` | Tiled wall: behind Nelson and behind content screens. |
| `.steel` | Brushed steel: the bakje counter. |
| `.shutter` | Rolled-down shutter: the detox screen. |
| `--panel` / `--card` | Dark shop background / rows on it. |
| `.card` | White card on the tiles (settings, forms). |
| `.dark-card` | Black call-to-action card with a yellow `.token`. |

## Components

| Piece | Where |
|---|---|
| `Display` | `ui/parts.tsx`: LED counter, number plus scale word. |
| `Door` | `ui/parts.tsx`: square automat door with an icon; `on` = affordable (cream), otherwise grey; `gold` edge for upgrades; `badge` like "×2". |
| `Price` | `ui/parts.tsx`: yellow Bungee digits on black, grey when unaffordable. |
| `.row` | Shop row: Door, name + sub line, Price. `.row-focus` wraps the last bought one with its story. |
| `Segmented` | `ui/parts.tsx`: tabs, ×1/×10/×100, any choice of 2-4. |
| `.chip` | Pill on a light ground (bakje snacks, filters). |
| `Switch`, `Avatar`, `Front` | `ui/parts.tsx`. |
| `.btn--yellow` / `.btn--black` / `.btn--red` | Main action / buy / dangerous (hold to confirm). |
| `.toast` | Black status card over the stage (golden snack, new oorkonde). Use `flash(title, line)`. |
| `.strip` | Under the front: Snacknieuws, or a timer for a running effect. |
| `.cert` + `.seal` | Oorkonde certificate; `.cert--todo` for ones not earned. |
| `.stage--<plek>` + `Decor` | Where Nelson is (vijver, stal, polder, kermis): a scene behind the photo and a flat drawing in each bottom corner (`ui/Decor.tsx`). |
| `.challenge` | Black card at the bottom of the stage: an Eetwedstrijd challenger waiting, with a `.btn--yellow`. `.challenge--stack` puts two buttons side by side under the text (breiende oma's: Naar huis + Bloemetje). |
| `.shares` | Label, bar, percentage rows on a `.card` (Productie: a building's share, a Feestweek goal). |
| `.beurs` | Frituurvetbeurs rows: name with price, sub line, Koop/Verkoop `.small-btn`s. |
| `.room` + `.room__floor` | Automatiek: one room per building, the buy row on top and a floor with a drawing (`Sprite`, `ui/Sprites.tsx`) per building owned; walls are the `--room-*` tokens. `.badges` / `.badge-up` show the upgrades on it. |
| `.tip` | Cookie Clicker's building tooltip: `.tip--float` left of the shop on desktop hover, `.tip--inline` under the room when its floor is tapped on a phone. |
| `.cursors` | Helpende handen circling Nelson, poking in turn (two rings, sized with container units). |
| `.explain` | Uitleg: a `.card` that is a `<details>`, folding open per topic. |
| `.werkbank` | Keuken: the Aanrecht with the Koelkast list. Phone: the Aanrecht sticks to the top of the page while the list scrolls under it (not below 600px of height). Desktop: list left, Aanrecht right (sticky), so you drag across. |
| `.dishes` / `.dish-pill` | Gerechten: the dishes running, one per kind. Keuken: `.shares` rows with name, tier, effects and a time bar. Nelson: black pills bottom-left of the wall with name, effect and time. Each kind has a colour token (`--kind-prod` red, `--kind-tik` blue, `--kind-goud` gold, `--kind-meeuw` teal, `--kind-beest` purple), set as `--kind` by `.kind--<kind>`: the pill's edge and effect, the row's bar, `.kind-dot` before a recipe name. |
| `.bord-row` / `.bord-chip` | Nelson's plate: a Keuken row per dish waiting (dot, name, how long it keeps, effects, an Eten button); on Nelson's screen a yellow chip "Op je bord: n · eten" above the dish pills that opens the Keuken. |
| `.chip.is-zin` | The bakje snack Nelson has zin in: red edge and a `.badge` "zin!". |
| `.choices` | Two-column grid of `.perk` buttons on a `.card` (auras, recipes); `aria-pressed` marks the chosen one. |
| `.plots` + `.plot` | Moestuin plots; `.is-ripe` turns one green. |
| `.strip--luck` | The strip as a button: a gelukskoekje to tap. `.strip--bad` for Maagpijn, `.strip--groen` for the Groenteverse. |
| `.is-groen` | On the stage during the Groenteverse: Nelson's photo turns green (`--groen`). |
| `Ingr` + `.ingr` | `ui/Ingredients.tsx`: one 32×32 drawing per Keuken ingredient (flat colors, ink outline, like `ui/Plants.tsx`), next to its name in the Koelkast, on the Aanrecht, in the Winkel and while dragging; `.is-rot` greys it. A new ingredient gets a drawing there. |
| `.door--zeldzaam` / `--episch` / `--legendarisch`, `.rarity`, `.badge-up--<rarity>` | A building upgrade's rarity this run (`--zeldzaam`, `--episch`, `--legendarisch` tokens): coloured door edge (legendarisch glows), a pill on the featured card, the badge on its Automatiek row. |
| `.route` + `.route__stop` | Snackvontuur: the route as dots on a dotted line; `.is-done` (black dot with a check), `.is-here` (black row, yellow dot). |
| `.finale` | Vrijdagfinale line with a crown at the top of the season board (`.board__intro`); `.crown` next to the champion's name. |
| `SeizoenPopup` + `.finale-clock` | `components/Seizoen.tsx`: once a season a pop-up with a ticking LED clock (`.display`) and what happens at the Seizoensfinale; after that the clock lives only on the ranglijst. |

## Layout

- Phone (below 1024px): one page at a time, bottom nav Nelson · Winkel · Keuken · Detox · Tempel · Meer (Snackvontuur, Ranglijst, Oorkondes, Productie and Uitleg open from Meer, in that order). The Tempel tab carries a lock until the first reïncarnatie (it still opens and says what it takes); a yellow dot on a tab means something waits there (Detox: Nelson can reïncarnate; Tempel: geloof is full). On desktop Detox and the Tempel stay cards in Meer. The Keuken puts the parts you come back for first (moestuin, receptenboek, then lab and dragon) and the ones not open yet last. Nelson: front, strip, stage (Nelson fills it, cropped like a cover photo, + bakje). Winkel: front (snack count) + the shop with Automatiek / Upgrades / Beurs tabs; its nav icon carries the count of upgrades you can buy. On every other page, something at Nelson that needs you (golden kroket, challenger, duel, Groenteverse, Klikgekte, gelukskoekje) shows as a yellow `.event-pill` above the nav that goes back to Nelson; toasts drop from the top (`.toast--page`; on desktop the same toast sits top right on every screen but the snackbar). Below 760px of height the front and bakje shrink so Nelson keeps room.
- Desktop (1024px and up, `useWide()`): the nav moves into the front; the snackbar becomes three columns (ranglijst + oorkonde + detox | stage | upgrades + Automatiek rooms). Other screens center their content on the tiles.
- Screens: `src/screens/`, switched by the URL hash (`useScreen`). A new screen: add it to `SCREENS`, render a `Front` and a `.screen__body`, and add it to `Nav` if it belongs in the menu.

## Adding game content

- A building: rules in `shared/game.ts`, then an icon in `ui/Icon.tsx`, a drawing in `ui/Sprites.tsx`, a `--room-*` wall token and an entry in `BUILDING_NAMES` (`src/data/names.ts`) with its one-line story.
- An upgrade kind or achievement kind: its text and icon in `upgradeText` / `achievementText`.
- A Snacknieuws headline: `src/data/news.ts`.
