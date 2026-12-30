// The idle-clicker rules: pure functions over a Save, so the worker can replay a player's actions later (leaderboard).
// Every change goes through apply(); production between actions is closed-form in advance().

import {
  ALTIJD, AURAS, AURA_VET, CAP, DRAAK_FOOD, GOUD_ADEM, INGR, KAST_MAX, kastMax, KAST_W, MAX_COOK, MISLUKT_KP, MISLUKT_SEC, MISLUKT_VET, NEAR_ROT, VOL_MS, ROTEREND, WINKEL_MAX, PLEKKEN, PLEK_BURNT, PLEK_TAPS, PLEK_X, MARS_VET, MAYOWEG_GOLD, RUIMTE, plekDrops,
  RECIPES, SAUZEN, TIERS, WINKEL_MS, WINKEL_N, AWAY_SPOIL, connected, dishOf, kookLevel, matchRecipe, paces, sides, type Cell, type Kind,
} from './keuken.ts';

export const SNACK_IDS = [
  'frikandel', 'speciaal', 'kroket', 'bitterballen', 'kaassouffle',
  'patat', 'kipcorn', 'loempia', 'bamischijf', 'mexicano',
] as const;

export interface Building { id: string; base: number; sps: number }
// Cookie Clicker's curve: each tier ~11x the price for ~6x the output.
export const BUILDINGS: Building[] = [
  { id: 'hand', base: 15, sps: 0.1 },
  { id: 'oma', base: 100, sps: 1 },
  { id: 'pan', base: 1_100, sps: 8 },
  { id: 'snackbar', base: 12_000, sps: 47 },
  { id: 'wagen', base: 130_000, sps: 260 },
  { id: 'muur', base: 1.4e6, sps: 1_400 },
  { id: 'bezorger', base: 2e7, sps: 7_800 },
  { id: 'fabriek', base: 3.3e8, sps: 44_000 },
  { id: 'raffinaderij', base: 5.1e9, sps: 260_000 },
  { id: 'portaal', base: 7.5e10, sps: 1.6e6 },
  { id: 'tijdmachine', base: 1e12, sps: 1e7 },
  { id: 'reactor', base: 1.4e13, sps: 6.5e7 },
  { id: 'kloon', base: 1.7e14, sps: 4.3e8 },
  // The space age: the same curve on, ~13x the price for ~6.5x the output.
  { id: 'satelliet', base: 2.2e15, sps: 2.8e9 },
  { id: 'maan', base: 2.9e16, sps: 1.8e10 },
  { id: 'vulkaan', base: 3.7e17, sps: 1.2e11 },
  { id: 'planeet', base: 4.8e18, sps: 7.8e11 },
  { id: 'zon', base: 6.3e19, sps: 5.1e12 },
  { id: 'wormgat', base: 8.2e20, sps: 3.3e13 },
  { id: 'mayoweg', base: 1.1e22, sps: 2.1e14 },
  { id: 'zwartgat', base: 1.4e23, sps: 1.4e15 },
  { id: 'quantum', base: 1.8e24, sps: 9.1e15 },
  { id: 'oerknal', base: 2.3e25, sps: 5.9e16 },
  // Past the Oerknal (BEYOND_FROM on): the same curve on, for after the first week. They open at the BEYOND_REINC-th
  // reïncarnatie, one past the week's last (open from the 5th, the week's smart player had 9 in it instead of 5), and have no
  // oorkondes of their own, so a season's oorkondes stay reachable in a week (week.ts).
  // Each makes only 2x as much as the one before (not ~6.5x): a month's smart player makes 20 reïncarnaties with them,
  // 14 without; on the full curve it made 74, at 3x 27 (`node shared/week.ts 42 4 28`).
  { id: 'multiversum', base: 3.0e26, sps: 1.2e17 },
  { id: 'simulatie', base: 3.9e27, sps: 2.4e17 },
  { id: 'hemel', base: 5.1e28, sps: 4.8e17 },
  { id: 'oneindig', base: 6.6e29, sps: 9.6e17 },
  { id: 'reuzenelson', base: 8.6e30, sps: 1.92e18 },
];
export const BEYOND_FROM = BUILDINGS.findIndex((b) => b.id === 'multiversum'), BEYOND_REINC = 6; // REINC_WEEK + 1 (defined further down)
/** Levens each one past the Oerknal also needs: the Reuzenelson only at 25 (a smart player has ~18 after the first week). */
export const BEYOND_LEVENS = [17, 19, 21, 23, 25];
/** Whether this building can be bought: the ones past the Oerknal from the BEYOND_REINC-th reïncarnatie and their BEYOND_LEVENS. */
export const buildingOpen = (s: Save, b: Building) => {
  const i = BUILDINGS.indexOf(b);
  return i < BEYOND_FROM || (s.reincs >= BEYOND_REINC && s.levens >= BEYOND_LEVENS[i - BEYOND_FROM]);
};

export const GROWTH = 1.15;
export const TAP_MAX = 20;                 // taps per second (burst and refill), the same cap the server will check
// Taps a second at full value; the ones beyond count for TAP_EXTRA, so tapping steadily pays and mashing hardly adds.
export const TAP_FULL = 6, TAP_EXTRA = 0.25;
export const AWAY_MS = 90_000;             // no action or heartbeat for this long: you're away
export const OFFLINE_RATE = 0.1, OFFLINE_CAP_MS = 8 * 3600_000;
// Away, production also halves every OFFLINE_HALF_MS (the first hour still pays, a whole night far less), with every
// offline boost: it pays to come back and feed him. Spook-Nelson is the exception (his whole point is eating away).
// Back after HONGER_AWAY_MS or more, Nelson is chagrijnig: production HONGER_X until HONGER_TAPS taps or a dish.
export const OFFLINE_HALF_MS = 4 * 3600_000, HONGER_AWAY_MS = 3600_000, HONGER_TAPS = 100, HONGER_X = 0.5;
export const GOLD_MS = 13_000, FIRST_GOLD_MS = 3 * 60_000, VREET_MS = 77_000, VREET_X = 7, KLIK_MS = 13_000, KLIK_X = 777;
export const MENU_BONUS = 0.05, TAP_PCT = 0.015;
export const BELLY_PER_ACH = 0.02;          // Cookie Clicker's milk: each achievement fills Nelson's belly 2% (4% until the oorkondes survived a season)
export const DETOX_AT = 1e10;               // all-time snacks before the first detox
export const STOMACH_BONUS = 0.05, STOMACH_PERK = 0.06; // production per stomach, spent or not (with the Rekbare maag perk)
// Above STOMACH_FULL stomachs each one counts STOMACH_DECAY times the one before it (1001: 4.5%, 1002: 4.05%, ...), so all of
// them together add at most STOMACH_DECAY / (1 - STOMACH_DECAY) times the full bonus: detoxing can't run away forever.
export const STOMACH_FULL = 1000, STOMACH_DECAY = 0.9;
// Reïncarnatie: the second reset. Nelson dies (of old age and a weight the size of a planet) and is born again. From
// REINC_AT snacks eaten since the last one you earn a Leven per factor 10 of all-time snacks above REINC_AT, at most
// REINC_MAX at once (the rest waits for the next one). It takes
// what a detox takes plus your stomachs and stomach perks; it keeps all-time snacks, oorkondes, the vitrine and the
// dragon. Every Leven, spent or not, lets REINC_FULL more stomachs count in full; Levens also buy LIFE_PERKS.
export const REINC_AT = 1e15, REINC_FULL = 250, REINC_MAX = 5; // at most REINC_MAX Levens per reïncarnatie
// Each reïncarnatie asks REINC_STEP times as much eaten in that life as the one before, up to the REINC_WEEK-th (a week
// holds about five); every one after that asks REINC_LATE times what the REINC_WEEK-th asked, so a monthly season holds
// about fifteen (week.ts, 4 hours a day: 5 after 7 days, 8 after ~13, 12 after ~21, 15 after ~27).
export const REINC_STEP = 6e3, REINC_WEEK = 5, REINC_LATE = 300;
/** Reïncarnaties with an oorkonde: the first week's, then the month's. */
export const REINC_OORKONDES = [1, 3, 5, 8, 12, 15];
export const LIFE_PERKS: [id: string, cost: number][] = [['vroeg', 1], ['oudemaag', 2], ['gouden', 3], ['karma', 5]];
// Oude maag keeps OUDEMAAG_KEEP of your stomachs, but never more than OUDEMAAG_FULL of the ones that count in full
// (stomachFull, which grows with your Levens): 10% of billions of stomachs was far too much late in a season, and half of
// stomachFull alone was more than 10% early on (the week's smart player had its 5 reïncarnaties on day 5, not 7).
export const KARMA_BONUS = 0.5, VROEG_N = 50, OUDEMAAG_KEEP = 0.1, OUDEMAAG_FULL = 0.5;
// Frituurtempel (from the first reïncarnatie). Heilig vet: each reïncarnatie brings 1 + HEILIG_PER_10 per factor 10 eaten
// above REINC_AT in that life (no cap), spent on the VET_TREE: four branches of five, each node needs the one before it.
// The fourth branch, the Zonden, is the strongest and each node has a downside (see zonde and where it's used).
export const HEILIG_PER_10 = 4;
export const VET_TREE: [id: string, cost: number][] = [
  ['p1', 1], ['p2', 3], ['p3', 6], ['p4', 10], ['p5', 15], // productie
  ['g1', 1], ['g2', 3], ['g3', 6], ['g4', 10], ['g5', 15], // gouden kroketten
  ['t1', 1], ['t2', 3], ['t3', 6], ['t4', 10], ['t5', 15], // tikken en beestjes
  ['z1', 3], ['z2', 6], ['z3', 12], ['z4', 20], ['z5', 30], // zonden: big, with a catch
];
// Zegeningen (Cookie Clicker's grimoire): geloof fills by one every GELOOF_MS up to GELOOF_MAX and pays for a zegening.
// Each has its own odds of going wrong (`mis`), and going wrong costs something (`misMs` of maagpijn, or worse:
// see the 'zegen' action); the geloof is gone either way. Hoogmoed (z4) doubles what they do and makes them HOOGMOED_MIS
// times as likely to go wrong.
export const HOOGMOED_MIS = 1.5;
export const GELOOF_MAX = 100, GELOOF_MS = 17_000, ZEGEN_MS = 90_000, ZEGEN_X = 15, MIRAKEL_MS = 77_000, MIRAKEL_X = 77, WONDER_SEC = 3600, WONDER_LOSS_SEC = 900;
// Each zegening opens at a reïncarnatie, each tier of the VET_TREE at TIER_REINC, each relikwie at RELIC_REINC: content
// that takes days of play, however fast the snacks come.
export const ZEGENS: [id: string, cost: number, reincs: number, mis: number, misMs: number][] = [
  ['groei', 30, 1, 0.1, 0], ['vet', 40, 1, 0.15, 3 * 60_000], ['wonder', 50, 2, 0.15, 0], ['goud', 60, 3, 0.15, 2 * 60_000],
  ['tijd', 80, 4, 0.15, 0], ['mirakel', 100, 5, 0.25, 10 * 60_000],
];
export const TIER_REINC = [1, 2, 3, 4, 5];
// Meesterschap: the 4th and 5th node of a branch are its mastery; you can master at most MEESTER_MAX of the four branches
// (give one back with 'terug' to choose another), so two players' trees differ.
export const MEESTER_MAX = 2;
/** The branches (VET_TREE index / 5) whose mastery (4th node) you have. */
export const meesters = (s: Save) => [0, 1, 2, 3].filter((b) => vetNode(s, VET_TREE[b * 5 + 3][0]));
// Relikwieën: from the first reïncarnatie, one in RELIC_ODDS golden kroketten (and wasbeer and ufo chased off) turns up a
// relikwie you didn't have; placed on one of RELIC_SLOTS altars it gives its bonus. Found ones stay forever.
export const RELICS = ['vork', 'pan', 'zout', 'mand', 'bakje', 'kroon', 'zak', 'spies', 'pot'] as const;
export const RELIC_ODDS = 55, RELIC_SLOTS = 3, RELIC_REINC = [1, 1, 1, 2, 2, 3, 3, 4, 4];
const ZEGEN_SALT = 0x2e9e, RELIC_SALT = 0x4e1c;
/** Heilig vet a reïncarnatie now would bring. */
export const heiligGain = (s: Save) => (eaten(s) >= REINC_AT ? 1 + Math.floor(HEILIG_PER_10 * Math.log10(eaten(s) / REINC_AT) + 1e-9) : 0);
/** Heilig vet not yet spent. */
export const freeHeilig = (s: Save) => s.heilig - VET_TREE.filter(([id]) => s.tree.includes(id)).reduce((n, [, c]) => n + c, 0);
/** True when you have this node of the Heilig vet-boom. */
export const vetNode = (s: Save, id: string) => s.tree.includes(id);
/** Zonden: z1 Gulzigheid (production ×2, meeuwen eat twice as much), z2 Hebzucht (Meevaller and Kroketketting ×3, Brandje
 * ×3 and maagpijn three times as long), z3 Luiheid (offline ×3, taps ×0.5), z4 Hoogmoed (zegeningen twice as strong and
 * twice as likely to go wrong), z5 Vraatzucht (production ×4, stomachs count half). */
const zonde = vetNode;
/** What each sitting meeuw eats of production. */
export const gullEat = (s: Save, t = s.t) => (s.lijf === 'meeuw' ? 0 : GULL_EAT * (zonde(s, 'z1') ? 2 : 1) * (1 - dishX(s, 'meeuw', t)));
/** True when this relikwie is on an altar. */
export const relic = (s: Save, id: string) => s.altaar.includes(id);
/** Geloof at time t. */
export const geloofAt = (s: Save, t = s.t) => Math.min(GELOOF_MAX, s.geloof + (t - s.geloofAt) / (GELOOF_MS / (relic(s, 'zak') ? 1.5 : 1)));
/** What the critters pay, times. */
const beestX = (s: Save) => (vetNode(s, 't2') ? 5 : 1) * (relic(s, 'bakje') ? 2 : 1) * (1 + 2 * dishX(s, 'beest'));
/** What all your stomachs add to production (0.05 is +5%). */
export function stomachPct(n: number, each = STOMACH_BONUS, full = STOMACH_FULL) {
  const extra = Math.max(0, n - full);
  return each * (Math.min(n, full) + (STOMACH_DECAY * (1 - STOMACH_DECAY ** extra)) / (1 - STOMACH_DECAY));
}
/** How many stomachs count in full: STOMACH_FULL, plus REINC_FULL per Leven, plus those traded for legendarische upgrades. */
export const stomachFull = (s: Save) => STOMACH_FULL + REINC_FULL * s.levens + (vetNode(s, 'p3') ? 1000 : 0) + s.inruil;
export const STOMACH_SCALE = 1e6;                  // stomachs = cbrt(all-time / STOMACH_SCALE)
// Meeuwen (Cookie Clicker's wrinklers): from GULL_AT all-time snacks they land one by one, each eats GULL_EAT of
// production while it sits there and gives back what it ate when you chase it off: GULL_BACK right after landing,
// growing to GULL_BACK_MAX after GULL_RIPE_MS. One in GOLD_GULL is golden: chasing it off also gives a golden snack.
export const GULL_AT = 1e7, GULL_MAX = 5, GULL_EAT = 0.05, GULL_BACK = 1.1, GULL_BACK_MAX = 1.5, GULL_RIPE_MS = 3600_000, GOLD_GULL = 0.1;
const GULL_SALT = 0x601d;
// Oma-onrust (Cookie Clicker's grandmapocalypse, our own way): three upgrades (ONRUST_UPS, from ONRUST_OMA oma's each)
// make every oma ONRUST_X as productive, and the oma's restless: golden kroketten burn more often (ONRUST_BURNT by fase)
// and breiende oma's sit down next to Nelson, at most one per fase. Each makes a golden kroket BREI_BURNT more likely to
// burn while she knits. Left alone for BREI_MS she finishes her trui: BREI_TRUI_SEC of production. Sent home early she
// leaves BREI_SEC of production, one of BREI_GIFTS and whispers a geheim recept (geheimHints). A bloemetje (BLOEM_SEC
// of production) or one of oma's own dishes (special 'oma') calms them for KALM_MS: no extra burning, breisters go home.
export const ONRUST_UPS = ['onrust:schrift', 'onrust:koffie', 'onrust:breiclub'], ONRUST_OMA = [50, 100, 150], ONRUST_COST = [1e9, 1e11, 1e13];
export const ONRUST_X = 2, ONRUST_BURNT = [0, 0.1, 0.2, 0.35], BURNT_MAX = 0.9;
export const BREI_BURNT = 0.1, BREI_MS = 20 * 60_000, BREI_TRUI_SEC = 900, BREI_SEC = 60, BREI_GIFTS = ['rozijnen', 'slagroom', 'appelmoes', 'boter'];
export const BLOEM_SEC = 900, KALM_MS = 3600_000;
const BREI_SALT = 0x0b4e1, PLEK_SALT = 0x91e4;
// Levensloop: from the LIJF_REINC-th reïncarnatie on, Nelson is reborn as something else (`lijf`, picked at 'reinc'). A lijf
// changes one rule for that whole life, and leaving it (the next reïncarnatie) brings its `bonus` Levens on top:
// meeuw: meeuwen eat nothing and each one sitting adds MEEUW_GEEF to production, but taps count TAP_MEEUW;
// oma: Oma-onrust at its fullest from the start (three fases, without the upgrades); draak: dishes twice as strong, but no
// Winkel; spook: taps bring nothing, but away he eats in full (up to the usual cap).
export const LIJF_REINC = 5, MEEUW_GEEF = 0.1, TAP_MEEUW = 0.5;
export const LIJVEN: { id: string; bonus: number }[] = [{ id: 'meeuw', bonus: 1 }, { id: 'oma', bonus: 1 }, { id: 'draak', bonus: 2 }, { id: 'spook', bonus: 2 }];
// Gouden saus (sugar lumps): from SAUS_AT all-time snacks one ripens every SAUS_MS; level n of a building costs n
// and adds LEVEL_BONUS to that building's output.
// Soorten gouden saus (Cookie Clicker's sugar lump types): [name, odds, least, most]. Every one ripens on time; some bring more.
export const SAUS_SOORTEN: [id: string, odds: number, min: number, max: number][] = [['gewoon', 0.86, 1, 1], ['dubbel', 0.1, 2, 2], ['goud', 0.04, 2, 7]];
const SAUS_SALT = 0x5a05;
/** The n-th gouden saus: its kind and how many it brings. */
export function sausSoort(seed: number, n: number): [id: string, n: number] {
  let x = rnd(seed ^ SAUS_SALT, 2 * n), i = 0;
  while (i < SAUS_SOORTEN.length - 1 && x >= SAUS_SOORTEN[i][1]) x -= SAUS_SOORTEN[i++][1];
  const [id, , lo, hi] = SAUS_SOORTEN[i];
  return [id, lo + Math.floor(rnd(seed ^ SAUS_SALT, 2 * n + 1) * (hi - lo + 1))];
}
export const SAUS_AT = 1e9, DAY_MS = 86_400_000, SAUS_MS = 12 * 3600_000, LEVEL_BONUS = 0.03;
export const TIER_AT = [1, 5, 25, 50, 100];
const TIER_COST = [10, 50, 500, 50_000, 5e6]; // building x2 upgrades: owned count, price x base
// Zeldzaamheid: from the first dieet on, at the start of every run (each dieet and reïncarnatie) the seed draws each building upgrade's
// rarity: [name, what it multiplies that building by, times its normal price, odds]. Same unlock, so each run a few
// buildings suddenly pay off far more than the rest, and you only find out which when their upgrade shows up.
export const RARITIES: [id: string, x: number, costX: number, odds: number][] = [
  // A rarer one costs a little more but always pays off far better: luck is a reward, never a fine. Odds and prices keep
  // the 7-day season at 5 reïncarnaties (the first run of a season is all gewoon, so the first detox doesn't move).
  ['gewoon', 2, 1, 0.85], ['zeldzaam', 4, 2, 0.11], ['episch', 8, 3, 0.035], ['legendarisch', 16, 5, 0.005],
];
const RARITY_SALT = 0x7a2e;
export const LEGEND = RARITIES.length - 1;
// Erfstuk of inleveren: at a dieet every legendarisch building upgrade you bought this run is traded in (inleveren) for
// INRUIL_PCT of the stomachs that count in full after it (at least 1 each), except the one you picked to keep (`erf`).
// Traded stomachs (`inruil`) always count in full (they raise stomachFull as much), so each trade adds about INRUIL_PCT
// to what stomachs add, early in a life and past stomachFull alike; a later dieet doesn't eat them.
// Keeping one (meenemen) is dear: what your stomachs add halves (ERF_KOST). Their number becomes half of those that
// count in full, so past stomachFull you lose more than half of them; the lost ones (`kwijt`) don't come back with a later
// dieet, only a reïncarnatie ends that. In return the kept upgrade (`erfstukken`: [upgrade, the run it starts]) is
// legendarisch in the next run, episch in the one after, zeldzaam in the third (or what the draw gives, if better); you
// buy it again each run at that rarity's price. One at a time (ERF_MAX): a new one once the last has faded. Each one
// halves again. Kept for a whole life it was worth too much in week.ts: in the long lives after the fifth reïncarnatie
// the top building stays the same, so keeping always paid. Now it pays when that building makes much of production and
// the stomachs don't add much yet: early in a life, or just before a reïncarnatie.
export const ERF_KOST = 0.5, ERF_MAX = 1;
/** The rarity a kept upgrade has in this run from being kept (-1: none, it has faded or isn't kept). */
export const erfTier = (s: Save, id: string, run = runOf(s)) => Math.max(-1, ...s.erfstukken.filter(([u]) => u === id).map(([, r]) => (run >= r ? LEGEND - (run - r) : -1)));
/** Kept upgrades still above gewoon in run `run`. */
export const erfActief = (s: Save, run = runOf(s)) => s.erfstukken.filter(([u]) => erfTier(s, u, run) > 0);
export const INRUIL_PCT = 0.1;
/** Which run this is: 0 at the start of a season, one more with every dieet and reïncarnatie. */
export const runOf = (s: Save) => s.detoxes + s.reincs;
const TIER_UPS = new Map(BUILDINGS.flatMap((b, bi) => TIER_AT.map((n, ti): [string, number] => [`${b.id}:${n}`, bi * TIER_AT.length + ti])));
/** The rarity (index into RARITIES) of a building upgrade in this run; null for any other upgrade. */
export function rarity(s: Save, id: string): number | null {
  const k = TIER_UPS.get(id);
  if (k === undefined) return null;
  if (!runOf(s)) return 0; // a season's first run is the same for everyone: every upgrade gewoon
  let r = rnd(s.seed ^ RARITY_SALT, runOf(s) * 1024 + k), i = 0;
  while (i < RARITIES.length - 1 && r >= RARITIES[i][3]) r -= RARITIES[i++][3];
  return s.erfstukken.length ? Math.max(i, erfTier(s, id)) : i;
}
// Synergies (Cookie Clicker's): the higher building makes SYN_PCT more per lower building owned. Unlock at SYN_AT of both.
export const SYNERGIES: [lo: string, hi: string][] = [
  ['oma', 'snackbar'], ['pan', 'muur'], ['snackbar', 'bezorger'], ['wagen', 'fabriek'], ['muur', 'raffinaderij'],
  ['bezorger', 'portaal'], ['fabriek', 'tijdmachine'], ['raffinaderij', 'reactor'], ['portaal', 'kloon'],
  ['tijdmachine', 'satelliet'], ['reactor', 'maan'], ['kloon', 'vulkaan'], ['satelliet', 'planeet'], ['maan', 'zon'],
  ['vulkaan', 'wormgat'], ['planeet', 'mayoweg'], ['zon', 'zwartgat'], ['wormgat', 'quantum'], ['mayoweg', 'oerknal'],
  ['zwartgat', 'multiversum'], ['quantum', 'simulatie'], ['oerknal', 'hemel'], ['multiversum', 'oneindig'], ['simulatie', 'reuzenelson'],
];
export const SYN_PCT = 0.005;
export const SYN_AT = 15;
// Teamwerk: every building you own, of any type, adds TEAM_PCT to production before the boosts. It grows with your
// production, so a cheap oma or hand keeps paying for itself all game long.
export const TEAM_PCT = 0.0002;
const SYN_COST = 100;
// Eetwedstrijd: from DUEL_AT all-time snacks a challenger shows up every 20-40 min and waits DUEL_WAIT_MS. Accept and
// tap `need` times within DUEL_MS: his pace rises with your wins up to DUEL_PACE_MAX taps a second, well under
// TAP_FULL, so any steady tapper can win. Winning pays DUEL_PRIZE seconds of production; losing costs nothing.
export const DUEL_AT = 1e5, DUEL_FIRST_MS = 10 * 60_000, DUEL_WAIT_MS = 3 * 60_000, DUEL_MS = 60_000, DUEL_PRIZE = 120;
const DUEL_PACE = 2, DUEL_STEP = 0.2, DUEL_PACE_MAX = 3.5, DUEL_SALT = 0xd0e1;
// Feestweek: golden snacks everyone caught this week, from Friday's deadline (counted by the server); each goal reached
// adds FEEST_BONUS production for everyone until the next Friday deadline.
export const FEEST_GOALS = [100, 300, 1000], FEEST_BONUS = 0.05;
// Frituurvetbeurs (Cookie Clicker's stock market): from snackbar level 1. One market for everyone: each good's price walks
// around 1 (about 0.5-1.5), a new price every KOERS_MS, from randomness only the worker knows (see marketPrice). Like
// Cookie Clicker's, it trades in seconds of your production: a unit of a good at price 1 is worth one second of what you
// make now, so what you hold grows with your production. You can hold up to BEURS_SEC units per snackbar level in all,
// and pay BEURS_SPREAD both ways. What you hold raises your production: BEURS_RENTE (1%) for every hour of production you
// hold (a full beurs, 12 hours a snackbar level, is +12% a level), whatever the price does. Units are priced in production
// without that bonus (beursSps), so buying and selling straight back gains nothing. A trade is at the price the worker quotes (POST /api/beurs): the action carries it and the
// worker's signature; the quote binds, so asking for one and keeping it back to see where the price goes doesn't work.
export const GOODS = ['vet', 'mayo', 'piepers', 'ragout', 'frikandel', 'kroket', 'bitterbal', 'kaassouffle', 'loempia', 'kipcorn'] as const;
export const BEURS_SEC = 12 * 3600, BEURS_SPREAD = 0.02, KOERS_MS = 10 * 60_000, BEURS_RENTE = 0.01;
export const QUOTE_MS = 60_000;      // a quoted trade goes into the save within this long, or the worker puts it in itself
// Vraag: what everyone buys moves the market. Each trade adds its size as a part of the trader's own beurs limit (so a big
// player and a small one weigh the same) to that good's demand: buying up, selling down. Demand fades with half-life
// DEMAND_HALF_MS and sets the factor the next step's price gets, 1 + DEMAND_X * tanh(demand / DEMAND_SCALE): at most +-10%,
// and never within the step it was traded in, so you can't move a price you're trading at.
// shortcut: weighing by part of limit means many small accounts count like whales; the cap on the factor is the safeguard
export const DEMAND_X = 0.1, DEMAND_SCALE = 5, DEMAND_HALF_MS = 2 * 3600_000;
export const DEMAND_DECAY = 0.5 ** (KOERS_MS / DEMAND_HALF_MS);
export const demandFactor = (demand: number) => 1 + DEMAND_X * Math.tanh(demand / DEMAND_SCALE);
export const MARKET_STEPS = 144;     // the history the client gets: 24 hours of prices
// Beurshype and -crash: in one in HYPE_ODDS of every HYPE_SLOT, one good's price swells to x(1 + HYPE_X) (hype) or shrinks
// to x(1 - CRASH_X) (crash) and back, over HYPE_MS; the worker tells the rumour HYPE_WARN before.
export const HYPE_SLOT = 6 * 3600_000, HYPE_ODDS = 2, HYPE_MS = 3600_000, HYPE_WARN = 30 * 60_000, HYPE_X = 1, CRASH_X = 0.5;
// Failliet: each day (UTC) Nelson gets tired of one good, picked and timed by the worker's secret randomness (a different good
// than the day before). At a step on that day its price falls to x FAIL_X and stays there until midnight; nobody can buy it
// then, you can still sell what you have at that price. A step before it there's a rumour. When the day is over a new snack
// takes its place at a normal price, and what you still held of the old one is worth nothing: the worker puts the flop
// in your save (`flops`), and your next beurs action writes it off.
// shortcut: playing without a worker has the price fall but no ban on buying and no write-off
export const FAIL_X = 0.08;
export const FLOP_FROM_DAY = Math.floor(Date.UTC(2026, 9, 31) / DAY_MS); // the first day with a flop
export interface Flop { good: number; at: number }
/** The flop of `day`, from that day's first HYPE_SLOT of randomness (h) and the day before's (prev); null before FLOP_FROM_DAY. */
export function flopOf(h: ArrayLike<number> | undefined, prev: ArrayLike<number> | undefined, day: number): Flop | null {
  if (!h || h[5] === undefined || day < FLOP_FROM_DAY) return null;
  const pick = (x: ArrayLike<number>) => Math.floor(x[4] * GOODS.length);
  let good = pick(h);
  if (prev && prev[4] !== undefined && day - 1 >= FLOP_FROM_DAY && good === pick(prev)) good = (good + 1) % GOODS.length;
  return { good, at: day * DAY_MS + Math.floor(h[5] * (DAY_MS / KOERS_MS)) * KOERS_MS };
}
// Snackroulette: from GOK_AT all-time snacks. A wheel of 37: 0 is Nelson (he eats the pot), 1-36 alternate frikandel (odd)
// and kroket (even). Bet on frikandel or kroket (x2), a dozen (x3) or one number (x36): the house edge is 1/37.
// A stake is at most GOK_MAX_SEC of production, and GOK_DAY_SEC of production a day (UTC) in total. Winnings count
// toward all-time snacks only above your best net result ever, so losing and winning it back doesn't pump the board.
// The worker draws the number (POST /api/gok), not the seed: a seeded wheel let a modified client know the next number.
// The spin action carries the number and the worker's signature over it, which a checkpoint checks before apply().
// At most GOK_SPINS spins a day, so the draws cost at most 2 * GOK_SPINS requests per player per day.
export const GOK_AT = 1e7, GOK_MAX_SEC = 3600, GOK_DAY_SEC = 4 * 3600, GOK_SLOTS = 37, GOK_SPINS = 40;
export const GOK_BETS = ['frikandel', 'kroket', 'd1', 'd2', 'd3'] as const; // plus 'n1'..'n36': one number
/** What a bet pays per snack staked (stake included) when the wheel stops at n; 0 when it loses. */
export function gokPays(bet: string, n: number) {
  if (n === 0) return 0;
  if (bet === 'frikandel') return n % 2 ? 2 : 0;
  if (bet === 'kroket') return n % 2 ? 0 : 2;
  const d = /^d([123])$/.exec(bet);
  if (d) return Math.ceil(n / 12) === Number(d[1]) ? 3 : 0;
  const one = /^n(\d{1,2})$/.exec(bet);
  return one && Number(one[1]) === n ? 36 : 0;
}
export const gokBet = (bet: unknown): bet is string => typeof bet === 'string'
  && ((GOK_BETS as readonly string[]).includes(bet) || (/^n(\d{1,2})$/.test(bet) && Number(bet.slice(1)) >= 1 && Number(bet.slice(1)) <= 36));
// Golden kroket effects: one in BURNT is burnt (Cookie Clicker's wrath cookies) and can go wrong. Spits: one building you
// own makes 1 + owned/10 times as much; Snackregen: every tap also brings REGEN_SEC of production; Vreetkoorts: x666;
// Maagpijn: half production; Brandje: you lose some snacks.
export const BURNT = 0.15, SPITS_MS = 30_000, REGEN_MS = 7_000, REGEN_SEC = 10, KOORTS_MS = 6_000, KOORTS_X = 666, MAAGPIJN_MS = 66_000;
// Frituurdraak: the sous-chef of the Keuken (keuken.ts: DRAAK_FOOD, AURAS), up to PET_MAX levels.
export const PET_MAX = 5;
// Gelukskoekje: from LUCK_AT a headline you can tap shows up in the news every 8-16 min for LUCK_MS. The first FORTUNE_MAX
// add FORTUNE_BONUS production each, kept forever; after that each gives LUCK_SEC of production.
export const LUCK_AT = 1e5, LUCK_MS = 30_000, FORTUNE_MAX = 10, FORTUNE_BONUS = 0.01, LUCK_SEC = 120;
const LUCK_SALT = 0x10cc;
// Moestuin: from TUIN_AT. Seeds are things you own (`zaden`): buy them (a seed costs `cost` seconds of production), plant one
// in a plot, it ripens after `grow` and pays `pays` seconds of production when harvested, plus what it gives: lab ingredients
// (tarwe brings meel, pieper friet, ...) or, for koolzaad, frituurvet. A harvest returns a seed ZAAD_BACK of the time. A seed
// opens after harvesting SEED_OPEN of the one it `needs`. You start with PLOTS_BASE plots, one more per PLOT_EVERY harvests up
// to PLOTS. Ripe uitjes bring golden kroketten sooner, ripe pepertjes make taps stronger, a goudknol brings a golden kroket.
export const TUIN_AT = 1e8, PLOTS = 9, PLOTS_BASE = 4, PLOT_EVERY = 10, SEED_OPEN = 3, ZAAD_BACK = 0.4, KOOLZAAD_VET = 25;
export interface Seed { id: string; grow: number; cost: number; pays: number; needs?: string; ouders?: [string, string]; gives?: [ingredient: string, n: number] }
export const SEEDS: Seed[] = [
  { id: 'peterselie', grow: 10 * 60_000, cost: 15, pays: 180, gives: ['peterselie', 1] },
  { id: 'pieper', grow: 30 * 60_000, cost: 30, pays: 720, gives: ['pieper', 2] },
  { id: 'ui', grow: 3600_000, cost: 60, pays: 1200, needs: 'pieper', gives: ['ui', 2] },
  { id: 'peper', grow: 2 * 3600_000, cost: 150, pays: 1800, needs: 'ui', gives: ['peper', 2] },
  { id: 'goudknol', grow: 4 * 3600_000, cost: 300, pays: 0, needs: 'peper', gives: ['goudknol', 1] },
  { id: 'tarwe', grow: 30 * 60_000, cost: 20, pays: 300, gives: ['meel', 3] },
  { id: 'tomaat', grow: 3600_000, cost: 50, pays: 600, needs: 'tarwe', gives: ['tomaat', 2] },
  { id: 'koolzaad', grow: 90 * 60_000, cost: 75, pays: 500, needs: 'tarwe' },
  { id: 'broccoli', grow: 2 * 3600_000, cost: 100, pays: 800, needs: 'ui', gives: ['broccoli', 1] },
  { id: 'maanbloem', grow: 6 * 3600_000, cost: 400, pays: 0, needs: 'goudknol', gives: ['ruimtestof', 1] },
  // Kruisingen: never for sale until you grew one (see MUT_ODDS).
  { id: 'zoeteaardappel', grow: 90 * 60_000, cost: 60, pays: 900, ouders: ['pieper', 'tomaat'], gives: ['zoeteaardappel', 2] },
  { id: 'appel', grow: 2 * 3600_000, cost: 80, pays: 900, ouders: ['tarwe', 'tomaat'], gives: ['appel', 2] },
  { id: 'knoflook', grow: 2 * 3600_000, cost: 80, pays: 900, ouders: ['ui', 'peterselie'], gives: ['knoflooksaus', 1] },
];
const ZAAD_SALT = 0x2aad, ZAAD_BUY_MAX = 99;
// Kruisbestuiving (Cookie Clicker's garden mutations): the plots are a 3x3 grid. Harvesting a ripe plant with a ripe plant of
// its other parent beside it (not diagonal) brings, MUT_ODDS of the time, a seed of their kruising: once you have one it's
// for sale too (`mutaties`).
export const MUT_ODDS = 0.3, TUIN_W = 3;
const MUT_SALT = 0x3c7a;
/** The plots beside plot i in the 3x3 garden. */
export const buren = (i: number) => [i - TUIN_W, i + TUIN_W, i % TUIN_W ? i - 1 : -1, i % TUIN_W < TUIN_W - 1 ? i + 1 : -1].filter((j) => j >= 0 && j < PLOTS);
/** The kruising two crops make together, if any. */
export const kruising = (a: string, b: string) => SEEDS.find((x) => x.ouders && ((x.ouders[0] === a && x.ouders[1] === b) || (x.ouders[0] === b && x.ouders[1] === a)));
// Groene vingers: every harvest of a crop makes its seeds ZAAD_KORTING cheaper, down to ZAAD_MIN of the price; harvests
// count all season (a dieet or reïncarnatie keeps them), so a gardener's seeds cost next to nothing.
export const ZAAD_KORTING = 0.1, ZAAD_MIN = 0.2;
/** What one seed costs now, in seconds of production. */
export const zaadPrijs = (s: Save, seed: Seed) => seed.cost * Math.max(ZAAD_MIN, 1 - ZAAD_KORTING * (s.oogst[seed.id] ?? 0));
/** Plots you can use: PLOTS_BASE plus one per PLOT_EVERY harvests, up to PLOTS. */
export const plotsOpen = (s: Save) => Math.min(PLOTS, PLOTS_BASE + Math.floor(Object.values(s.oogst).reduce((a, n) => a + n, 0) / PLOT_EVERY));
export const UI_SOONER = 0.1, PEPER_TAP = 0.2;
// Frituurvet, the fuel of the pan: from KEUKEN_AT it fills up to VET_MAX at one per VET_MS; every dish costs vet.
export const VET_MAX = 100, VET_MS = 20_000;
// Uitdagingen (Cookie Clicker's challenge runs): a detox into a run without earning from taps, or without upgrades.
// Eating UITDAGING_DOEL in that run earns its oorkonde and ends the challenge.
export const CHALLENGES = ['geentik', 'geenup'] as const, UITDAGING_DOEL = 1e9;
// Sausjes: small upgrades, each SMAAK_BONUS production.
export const SMAAKJES = ['joppie', 'knoflook', 'samurai', 'andalouse', 'piccalilly', 'satesaus', 'zuurvlees', 'stoofvlees', 'uitjes', 'kaas', 'bacon', 'speciaal'];
export const SMAAK_BONUS = 0.02;
// Groenteverse: once you own a frituurportaal, Nelson slips into a universe where he loves vegetables every 2-4 h, for
// GROEN_MS. Tap him GROEN_NEED times in that minute to pull him back: snacktrek, production x TREK_X for TREK_MS.
// Not making it costs nothing.
export const GROEN_MS = 60_000, GROEN_NEED = 100, TREK_X = 3, TREK_MS = 3 * 60_000;
const GROEN_SALT = 0x96ee;
// Vrijdagfinale: who ate the most snacks since the last deadline, at the deadline (Friday 19:00 UTC, 20:00 in the Netherlands in winter)
// gets KAMPIOEN_BONUS production until the next one. The server sets `kampioen` in their save.
export const KAMPIOEN_BONUS = 0.1;
// Seizoenen: a season is a month. Season 0 ended Sunday 1 November 2026 at 20:00 in the Netherlands; season n ends on the
// last Sunday of the n-th month after October 2026 (season 1: 29 November), at 20:00 Dutch time in summer and winter alike
// (seasonEnd), so a season lasts four or five weeks. When one ends everyone starts again from nothing, and whoever had at
// least SEIZOEN_MIN all-time snacks keeps SEIZOEN_BASE production for the next season, the same for every place: a better
// place brings a medal, no more production. The worker ranks everyone at the deadline and rolls each save over (see
// nextSeason); the actions before the deadline still count for the old season. The leaderboard is the season; the
// Feestweek and the Vrijdagfinale (KAMPIOEN_BONUS, who ate the most that week) run Friday to Friday.
export const SEIZOEN_END = Date.UTC(2026, 10, 1, 19, 0), SEIZOEN_MIN = 1000;
export const SEIZOEN_BASE = 0.05;
// Medailles: the top MEDAL_TOP of a season get one for good (kept through every new season), next to their name on the ranglijst.
export const MEDAL_TOP = 5;
// Laatste uur: in the last FINALE_MS before a season ends golden kroketten come twice as often, for everyone alike.
export const FINALE_MS = 3600_000;
export const inFinale = (ms: number) => ms >= seasonEnd(seasonOf(ms)) - FINALE_MS;
// Oud & Nieuw (Cookie Clicker's seasons, our own way): from 28 December to 1 January, Dutch time (UTC+1 in winter), golden
// kroketten are oliebollen and come 1/ONW_GOLD as often, and OUDJAAR (five treats) are on sale for ONW_BONUS production
// each, for the rest of the run. Jaarwisseling: the first KNAL_MS of 1 January, golden kroketten come 1/KNAL_GOLD as often.
// Every year alike, for everyone: the server replays it from the actions' times.
export const ONW_GOLD = 0.75, ONW_BONUS = 0.05, KNAL_MS = 30 * 60_000, KNAL_GOLD = 0.25;
export const OUDJAAR = ['oliebol', 'appelflap', 'berlinerbol', 'ananasbeignet', 'kinderchampagne'] as const;
export const OUDJAAR_COST = [1e4, 1e7, 1e10, 1e13, 1e16];
/** Midnight of New Year in the Netherlands (23:00 UTC on 31 December) nearest before or in the event around ms. */
const nieuwjaar = (ms: number) => { const d = new Date(ms), y = d.getUTCFullYear() - (d.getUTCMonth() === 0 ? 1 : 0); return Date.UTC(y, 11, 31, 23); };
/** When this year's Oud & Nieuw starts and ends (28 December 00:00 to 2 January 00:00 Dutch time). */
export const oudNieuwSpan = (ms: number): [number, number] => { const nj = nieuwjaar(ms); return [nj - 4 * DAY_MS, nj + DAY_MS]; };
// From the first season on: before that (the tests and simulations start at 1 January 1970) there is none.
export const inOudNieuw = (ms: number) => { const [a, b] = oudNieuwSpan(ms); return ms >= SEIZOEN_END && ms >= a && ms < b; };
/** True in the first KNAL_MS of the new year (Dutch time). */
export const inKnal = (ms: number) => { const nj = nieuwjaar(ms); return ms >= SEIZOEN_END && ms >= nj && ms < nj + KNAL_MS; };
/** 00:00 UTC of the last Sunday of month m (0-based) in year y. */
const lastSunday = (y: number, m: number) => { const end = Date.UTC(y, m + 1, 0); return end - new Date(end).getUTCDay() * DAY_MS; };
/** When season n ends: Sunday 20:00 in the Netherlands, which is 18:00 UTC in summer time (last Sunday of March to last Sunday of October). */
export const seasonEnd = (n: number) => {
  const day = n ? lastSunday(2026, 9 + n) : SEIZOEN_END - 19 * 3600_000, at = day + 19 * 3600_000, y = new Date(day).getUTCFullYear();
  return day >= lastSunday(y, 2) && day < lastSunday(y, 9) ? at - 3600_000 : at;
};
/** The season time ms is in (0 until the first deadline). */
export function seasonOf(ms: number) {
  let n = ms < SEIZOEN_END ? 0 : 1 + Math.floor((ms - SEIZOEN_END) / (31 * DAY_MS)); // never past it: months are at most 31 days
  while (n > 0 && ms < seasonEnd(n - 1)) n--;
  while (ms >= seasonEnd(n)) n++;
  return n;
}
/** The save of the season after this one: nothing but the bonus, your medals, oorkondes, records and Friday crown, and where you finished. rank null: not ranked (the season's scores weren't kept): the bonus, no medal. */
export function nextSeason(s: Save, end: number, seed: number, rank: number | null): Save {
  const took = s.allTime >= SEIZOEN_MIN, ranked = took && rank !== null;
  return {
    ...newSave(end, seed), ach: s.ach, rec: s.rec, kampioen: s.kampioen, seizoen: s.seizoen + 1, medals: ranked && rank! <= MEDAL_TOP ? [...s.medals, `${s.seizoen}:${rank}`] : s.medals,
    erfenis: took ? SEIZOEN_BASE : 0, erfRang: ranked ? rank! : 0,
  };
}
/** The best medal you hold (1 to MEDAL_TOP), 0 for none. */
export const bestMedal = (s: Save) => s.medals.reduce((m, x) => { const r = Number(x.split(':')[1]); return !m || r < m ? r : m; }, 0);
// Snacktempel (Cookie Clicker's pantheon): from GODEN_AT all-time snacks, three altars that hold a snackgod each at
// GOD_SLOT of its strength. Placing a god costs a wissel: you hold up to GOD_SWAPS, one comes back every GOD_SWAP_MS.
// Taking one off is free. Every god has an upside and a downside (see godF and where it's used).
export const GODEN_AT = 1e12, GOD_SWAPS = 3, GOD_SWAP_MS = 3600_000, GOD_SLOT = [1, 0.5, 0.25];
export const GODS = ['sint', 'mayo', 'duivel', 'oma', 'meeuw', 'chaos', 'slaap'] as const;
// Kroketketting: each link of a chain pays CHAIN_BASE x 10^(link - 1) seconds of production (at most CHAIN_CAP_SEC, and
// from the fourth link half your snacks), the next link appears CHAIN_GAP_MS later and the chain breaks with CHAIN_BREAK +
// 0.1 per link, or when a link pays its cap (the fourth always does).
// Kroketstorm: for STORM_MS it rains kroketten; tap up to STORM_MAX of them for STORM_SEC of production each.
export const CHAIN_BASE = 7, CHAIN_CAP_SEC = 3600, CHAIN_GAP_MS = 2000, CHAIN_BREAK = 0.1, STORM_MS = 7000, STORM_MAX = 30, STORM_SEC = 4;
const CHAIN_SALT = 0xc4a1;
// Beestjes: four visitors on a seeded timer, like the meeuwen. Each one only costs you something while you're there
// (seen within AWAY_MS), so nothing goes wrong overnight.
// Wasbeer (from WAS_AT): sneaks to your bakje in WAS_MS; tap him WAS_HITS times for WAS_SEC of production (and a frietje
// for the lab), else he steals WAS_STEAL of your snacks (at most WAS_STEAL_SEC of production).
export const WAS_AT = 1e5, WAS_MS = 20_000, WAS_HITS = 5, WAS_SEC = 20, WAS_STEAL = 0.03, WAS_STEAL_SEC = 600;
// Kat van de buren (from KAT_AT): lies on Nelson's lap for KAT_MS, production x(1 + KAT_BONUS), until a tap action has more
// than KAT_CALM taps (over 6 a second: he gets a fright and leaves).
export const KAT_AT = 1e4, KAT_MS = 10 * 60_000, KAT_BONUS = 0.1, KAT_CALM = 6;
// Mollen (from TUIN_AT): MOL_N moles pop up in the moestuin for MOL_MS; each one you hit pays MOL_SEC of production,
// each one you miss sets every growing plant back MOL_DELAY.
export const MOL_N = 5, MOL_MS = 15_000, MOL_SEC = 5, MOL_DELAY = 5 * 60_000;
// Ufo (from owning a frituursatelliet): hovers for UFO_MS; shoot it with UFO_HITS taps for UFO_SEC of production and a
// ruimtefrikandel for the lab, else it beams up UFO_TAKE of your cheapest building.
export const UFO_MS = 30_000, UFO_HITS = 30, UFO_SEC = 600, UFO_TAKE = 10;
const WAS_SALT = 0x3a5b, KAT_SALT = 0x4a7, MOL_SALT = 0x301, UFO_SALT = 0x0f0;
// Keuken (keuken.ts): from KEUKEN_AT all-time snacks, things you already do drop ingredients in the Koelkast (seeded, so
// the server replays them): meel every KEUKEN_TAPS taps, paneermeel and/or ragout from a golden kroket, friet or vis from a
// meeuw you chase off, kaas from the wasbeer, a saus from a won Eetwedstrijd, a pieper from one in three moles you hit,
// ruimtestof from the ufo, a chocoreep from one in two gelukskoekjes, broccoli from the Groenteverse, and every harvest.
// A dropped ingredient goes in the Koelkast; with a full Koelkast it's lost.
export const KEUKEN_AT = 1e6, KEUKEN_TAPS = 500;
const KEUKEN_SALT = 0x1ab5, WINKEL_SALT = 0x3e6c;

// Snackvontuur: a tree of missions, new every run (a season's start, each dieet and reïncarnatie). A mission opens when
// all of `na` are done; its goal counts from when it opened (missies[id]: [the counter then, how far it must go, times
// claimed]). Claiming one (the 'tocht' action) pays `sec` seconds of production and a souvenir: TOCHT_BONUS production
// for the rest of this run. A klus (`klus` set) can be claimed again and again: it puts its ingredients in the Koelkast
// (no souvenir, only once the Keuken is open) and opens again from that moment. 'eet' goals are `n` seconds of the
// production you had when it opened (at least TOCHT_MIN snacks); 'oorkonde' asks at most the oorkondes still to earn.
export type TochtGoal = 'tik' | 'eet' | 'goud' | 'wasbeer' | 'duel' | 'meeuw' | 'oogst' | 'kook' | 'groen' | 'oorkonde' | 'mol';
export interface Missie { id: string; goal: TochtGoal; n: number; sec: number; na: string[]; klus?: string[] }
export const TOCHT: Missie[] = [
  { id: 'bank', goal: 'tik', n: 100, sec: 60, na: [] },
  { id: 'hoek', goal: 'eet', n: 300, sec: 300, na: ['bank'] },
  { id: 'kermis', goal: 'goud', n: 3, sec: 600, na: ['bank'] },
  { id: 'park', goal: 'wasbeer', n: 2, sec: 600, na: ['hoek'] },
  { id: 'plein', goal: 'duel', n: 3, sec: 900, na: ['hoek'] },
  { id: 'boulevard', goal: 'meeuw', n: 15, sec: 1200, na: ['kermis'] },
  { id: 'volkstuin', goal: 'oogst', n: 6, sec: 1200, na: ['park'] },
  { id: 'sterrenkok', goal: 'kook', n: 5, sec: 1800, na: ['plein'] },
  { id: 'portaal', goal: 'groen', n: 2, sec: 3600, na: ['boulevard'] },
  { id: 'museum', goal: 'oorkonde', n: 10, sec: 3600, na: ['volkstuin'] },
  { id: 'frietkot', goal: 'eet', n: 7200, sec: 1800, na: ['sterrenkok'] },
  { id: 'frikandel', goal: 'goud', n: 50, sec: 14400, na: ['museum', 'frietkot', 'portaal'] },
  // Klussen: again and again, for ingredients that otherwise only come from the Winkel's rotating offers.
  { id: 'markt', goal: 'tik', n: 500, sec: 0, na: ['hoek'], klus: ['tomaat', 'ui', 'appel'] },
  { id: 'visboer', goal: 'meeuw', n: 5, sec: 0, na: ['boulevard'], klus: ['vis', 'garnalen', 'garnalen'] },
  { id: 'shoarmazaak', goal: 'duel', n: 1, sec: 0, na: ['plein'], klus: ['shoarma', 'shoarma', 'knoflooksaus'] },
  { id: 'boer', goal: 'mol', n: 1, sec: 0, na: ['volkstuin'], klus: ['zoeteaardappel', 'broccoli', 'stoofvlees'] },
];
export const TOCHT_BONUS = 0.02, TOCHT_MIN = 500;
// Schakelaars (Cookie Clicker's Golden switch): from SAUS_AT all-time snacks; turning one on costs SWITCH_SEC of production,
// off is free, one at a time, kept through dieet and reïncarnatie. Goud: production x(1 + SWITCH_GOUD), but no golden
// kroketten by themselves (a goudknol or zegening still brings one). Gok: golden kroketten twice as often, production x SWITCH_GOK.
export const SWITCHES = ['goud', 'gok'] as const, SWITCH_SEC = 3600, SWITCH_GOUD = 0.5, SWITCH_GOK = 0.75;
export const switchOn = (s: Save, id: string) => s.schakel.includes(id);
/** The counter a goal kind reads; it only goes up within a season. */
export function tochtTeller(s: Save, goal: TochtGoal): number {
  switch (goal) {
    case 'tik': return s.taps;
    case 'eet': return s.allTime;
    case 'goud': return s.caught;
    case 'wasbeer': return s.rec.wasbeer ?? 0;
    case 'duel': return s.duelWins;
    case 'meeuw': return s.popped;
    case 'oogst': return Object.values(s.oogst).reduce((a, n) => a + n, 0);
    case 'kook': return s.rec.gerecht ?? 0;
    case 'groen': return s.rec.groen ?? 0;
    case 'oorkonde': return s.ach.length;
    case 'mol': return s.rec.mol ?? 0;
  }
}
/** Times a mission was claimed this run. */
export const missieN = (s: Save, m: Missie) => s.missies[m.id]?.[2] ?? 0;
/** True when a story mission is done this run (a klus never is: it opens again). */
export const missieDone = (s: Save, m: Missie) => !m.klus && missieN(s, m) > 0;
/** An open mission's progress as [done, needed]; null when it isn't open or is done. */
export function missieStand(s: Save, m: Missie): [number, number] | null {
  const x = s.missies[m.id];
  return x && !missieDone(s, m) ? [Math.max(0, tochtTeller(s, m.goal) - x[0]), x[1]] : null;
}
/** True when a mission can be claimed now (a klus only once the Keuken is open, for its ingredients). */
export const missieKlaar = (s: Save, m: Missie) => {
  const st = missieStand(s, m);
  return !!st && st[0] >= st[1] && (!m.klus || s.allTime >= KEUKEN_AT);
};
/** What a mission pays in snacks when claimed (a klus pays ingredients instead). */
export const missieLoon = (s: Save, m: Missie) => (m.sec ? Math.max(TOCHT_MIN, sps(s) * m.sec) : 0);
/** Souvenirs this run: story missions done. */
export const souvenirs = (s: Save) => TOCHT.filter((m) => missieDone(s, m)).length;
/** Opens a mission from now: its counter now and its goal. */
function missieAan(s: Save, m: Missie) {
  const doel = m.goal === 'eet' ? Math.max(TOCHT_MIN, Math.round(sps(s) * m.n)) : m.goal === 'oorkonde' ? Math.min(m.n, ACHIEVEMENTS.length - s.ach.length) : m.n;
  s.missies = { ...s.missies, [m.id]: [tochtTeller(s, m.goal), doel, missieN(s, m)] };
}
/** Opens every mission whose `na` are all done and that isn't open yet. */
function missiesOpen(s: Save) {
  for (const m of TOCHT) if (!s.missies[m.id] && m.na.every((id) => missieDone(s, TOCHT.find((x) => x.id === id)!))) missieAan(s, m);
}
/** The tree at the start of a run: only the roots open. */
const tochtStart = (s: Save) => { s.missies = {}; missiesOpen(s); };

export type Golden = 'vreet' | 'meevaller' | 'klik' | 'spits' | 'regen' | 'koorts' | 'maagpijn' | 'brand' | 'ketting' | 'storm';
export type BuffKind = 'vreet' | 'klik' | 'spits' | 'regen' | 'koorts' | 'maagpijn' | 'trek' | 'storm' | 'zegen' | 'wakker' | 'gang' | 'k_prod' | 'k_tik' | 'k_goud' | 'k_meeuw' | 'k_beest';
// x: production factor (spits), b: its building, r: times stretched (Lekker lang). A dish (k_<kind>, one per kind of dish:
// its first timed effect): d its recipe, t its tier, e what it does (saves from before hold only x, for its own kind).
export interface Buff { k: BuffKind; until: number; x?: number; b?: string; r?: number; d?: string; t?: number; e?: [Kind, number][] }
export interface Duel { until: number; need: number; got: number }
export interface Save {
  v: 1;
  seed: number;
  t: number;         // ms timestamp the save is advanced to
  seen: number;      // last action or heartbeat: production drops to OFFLINE_RATE after AWAY_MS
  honger: number;    // chagrijnig: taps still needed after being away (0: he's fine)
  snacks: number;
  allTime: number;
  taps: number;
  owned: Record<string, number>;
  ups: string[];
  golden: number;    // index of the next golden snack in the seeded sequence
  goldenAt: number;  // when it appears; it stays GOLD_MS
  buffs: Buff[];     // running golden effects, one of each kind: a Klikgekte during a Vreetbui is a combo
  tapTok: number; tapAt: number;
  fullTok: number;   // full-value taps left; refills TAP_FULL a second from tapAt
  caught: number;    // golden snacks tapped (golden meeuwen included)
  ach: string[];     // achievements, kept through a detox
  stomachs: number;  // from detoxes: +STOMACH_BONUS production each
  perks: string[];   // bought with stomachs, kept forever
  detoxes: number;
  gulls: number[];   // snacks each sitting meeuw has eaten so far
  gullT: number[];   // when each landed (same order as gulls)
  gullG: number[];   // 1: that one is golden (same order as gulls)
  gullAt: number;    // next landing (0: not started)
  gullN: number;     // index of that landing in the seeded sequence
  popped: number;
  saus: number;      // gouden saus in stock
  sausAt: number;    // when the next one ripens (0: not started)
  levels: Record<string, number>;
  duelAt: number;    // when the next challenger shows up (0: not started); he waits DUEL_WAIT_MS
  duelN: number;     // index of that challenger in the seeded sequence
  duel: Duel | null; // a running Eetwedstrijd: taps `got` of `need` before `until`
  duelWins: number;
  feest: number;     // Feestweek goals reached, set by the server at a checkpoint
  beurs: Record<string, [units: number, paid: number, pu: number]>; // units: seconds of production at price 1; paid: snacks; pu: units x price paid
  beursSec?: boolean; // the beurs counts in seconds of production (saves from before hold snacks: migrate converts them)
  draak: number;     // Frituurdraak level (0: no dragon yet)
  aura: string;      // its aura ('' for none)
  luckAt: number; luckN: number; // next gelukskoekje in the news (0: not started)
  fortunes: number;  // gelukskoekjes that added production
  tuin: ([seed: string, at: number] | null)[];
  zaden: Record<string, number>; // seeds in stock
  oogst: Record<string, number>; // harvests per seed
  vet: number; vetAt: number;    // frituurvet for recipes, as of vetAt
  uitdaging: string; runAt: number; // running challenge ('' for none) and all-time snacks when it started
  rec: Record<string, number>;   // records: tap, combo, burnt, duel (fastest win, ms), gull (longest sit, ms), sps, koorts
  flops: string[];   // 'good:day' of failed goods the worker put in, until your next beurs action writes them off
  flopDay: number;   // the last day whose flop is in `flops` (or has been written off)
  medals: string[];  // season medals, 'season:rank' (season 0 is the first), kept forever
  seizoen: number;   // the season this save is in (seasonOf its start)
  erfenis: number;   // production bonus for having taken part last season, set when the worker rolls the save over
  erfRang: number;   // where you finished last season (0: not ranked)
  kampioen: number;  // 1: topped the board at the last Friday deadline, set by the server
  groenAt: number; groenN: number; // next Groenteverse visit (0: not started) and its index in the seeded sequence
  groenGot: number;  // taps toward pulling him back during this visit
  levens: number;    // Levens from reïncarnaties (spent on LIFE_PERKS or not)
  heilig: number; tree: string[]; // Heilig vet earned in all, and the VET_TREE nodes bought with it
  geloof: number; geloofAt: number; zegenN: number; // geloof at geloofAt (it fills from there), zegeningen spoken
  relics: string[]; altaar: string[]; // relikwieën found, and the one on each altar ('' for none)
  lperks: string[];  // LIFE_PERKS bought, kept forever
  reincs: number;    // reïncarnaties so far
  reincAt: number;   // all-time snacks at the last reïncarnatie: stomachs and the next Leven count from here
  goden: string[];   // the god on each altar of the Snacktempel ('' for none)
  swaps: number; swapAt: number; // wissels in stock as of swapAt (0: temple not open yet)
  chain: number;     // links of a running Kroketketting (0: none)
  stormGot: number;  // kroketten tapped in the current Kroketstorm
  wasAt: number; wasN: number; wasHits: number; // next wasbeer (0: not started), its index, taps on him so far
  katAt: number; katN: number; katOff: number;  // next kat, its index, when he ran off (0: he didn't)
  molAt: number; molN: number; molGot: number;  // next moles, their index, moles hit so far
  ufoAt: number; ufoN: number; ufoHits: number; // next ufo, its index, taps on it so far
  kast: Cell[];      // the Koelkast: [ingredient, versheid], in the order they came in; any number of kinds, at most kastMax of each
  kook: number;      // kookpunten this life (Koksniveau: kookLevel)
  known: string[];   // recipes cooked at least once, kept forever
  bord: Plate[];     // cooked dishes waiting on Nelson's plate (eet), at most BORD_MAX; each spoils BORD_MS after cooking
  zinStreak: number; zinSlot: number; // zin in: ZIN_MS slots in a row fed what he wanted, and the last of them (-1: none)
  gangen: [kind: string, at: number][]; // kinds of dish eaten in the last GANG_MS, for the gangenmenu
  plek: string;      // where Nelson is (PLEKKEN; '' at home)
  koopSlot: number; gekocht: Record<string, number>; // the Winkel slot of the last purchase, and what was bought of each limited offer in it
  lijf: string;      // what Nelson was reborn as this life (LIJVEN; '' for plain Nelson)
  brei: number[];    // breiende oma's: when each one sat down next to Nelson (Oma-onrust)
  breiAt: number; breiN: number; // the next one to come (0: not started) and her index in the seeded sequence
  kalmTot: number;   // the oma's are calm until then (a bloemetje or oma's own cooking)
  vol: [kind: 'p' | 'v', at: number][]; // Volle maag: dishes eaten in the last VOL_MS that brought production ('p') or frituurvet ('v') at once
  draakEten: number; // rotten ingredients the draak ate this life
  gokN: number;      // spins of the Snackroulette so far (index into the seeded wheel)
  gokLast: number;   // where the wheel last stopped (-1: never spun)
  gokNet: number; gokTop: number; // net result of all spins, and the best it has been (winnings above it count as eaten)
  quoteAt: number;  // when the last beurs quote in the save was given: each one goes in once, in order
  gokDay: number; gokUsed: number; gokSpins: number; // the UTC day of the last spin, seconds of production staked and spins that day
  missies: Record<string, [van: number, doel: number, n: number]>; // Snackvontuur this run: each open mission's counter when it opened, goal, times claimed
  schakel: string[];  // SWITCHES that are on
  vast: string[];     // vaste plekken: the upgrade kept in each (by slot, '' for none)
  erf: string;        // the legendarisch upgrade picked to carry into the next run at a dieet ('' trades them all in)
  erfstukken: [upgrade: string, run: number][]; // upgrades kept at a dieet this life and the run each starts: see erfTier
  inruil: number;     // stomachs from trading in legendarische upgrades this life (part of `stomachs`)
  kwijt: number;      // stomachs lost to keeping upgrades this life: a dieet doesn't bring them back
  sausN: number;      // gouden saus ripened so far (picks each one's kind)
  mutaties: string[]; // kruisingen grown, so their seeds are for sale
}
/** A dish on Nelson's plate: what eating it needs to work out its effects (dishOf) when he eats it. JSON, so no Dish.
 * r: recipe, s: sauces, x: extras, f: average versheid, at: when it was cooked, a: the aura then. */
export interface Plate { r: string; s: string[]; x: string[]; f: number; at: number; a: string }
/** Cooked dishes wait on the plate until you eat them, at most BORD_MAX, for BORD_MS. */
export const BORD_MAX = 5, BORD_MS = 48 * 3600_000;
/** The plate at time t: what has spoiled is gone. */
export const bordAt = (s: Save, t = s.t) => (s.bord.some((p) => t >= p.at + BORD_MS) ? s.bord.filter((p) => t < p.at + BORD_MS) : s.bord);
/** The dish a plate holds: its recipe match and effects. */
export function plateDish(p: Plate, sterk = false) {
  const r = RECIPES.find((x) => x.id === p.r)!;
  const m = { r, sauzen: p.s, extras: p.x };
  return { m, d: dishOf(m, p.f, p.a === 'vuur', p.a === 'schrok', sterk) };
}
export type Action =
  | [ms: number, 'tap', n: number, snack?: string] // snack: what the bakje fed him (on the menu), for zinIn
  | [ms: number, 'buy', building: string, n: number]
  | [ms: number, 'up', upgrade: string]
  | [ms: number, 'gold', n: number]
  | [ms: number, 'hb']
  | [ms: number, 'detox', challenge?: string]
  | [ms: number, 'perk', perk: string]
  | [ms: number, 'pop', gull: number]
  | [ms: number, 'brei', oma: number]       // send a breiende oma home early
  | [ms: number, 'bloem']                   // a bloemetje for the restless oma's
  | [ms: number, 'plek', plek: string]      // Nelson goes to a plek ('' home)
  | [ms: number, 'level', building: string]
  | [ms: number, 'duel', n: number]
  | [ms: number, 'beurs', good: string, side: 'koop' | 'verkoop', part: number, price: number, at: number, sig: string] // price, at, sig: quoted by the worker
  | [ms: number, 'gok', bet: string, stake: number, n: number, sig: string] // n and sig: drawn and signed by the worker
  | [ms: number, 'aura', aura: string]
  | [ms: number, 'geluk', n: number]
  | [ms: number, 'zaad', seed: string, n: number] // buy n seeds
  | [ms: number, 'plant', plot: number, seed: string] // plant one from stock
  | [ms: number, 'oogst', plot: number]
  | [ms: number, 'kook', laid: [item: number, place: number][]] // cook (and eat) Koelkast items laid touching on the Aanrecht
  | [ms: number, 'eet', plate: number]        // Nelson eats a dish from his plate
  | [ms: number, 'weg', item: number]          // throw one out
  | [ms: number, 'voer', item: number]         // feed a (nearly) bedorven one to the draak
  | [ms: number, 'koop', ingredient: string]   // buy one in the Winkel
  | [ms: number, 'reinc', lijf?: string]   // lijf: what Nelson is reborn as (LIJVEN), from the LIJF_REINC-th
  | [ms: number, 'lperk', perk: string]
  | [ms: number, 'heilig', node: string]
  | [ms: number, 'terug', kind: 'perk' | 'lperk' | 'heilig', id: string] // take back a perk, life perk or node: what it cost comes back
  | [ms: number, 'zegen', zegen: string]
  | [ms: number, 'relic', slot: number, relic: string]
  | [ms: number, 'god', altar: number, god: string]
  | [ms: number, 'storm']
  | [ms: number, 'wasbeer']
  | [ms: number, 'mol']
  | [ms: number, 'ufo']
  | [ms: number, 'tocht', missie: string] // claim a Snackvontuur mission that's done
  | [ms: number, 'schakel', id: string]   // turn a switch on (costs SWITCH_SEC of production) or off
  | [ms: number, 'vast', slot: number, upgrade: string] // put an upgrade in a vaste plek ('' empties it)
  | [ms: number, 'erf', upgrade: string]; // pick the legendarische upgrade to carry at the next dieet ('' for none)

export interface Upgrade { id: string; cost: number; unlock: (s: Save) => boolean }
/** What an upgrade costs you now: a building upgrade costs more the rarer it was drawn this run. */
export const upCost = (s: Save, u: Upgrade) => u.cost * RARITIES[rarity(s, u.id) ?? 0][2];
export const SAUCES: [id: string, k: number, cost: number, achievements: number][] = [
  ['mayo', 0.1, 1e6, 8], ['curry', 0.125, 1e9, 16], ['pindasaus', 0.15, 1e12, 28], ['oorlog', 0.175, 1e15, 40],
  ['truffel', 0.2, 1e19, 70], ['nelsonsaus', 0.225, 1e23, 100],
];
const byAllTime = (cost: number) => (s: Save) => s.allTime >= cost / 2;
const baseOf = (id: string) => BUILDINGS.find((b) => b.id === id)!.base;
export const UPGRADES: Upgrade[] = [
  ...BUILDINGS.flatMap((b) => TIER_AT.map((n, i) => ({ id: `${b.id}:${n}`, cost: b.base * TIER_COST[i], unlock: (s: Save) => (s.owned[b.id] ?? 0) >= n }))),
  ...SNACK_IDS.slice(1).map((id, i) => ({ id: `menu:${id}`, cost: 500 * 8 ** i, unlock: byAllTime(500 * 8 ** i) })),
  // tap:1-2 double the tap, tap:3-11 add TAP_PCT of your production to every tap
  ...[100, 500, 5e4, 5e6, 5e8, 5e10, 5e12, 5e15, 5e18, 5e21, 5e24].map((cost, i) => ({ id: `tap:${i + 1}`, cost, unlock: byAllTime(cost) })),
  // Sauces (Cookie Clicker's kittens): production x (1 + belly x k), unlocked by achievement count
  ...SAUCES.map(([id, , cost, need]) => ({ id: `saus:${id}`, cost, unlock: (s: Save) => s.ach.length >= need })),
  ...SYNERGIES.map(([lo, hi]) => ({
    id: `syn:${lo}:${hi}`, cost: baseOf(hi) * SYN_COST, unlock: (s: Save) => (s.owned[lo] ?? 0) >= SYN_AT && (s.owned[hi] ?? 0) >= SYN_AT,
  })),
  // goud:1 golden kroketten sooner and twice as long on screen, goud:2 sooner again, goud:3 their effects last twice as long
  ...([[7.7e6, 7], [7.7e9, 27], [7.7e11, 50]] as const).map(([cost, n], i) => ({ id: `goud:${i + 1}`, cost, unlock: (s: Save) => s.caught >= n })),
  ...SMAAKJES.map((id, i) => ({ id: `smaak:${id}`, cost: 2e5 * 6 ** i, unlock: byAllTime(2e5 * 6 ** i) })),
  // Oud & Nieuw: only on sale during the event; once bought they stay for the run
  ...OUDJAAR.map((id, i) => ({ id: `oud:${id}`, cost: OUDJAAR_COST[i], unlock: (s: Save) => inOudNieuw(s.t) && s.allTime >= OUDJAAR_COST[i] / 2 })),
  // The Drakenei hatches once: the dragon stays through detox and reïncarnatie, so the egg never comes back
  { id: 'draak', cost: 1e9, unlock: (s: Save) => kookLevel(s.kook) >= 3 && !hatched(s) },
  // Oma-onrust: each one doubles the oma's and makes them more restless; one at a time, in order
  ...ONRUST_UPS.map((id, i) => ({ id, cost: ONRUST_COST[i], unlock: (s: Save) => (s.owned.oma ?? 0) >= ONRUST_OMA[i] && (i === 0 || up(s, ONRUST_UPS[i - 1])) })),
];

/** Permanent, bought with stomachs: [id, stomachs, the perk you need first]. Spent stomachs keep their production bonus. */
export const PERKS: [id: string, cost: number, need?: string][] = [
  ['offline', 5], ['start', 5], ['goud', 10], ['tik', 10], ['kroket', 10, 'goud'], ['menu', 15], ['meeuw', 15, 'offline'],
  ['duel', 15, 'tik'], ['lang', 20, 'offline'], ['saus', 20, 'start'], ['recept', 20, 'kroket'], ['draak', 25, 'goud'],
  ['beurs', 25, 'saus'], ['tier', 30, 'menu'], ['magen', 50, 'tier'],
  ['vast1', 20], ['vast2', 40, 'vast1'], ['vast3', 80, 'vast2'], // vaste plekken: an upgrade of your choice outlives a dieet
];
const perk = (s: Save, id: string) => s.perks.includes(id);
const up = (s: Save, id: string) => s.ups.includes(id);
/** Whether there's a Frituurdraak: the egg is bought, or he has been fed in an earlier run. */
export const hatched = (s: Save) => s.draak > 0 || up(s, 'draak');
const offlineRate = (s: Save) => s.lijf === 'spook' ? 1 : (perk(s, 'offline') ? 0.25 : OFFLINE_RATE) * (1 + godF(s, 'slaap')) * (vetNode(s, 'p2') ? 2 : 1) * (relic(s, 'mand') ? 1.5 : 1) * (zonde(s, 'z3') ? 3 : 1);
/** The average of the away decay (halving every OFFLINE_HALF_MS from awayAt) over [a, b], exactly: one stretch of a night is one cut. */
const awayDecay = (s: Save, a: number, b: number, awayAt: number) => {
  if (s.lijf === 'spook' || b <= a) return 1;
  const d = (t: number) => 0.5 ** ((t - awayAt) / OFFLINE_HALF_MS);
  return (OFFLINE_HALF_MS / Math.LN2) * (d(a) - d(b)) / (b - a);
};
const offlineCap = (s: Save) => (perk(s, 'lang') ? 24 * 3600_000 : OFFLINE_CAP_MS) + (vetNode(s, 'p2') ? 12 * 3600_000 : 0);
/** Stomachs not spent on perks. */
export const freeStomachs = (s: Save) => s.stomachs - PERKS.filter(([id]) => perk(s, id)).reduce((n, [, c]) => n + c, 0);
export const stomachsFor = (allTime: number) => Math.floor(Math.cbrt(allTime / STOMACH_SCALE));
/** Snacks eaten in this life: since the last reïncarnatie. Stomachs and detox count from these. */
export const eaten = (s: Save) => s.allTime - s.reincAt;
/** Levens earned in total at this all-time: one per factor 10 above REINC_AT. */
export const levensFor = (allTime: number) => (allTime >= REINC_AT ? Math.floor(Math.log10(allTime / REINC_AT) + 1e-9) + 1 : 0);
/** Snacks to eat in this life before the next reïncarnatie. */
export const reincNeed = (s: Save) => REINC_AT * REINC_STEP ** Math.min(s.reincs, REINC_WEEK - 1) * (s.reincs >= REINC_WEEK ? REINC_LATE : 1);
/** Levens a reïncarnatie now would bring: needs reincNeed eaten in this life. */
// At least one Leven per reïncarnatie, also when all-time snacks haven't grown a factor 10 since the last one.
export const reincGain = (s: Save) => (eaten(s) >= reincNeed(s) ? Math.min(REINC_MAX, Math.max(1, levensFor(s.allTime) - s.levens)) + (LIJVEN.find((l) => l.id === s.lijf)?.bonus ?? 0) : 0);
export const freeLevens = (s: Save) => s.levens - LIFE_PERKS.filter(([id]) => s.lperks.includes(id)).reduce((n, [, c]) => n + c, 0);
/** All-time snacks at which you'd have n stomachs. */
export const stomachAt = (n: number) => n ** 3 * STOMACH_SCALE;
/** Stomachs a detox would add now (0: not allowed yet). */
export const detoxGain = (s: Save) => (eaten(s) >= DETOX_AT ? Math.max(0, stomachsFor(eaten(s)) - (s.stomachs - s.inruil + s.kwijt)) : 0);
/** Legendarische upgrades bought this run that a dieet can keep or trade in (not the ones kept already). */
export const legends = (s: Save) => s.ups.filter((u) => rarity(s, u) === LEGEND && erfTier(s, u) < LEGEND);
/** The one a dieet now would keep ('' for none): `erf`, while it's still one of `legends`. */
export const erfKeus = (s: Save) => (erfActief(s, runOf(s) + 1).length < ERF_MAX && legends(s).includes(s.erf) ? s.erf : '');
/** Stomachs a dieet now would bring for trading in one legendarische upgrade, with `gain` new stomachs. */
export const inruilEach = (s: Save, gain = detoxGain(s)) => Math.max(1, Math.round(INRUIL_PCT * Math.min(s.stomachs - s.inruil + gain, stomachFull(s) - s.inruil)));
/** Stomachs a dieet now would bring for all the legendarische upgrades it trades in. */
export const inruilGain = (s: Save, gain = detoxGain(s)) => (legends(s).length - (erfKeus(s) ? 1 : 0)) * inruilEach(s, gain);
/** After a dieet now: [stomachs, inruil, kwijt]. Keeping one halves what the stomachs add (see ERF_KOST). */
export function naDieet(s: Save, gain = detoxGain(s)): [stomachs: number, inruil: number, kwijt: number] {
  const ruil = inruilGain(s, gain), n = s.stomachs + gain + ruil, inr = s.inruil + ruil;
  if (!erfKeus(s)) return [n, inr, s.kwijt];
  const full = stomachFull(s) + ruil, n2 = Math.floor(Math.min(n, full) * (1 - ERF_KOST)), inr2 = Math.floor(inr * (1 - ERF_KOST));
  return [n2, inr2, s.kwijt + (n - inr) - (n2 - inr2)];
}

export interface Achievement { id: string; done: (s: Save) => boolean }
const pow = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => from + i);
// Every oorkonde fits in a season: a smart player who plays 4 hours a day has them all after 7 days (see week.ts), so
// the ladders stop where that player gets in a week, and the space buildings (SPACE_GROWTH dearer each) count to 25.
export const ACHIEVEMENTS: Achievement[] = [
  ...pow(2, 30).map((p) => ({ id: `snacks:${p}`, done: (s: Save) => s.allTime >= 10 ** p })),
  ...pow(0, 23).map((p) => ({ id: `sps:${p}`, done: (s: Save) => sps(s) >= 10 ** p })),
  ...BUILDINGS.slice(0, BEYOND_FROM).flatMap((b, i) => (i >= BUILDINGS.findIndex((x) => x.id === 'satelliet') ? [1, 10, 25] : [1, 50, 100]).map((n) => ({ id: `own:${b.id}:${n}`, done: (s: Save) => (s.owned[b.id] ?? 0) >= n }))),
  ...[1, 7, 27, 77].map((n) => ({ id: `gold:${n}`, done: (s: Save) => s.caught >= n })),
  ...[100, 1e3, 1e4, 1e5].map((n) => ({ id: `taps:${n}`, done: (s: Save) => s.taps >= n })),
  ...[1, 5, 25].map((n) => ({ id: `detox:${n}`, done: (s: Save) => s.detoxes >= n })),
  ...[1, 25, 100].map((n) => ({ id: `gull:${n}`, done: (s: Save) => s.popped >= n })),
  ...[1, 10, 50].map((n) => ({ id: `duel:${n}`, done: (s: Save) => s.duelWins >= n })),
  ...[1, 3, 5].map((n) => ({ id: `draak:${n}`, done: (s: Save) => s.draak >= n })),
  ...CHALLENGES.map((c) => ({ id: `uitdaging:${c}`, done: (s: Save) => s.uitdaging === c && s.allTime - s.runAt >= UITDAGING_DOEL })),
  // Secret: shown as ??? until earned.
  { id: 'geheim:combo', done: (s: Save) => (s.rec.combo ?? 0) >= 1 },
  { id: 'geheim:verbrand', done: (s: Save) => (s.rec.burnt ?? 0) >= 5 },
  { id: 'geheim:geduld', done: (s: Save) => (s.rec.gull ?? 0) >= GULL_RIPE_MS },
  { id: 'geheim:snel', done: (s: Save) => (s.rec.duel ?? Infinity) <= DUEL_MS / 2 },
  { id: 'geheim:koorts', done: (s: Save) => (s.rec.koorts ?? 0) >= 1 },
  { id: 'geheim:geluk', done: (s: Save) => s.fortunes >= FORTUNE_MAX },
  { id: 'geheim:tuin', done: (s: Save) => (s.oogst.goudknol ?? 0) >= 1 },
  { id: 'geheim:groen', done: (s: Save) => (s.rec.groen ?? 0) >= 1 },
  { id: 'lab:1', done: (s: Save) => s.known.length >= 1 },
  { id: 'lab:alles', done: (s: Save) => s.known.length >= KNOWN_ALL }, // the ids stay (oorkondes outlive a season): now 25 recipes
  { id: 'geheim:mislukt', done: (s: Save) => (s.rec.mislukt ?? 0) >= 5 },
  { id: 'geheim:nul', done: (s: Save) => (s.rec.nul ?? 0) >= 1 },
  { id: 'geheim:raak', done: (s: Save) => (s.rec.raak ?? 0) >= 1 },
  { id: 'geheim:ketting', done: (s: Save) => (s.rec.ketting ?? 0) >= 4 }, // link 4 pays more than CHAIN_CAP_SEC: the longest a chain gets
  ...[1, 10, 50].map((n) => ({ id: `wasbeer:${n}`, done: (s: Save) => (s.rec.wasbeer ?? 0) >= n })),
  ...[1, 10].map((n) => ({ id: `kat:${n}`, done: (s: Save) => (s.rec.kat ?? 0) >= n })),
  ...[1, 10].map((n) => ({ id: `mol:${n}`, done: (s: Save) => (s.rec.mol ?? 0) >= n })),
  ...[1, 5].map((n) => ({ id: `ufo:${n}`, done: (s: Save) => (s.rec.ufo ?? 0) >= n })),
  { id: 'geheim:katweg', done: (s: Save) => (s.rec.katweg ?? 0) >= 10 },
  ...[1, 25, 100].map((n) => ({ id: `zegen:${n}`, done: (s: Save) => (s.rec.zegen ?? 0) >= n })),
  ...[1, RELICS.length].map((n) => ({ id: `relic:${n}`, done: (s: Save) => s.relics.length >= n })),
  ...[1, 15].map((n) => ({ id: `tree:${n}`, done: (s: Save) => s.tree.length >= n })), // 15: the ids stay, oorkondes outlive a season
  { id: 'geheim:zegenmis', done: (s: Save) => (s.rec.zegenmis ?? 0) >= 10 },
  { id: 'geheim:storm', done: (s: Save) => (s.rec.storm ?? 0) >= STORM_MAX },
  ...REINC_OORKONDES.map((n) => ({ id: `reinc:${n}`, done: (s: Save) => s.reincs >= n })),
];

/** The calendar week (Monday 00:00 UTC to Monday), for the Vrijdagfinale: 1970-01-05 was a Monday. */
export const weekOf = (ms: number) => Math.floor((ms / DAY_MS - 4) / 7);
/** Feestweek goals reached with this many golden snacks caught by everyone this week. */
export const feestFor = (caught: number) => FEEST_GOALS.filter((g) => caught >= g).length;

/** Deterministic random in [0,1) per (seed, n): golden snacks can't be rerolled. */
export function rnd(seed: number, n: number) {
  let h = Math.imul(seed ^ Math.imul(n + 1, 0x9e3779b1), 0x85ebca6b);
  h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); h ^= h >>> 16;
  return (h >>> 0) / 2 ** 32;
}
/** Ripe plants of this seed in the garden at time t. */
export const ripe = (s: Save, seed: string, t = s.t) => s.tuin.filter((p) => p && p[0] === seed && t - p[1] >= SEEDS.find((x) => x.id === seed)!.grow).length;
/** A god's strength: GOD_SLOT of the altar it's on, 0 when it's on none. */
export const godF = (s: Save, god: string) => { const i = s.goden.indexOf(god); return i < 0 ? 0 : GOD_SLOT[i]; };
/** Wissels for the Snacktempel at time t. */
export const swapsAt = (s: Save, t = s.t) => s.swapAt ? Math.min(GOD_SWAPS, s.swaps + (t - s.swapAt) / GOD_SWAP_MS) : 0;
const goldenDelay = (s: Save, n: number, at: number) => (inFinale(at) ? 0.5 : 1) * (inKnal(at) ? KNAL_GOLD : inOudNieuw(at) ? ONW_GOLD : 1) * (switchOn(s, 'goud') ? 1e6 : switchOn(s, 'gok') ? 0.5 : 1) * (5 + 10 * rnd(s.seed, 3 * n)) * 60_000 * (perk(s, 'goud') ? 0.75 : 1) * (1 - 0.2 * godF(s, 'mayo'))
  * (up(s, 'goud:1') ? 0.85 : 1) * (up(s, 'goud:2') ? 0.85 : 1) * (1 - dishX(s, 'goud', at)) * (1 - UI_SOONER * ripe(s, 'ui'))
  * (vetNode(s, 'g1') ? 0.75 : 1) * (relic(s, 'zout') ? 0.9 : 1) * (s.plek === 'mayoweg' ? MAYOWEG_GOLD : 1);
/** How long a golden kroket stays on screen. */
export const goldMs = (s: Save) => GOLD_MS * (up(s, 'goud:1') ? 2 : 1) * (perk(s, 'kroket') ? 2 : 1) * (1 - 0.3 * godF(s, 'chaos'));
/** True when the n-th golden kroket is burnt: it may go wrong. `odds`: burntOdds of the save, BURNT without Oma-onrust. */
export const burnt = (seed: number, n: number, odds = BURNT) => rnd(seed, 3 * n + 2) < odds;
/** Oma-onrust fase: how many ONRUST_UPS are bought this run (0-3). */
export const onrust = (s: Save) => (s.lijf === 'oma' ? ONRUST_UPS.length : ONRUST_UPS.filter((u) => s.ups.includes(u)).length);
/** True while the oma's are calm (a bloemetje or oma's own cooking). */
export const kalm = (s: Save, t = s.t) => t < s.kalmTot;
/** How likely a golden kroket is to be burnt now: more with Oma-onrust and each breiende oma, unless they're calm. */
export const burntOdds = (s: Save, t = s.t) => Math.min(BURNT_MAX, (kalm(s, t) ? BURNT : BURNT + ONRUST_BURNT[onrust(s)] + BREI_BURNT * s.brei.length) + (s.plek === 'kermis' ? PLEK_BURNT : 0));
const breiDelay = (s: Save, n: number) => (5 + 7 * rnd(s.seed ^ BREI_SALT, n)) * 60_000;
const groenDelay = (s: Save, n: number) => (2 + 2 * rnd(s.seed ^ GROEN_SALT, n)) * 3600_000;
/** True while Nelson is in the Groenteverse at time t. */
export const inGroen = (s: Save, t = s.t) => !!s.groenAt && t >= s.groenAt && t < s.groenAt + GROEN_MS;
// Zin in: from two snacks on the menu Nelson wants one of them, a new one every ZIN_MS (seeded, never the same twice in a
// row). A tap that feeds him that snack from the bakje is worth ZIN_X, so it pays to keep an eye on him. Not on top of a
// Klikgekte: taps x777 x ZIN_X snowballed (the second run took a quarter of the time in the pacing test).
export const ZIN_MS = 45_000, ZIN_X = 1.5;
// A streak: each slot in a row that he got what he wanted adds ZIN_STEP, up to ZIN_TOP slots. Skipping a slot starts over.
export const ZIN_STEP = 0.1, ZIN_TOP = 4;
/** What a tap with the snack Nelson wants is worth, after `n` slots in a row. */
export const zinX = (n: number) => ZIN_X + ZIN_STEP * (Math.min(Math.max(n, 1), ZIN_TOP) - 1);
/** The streak a tap with what he wants at t would make (the same slot keeps it, the next adds one, a gap starts over). */
export function zinStreakAt(s: Save, t = s.t) {
  const k = Math.floor(t / ZIN_MS);
  return s.zinSlot === k ? s.zinStreak : s.zinSlot === k - 1 ? s.zinStreak + 1 : 1;
}
// Nelson verveelt zich: VERVEEL_MS without a tap while you're there (not away: an action or heartbeat within AWAY_MS). The
// next tap wakes him: taps x WAKKER_X for WAKKER_MS. Coming back from away doesn't count: that has its own welcome.
export const VERVEEL_MS = 3 * 60_000, WAKKER_MS = 30_000, WAKKER_X = 2;
/** Whether Nelson is bored at t (only after the first tap: a new player isn't). */
export const verveelt = (s: Save, t = s.t) => s.taps > 0 && t - s.tapAt >= VERVEEL_MS && t - s.seen < AWAY_MS;
// Gangenmenu: dishes of GANG_MIN or more kinds (colours) eaten within GANG_MS: production x (1 + GANG_STEP x (kinds - 1))
// for GANG_LEN. Three kinds x1.5, four x1.75, all five x2.
export const GANG_MS = 5 * 60_000, GANG_MIN = 3, GANG_STEP = 0.25, GANG_LEN = 3 * 60_000;
/** The kinds of dish eaten in the last GANG_MS at t, each once. */
/** Volle maag: what a dish bringing production ('p') or frituurvet ('v') at once is worth at time t (1, ½, ¼, ...). */
export const volX = (s: Save, k: 'p' | 'v', t = s.t) => 0.5 ** s.vol.filter(([y, at]) => y === k && t - at < VOL_MS).length;
const vol = (s: Save, k: 'p' | 'v', t: number) => { s.vol = [...s.vol.filter(([, at]) => t - at < VOL_MS), [k, t]]; };
export const gangAt = (s: Save, t = s.t) => [...new Set(s.gangen.filter(([, at]) => t - at < GANG_MS).map(([k]) => k))];
const ZIN_SALT = 0x21e5;
/** The snacks on the menu now: the frikandel and every menu upgrade, in bakje order. */
export const menuOf = (s: Save) => SNACK_IDS.filter((id, i) => !i || s.ups.includes(`menu:${id}`));
/** The snack Nelson wants at t, or null (fewer than two on the menu, or in the Groenteverse). */
export function zinIn(s: Save, t = s.t): string | null {
  const menu = menuOf(s), k = Math.floor(t / ZIN_MS), n = menu.length;
  if (n < 2 || inGroen(s, t)) return null;
  const at = (j: number) => Math.floor(rnd(s.seed ^ ZIN_SALT, j) * n);
  if (n === 2) return menu[(k + at(0)) % 2];
  if (k % 2 === 0) return menu[at(k)];
  // An odd slot picks from the ones its two (even, free) neighbours didn't, so he never wants the same twice in a row.
  const rest = menu.filter((_, i) => i !== at(k - 1) && i !== at(k + 1));
  return rest[Math.floor(rnd(s.seed ^ ZIN_SALT ^ 1, k) * rest.length)];
}
/** When Nelson wants something else (the next ZIN_MS slot). */
export const zinNext = (t: number) => (Math.floor(t / ZIN_MS) + 1) * ZIN_MS;
const luckDelay = (s: Save, n: number) => (8 + 8 * rnd(s.seed ^ LUCK_SALT, n)) * 60_000;
export const sausMs = (s: Save) => (perk(s, 'saus') ? 0.75 : 1) * SAUS_MS;
/** Frituurvet for the pan at time t. */
export const vetAt = (s: Save, t = s.t) => s.vetAt ? Math.min(VET_MAX, s.vet + ((t - s.vetAt) / VET_MS) * (perk(s, 'recept') ? 2 : 1) * (s.plek === 'mars' ? MARS_VET : 1)) : 0;
/** The Friday deadline at or before ms (Friday 19:00 UTC). */
export const deadlineOf = (ms: number) => { const fri = ((weekOf(ms) * 7 + 4) + 4) * DAY_MS + 19 * 3600_000; return ms >= fri ? fri : fri - 7 * DAY_MS; };
/** Visitors come PLEK_X as often at the plek where they live. */
const plekX = (s: Save, plek: string) => (s.plek === plek ? 1 / PLEK_X : 1);
const gullDelay = (s: Save, n: number) => (3 + 5 * rnd(s.seed ^ 0x5ea911, n)) * 60_000 * (1 - 0.3 * godF(s, 'meeuw')) * plekX(s, 'vijver');
const wasDelay = (s: Save, n: number) => (20 + 20 * rnd(s.seed ^ WAS_SALT, n)) * 60_000 * plekX(s, 'stal');
const katDelay = (s: Save, n: number) => (45 + 45 * rnd(s.seed ^ KAT_SALT, n)) * 60_000;
const molDelay = (s: Save, n: number) => (20 + 20 * rnd(s.seed ^ MOL_SALT, n)) * 60_000 * plekX(s, 'polder');
const ufoDelay = (s: Save, n: number) => (60 + 60 * rnd(s.seed ^ UFO_SALT, n)) * 60_000 * plekX(s, 'maan');
/** True while the wasbeer / moles / ufo are there at time t. */
export const wasHere = (s: Save, t = s.t) => !!s.wasAt && t >= s.wasAt && t < s.wasAt + WAS_MS;
export const molHere = (s: Save, t = s.t) => !!s.molAt && t >= s.molAt && t < s.molAt + MOL_MS;
export const ufoHere = (s: Save, t = s.t) => !!s.ufoAt && t >= s.ufoAt && t < s.ufoAt + UFO_MS;
/** True while the kat lies on Nelson's lap at time t (he came, didn't run off, and his time isn't up). */
export const katHere = (s: Save, t = s.t) => !!s.katAt && t >= s.katAt && t < s.katAt + KAT_MS && !(s.katOff && t >= s.katOff);
const duelDelay = (s: Save, n: number) => (20 + 20 * rnd(s.seed ^ DUEL_SALT, n)) * 60_000;
/** What a golden kroket does, with its odds; a burnt one draws from BURNT_ODDS. */
export const GOLD_ODDS: [Golden, number][] = [['vreet', 0.4], ['meevaller', 0.35], ['spits', 0.13], ['klik', 0.07], ['regen', 0.02], ['ketting', 0.02], ['storm', 0.01]];
export const BURNT_ODDS: [Golden, number][] = [['maagpijn', 0.3], ['brand', 0.25], ['meevaller', 0.25], ['koorts', 0.1], ['spits', 0.1]];
const pick = <T,>(r: number, odds: [T, number][]) => { for (const [x, p] of odds) { if (r < p) return x; r -= p; } return odds[odds.length - 1][0]; };
export function goldenEffect(seed: number, n: number, canBurn = true, odds = BURNT): Golden {
  const r = rnd(seed, 3 * n + 1);
  return pick<Golden>(r, canBurn && burnt(seed, n, odds) ? BURNT_ODDS : GOLD_ODDS);
}
/** What the golden kroket on screen does when tapped: the next link while a Kroketketting runs. */
export const nextGolden = (s: Save): Golden => (s.chain > 0 ? 'ketting' : goldenEffect(s.seed, s.golden, true, burntOdds(s)));
/** What chasing off a golden meeuw gives, when it's the n-th meeuw you chase off (popped before it). */
export const gullEffect = (seed: number, n: number) => goldenEffect(seed ^ GULL_SALT, n, false); // never burnt
/** What a meeuw gives back per snack it ate, now: grows with how long it has been sitting. */
export const gullBack = (s: Save, i: number) =>
  GULL_BACK + (GULL_BACK_MAX - GULL_BACK) * Math.min(1, Math.max(0, s.t - (s.gullT[i] ?? s.t)) / GULL_RIPE_MS)
  + (perk(s, 'meeuw') ? 0.1 : 0) + 0.3 * godF(s, 'meeuw');
/** Taps the next challenger wants to see within DUEL_MS. */
export const duelNeed = (s: Save) => Math.round((DUEL_MS / 1000) * Math.min(DUEL_PACE_MAX, DUEL_PACE + DUEL_STEP * s.duelWins));

/** Randomness for the market: per KOERS_MS step, one number in [-0.5, 0.5) per good; per HYPE_SLOT, four in [0, 1). */
export interface MarketRandom { step: (n: number) => ArrayLike<number>; slot: (n: number) => ArrayLike<number>; demand?: (n: number) => ArrayLike<number> | undefined }
export type BeursEvent = { good: string; kind: 'hype' | 'crash'; start: number; end: number };
/** The beurshype or -crash of HYPE_SLOT n, if it has one. */
export function marketEvent(rand: MarketRandom, n: number): BeursEvent | null {
  const h = rand.slot(n);
  if (h[0] * HYPE_ODDS >= 1) return null;
  const start = n * HYPE_SLOT + HYPE_WARN + (HYPE_SLOT - HYPE_MS - HYPE_WARN) * h[3];
  return { good: GOODS[Math.floor(h[1] * GOODS.length)], kind: h[2] < 0.5 ? 'hype' : 'crash', start, end: start + HYPE_MS };
}
// The price is 1 plus a weighted sum of the last SLOW.length steps' random numbers (a slow drift over 8 hours) and of the
// last FAST.length (the jitter): no state to keep, and no way to see the next step coming without the next random number.
const SLOW = Array.from({ length: 48 }, (_, k) => 1 - k / 48), FAST = [1, 0.6, 0.3];
const norm = (w: number[]) => 1 / Math.sqrt(w.reduce((a, x) => a + x * x, 0) / 12); // unit standard deviation
const SLOW_N = norm(SLOW), FAST_N = norm(FAST);
/**
 * Price of good i in KOERS_MS step n, around 1 (about 0.5-1.5, and x2 or x0.5 in a hype or crash). A trader who buys
 * below 85 and sells above 115 makes per snackbar level about 15 hours of production a day checking every 10 minutes,
 * 9 checking every 2 hours, 6 checking every 6 hours (plus rente).
 */
/** The flop of the day t is in. */
export const flopAt = (rand: MarketRandom, t: number) => { const day = Math.floor(t / DAY_MS); return flopOf(rand.slot(day * 4), rand.slot((day - 1) * 4), day); };
const failed = (rand: MarketRandom, i: number, t: number) => { const f = flopAt(rand, t); return !!f && f.good === i && t >= f.at; };
export function marketPrice(rand: MarketRandom, i: number, n: number) {
  let slow = 0, fast = 0;
  for (let k = 0; k < SLOW.length; k++) slow += SLOW[k] * rand.step(n - k)[i];
  for (let k = 0; k < FAST.length; k++) fast += FAST[k] * rand.step(n - k)[i];
  const t = n * KOERS_MS, ev = marketEvent(rand, Math.floor(t / HYPE_SLOT));
  const bump = ev && ev.good === GOODS[i] && t >= ev.start && t < ev.end ? Math.sin(Math.PI * (t - ev.start) / HYPE_MS) : 0;
  return Math.max(0.2, 1 + 0.16 * SLOW_N * slow + 0.04 * FAST_N * fast) * (rand.demand?.(n)?.[i] ?? 1) * (failed(rand, i, t) ? FAIL_X : 1) * (ev?.kind === 'hype' ? 1 + HYPE_X * bump : 1 - CRASH_X * bump);
}
/** What the client sees of the market: the last MARKET_STEPS + 1 prices of each good (the last is now), and the beurshype or -crash that's on or rumoured. */
export interface Market { step: number; prices: number[][]; event: BeursEvent | null; flop?: { good: string; at: number; end: number } | null } // flop: today's, from a step before it happens
export function marketAt(rand: MarketRandom, t: number): Market {
  const step = Math.floor(t / KOERS_MS);
  const prices = GOODS.map((_, i) => Array.from({ length: MARKET_STEPS + 1 }, (_, k) => Math.round(marketPrice(rand, i, step - MARKET_STEPS + k) * 1e4) / 1e4));
  return { step, prices, event: marketNews(rand, t), flop: marketFlop(rand, t) };
}
/** Today's flop once it's rumoured (a step before it) and until midnight. */
export function marketFlop(rand: MarketRandom, t: number): Market['flop'] {
  const f = flopAt(rand, t);
  return f && t >= f.at - KOERS_MS ? { good: GOODS[f.good], at: f.at, end: (Math.floor(t / DAY_MS) + 1) * DAY_MS } : null;
}
/** The beurshype or -crash that's on at t, or rumoured (from HYPE_WARN before it). */
export function marketNews(rand: MarketRandom, t: number) {
  const ev = marketEvent(rand, Math.floor(t / HYPE_SLOT));
  return ev && t >= ev.start - HYPE_WARN && t < ev.end ? ev : null;
}
/** Randomness for playing without a worker (local development): from a fixed seed, so it's predictable, which is fine there. */
export const localMarket: MarketRandom = {
  step: (n) => GOODS.map((_, i) => rnd(0xbee5, n * 16 + i) - 0.5),
  slot: (n) => [0, 1, 2, 3, 4, 5].map((k) => rnd(0x4e95, n * 6 + k)),
};
/** The production bonus of what you hold (0.12: +12%): BEURS_RENTE per hour of production held, failed goods not counted. */
export const beursBonus = (s: Save) => BEURS_RENTE * (beursUnits(s) - deadUnits(s)) / 3600 * (vetNode(s, 'p4') ? 3 : 1) * (relic(s, 'pot') ? 1.5 : 1);
/** Production a unit of the beurs is priced in: without the beurs bonus, so a trade can't pay for itself. */
export const beursSps = (s: Save) => sps(s) / (1 + beursBonus(s));
/** Units (seconds of production at price 1) of everything you hold. */
export const beursUnits = (s: Save) => Object.values(s.beurs).reduce((a, [u]) => a + u, 0);
/** Goods whose flop day is over at t: what you still hold of them is written off at your next beurs action. */
export const deadGoods = (s: Save, t = s.t) => s.flops.filter((f) => t >= (Number(f.split(':')[1]) + 1) * DAY_MS).map((f) => f.split(':')[0]);
const deadUnits = (s: Save) => deadGoods(s).reduce((a, g) => a + (s.beurs[g]?.[0] ?? 0), 0);
/** What you paid for everything you hold. */
export const beursPaid = (s: Save) => Object.values(s.beurs).reduce((a, [, paid]) => a + paid, 0);
export const beursLevel = (s: Save) => Math.max(s.levels.snackbar ?? 0, perk(s, 'beurs') ? 1 : 0);
/** Seconds of production you can still stake today at time t. */
export const gokLeft = (s: Save, t = s.t) => GOK_DAY_SEC - (s.gokDay === Math.floor(t / DAY_MS) ? s.gokUsed : 0);
/** Spins left today. */
export const gokSpinsLeft = (s: Save, t = s.t) => GOK_SPINS - (s.gokDay === Math.floor(t / DAY_MS) ? s.gokSpins : 0);
/** The most you can stake on one spin now, in snacks. */
export const gokMax = (s: Save, t = s.t) => s.allTime < GOK_AT ? 0 : Math.max(0, Math.min(s.snacks, sps(s) * Math.min(GOK_MAX_SEC, gokLeft(s, t))));
/** Units (seconds of production at price 1) you can hold in all. */
export const beursCap = (s: Save) => BEURS_SEC * beursLevel(s);

export function newSave(t: number, seed: number): Save {
  return {
    v: 1, seed, t, seen: t, honger: 0, snacks: 0, allTime: 0, taps: 0, owned: {}, ups: [], golden: 0, goldenAt: t + FIRST_GOLD_MS, buffs: [],
    tapTok: TAP_MAX, tapAt: t, fullTok: TAP_FULL, caught: 0, ach: [], stomachs: 0, perks: [], detoxes: 0, gulls: [], gullT: [], gullG: [],
    gullAt: 0, gullN: 0, popped: 0, saus: 0, sausAt: 0, levels: {}, duelAt: 0, duelN: 0, duel: null, duelWins: 0, feest: 0, beurs: {}, beursSec: true,
    draak: 0, aura: '', luckAt: 0, luckN: 0, fortunes: 0, tuin: Array(PLOTS).fill(null), zaden: {}, oogst: {}, vet: 0, vetAt: 0, uitdaging: '', runAt: 0, rec: {}, kampioen: 0, seizoen: seasonOf(t), medals: [], flops: [], flopDay: Math.max(FLOP_FROM_DAY, Math.floor(t / DAY_MS)) - 1, erfenis: 0, erfRang: 0,
    groenAt: 0, groenN: 0, groenGot: 0, kast: [], kook: 0, known: [], bord: [], zinStreak: 0, zinSlot: -1, gangen: [], vol: [], plek: '', lijf: '', koopSlot: 0, gekocht: {}, brei: [], breiAt: 0, breiN: 0, kalmTot: 0, draakEten: 0, schakel: [], vast: [], erf: '', erfstukken: [], inruil: 0, kwijt: 0, sausN: 0, mutaties: [],
    gokN: 0, gokLast: -1, gokNet: 0, gokTop: 0, gokDay: 0, gokUsed: 0, gokSpins: 0, quoteAt: 0, levens: 0, lperks: [], heilig: 0, tree: [], geloof: 0, geloofAt: 0, zegenN: 0, relics: [], altaar: ['', '', ''], reincs: 0, reincAt: 0, goden: ['', '', ''], swaps: 0, swapAt: 0, chain: 0, stormGot: 0,
    wasAt: 0, wasN: 0, wasHits: 0, katAt: 0, katN: 0, katOff: 0, molAt: 0, molN: 0, molGot: 0, ufoAt: 0, ufoN: 0, ufoHits: 0,
    missies: Object.fromEntries(TOCHT.filter((m) => !m.na.length).map((m) => [m.id, [0, m.n, 0]])), // the roots: their counters start at 0
  };
}
/** Fills in fields added after a save was written (and turns the single `buff` of older saves into `buffs`). */
export function migrate(old: Save): Save {
  const { buff, ...rest } = old as Save & { buff?: Buff | null };
  const s = { ...newSave(old.t, old.seed), ...rest };
  if (!old.buffs) s.buffs = buff && buff.until > old.t ? [buff] : [];
  s.kast = s.kast.filter(Boolean); // the Koelkast used to be a grid with empty cells
  if (s.tuin.length < PLOTS) s.tuin = [...s.tuin, ...Array(PLOTS - s.tuin.length).fill(null)]; // older saves had fewer plots
  if (s.gullT.length !== s.gulls.length) s.gullT = s.gulls.map((_, i) => s.gullT[i] ?? old.t);
  if (s.gullG.length !== s.gulls.length) s.gullG = s.gulls.map((_, i) => s.gullG[i] ?? 0);
  if (!old.beursSec) { // holdings in snacks: the same worth now, in seconds of production
    const per = sps({ ...s, beurs: {} }) || 1; // the snacks they were held in, before any beurs bonus
    s.beurs = Object.fromEntries(Object.entries(old.beurs ?? {}).map(([g, [sh, paid]]) => [g, [sh / per, paid, paid / (1 + BEURS_SPREAD) / per]]));
  }
  return s;
}

// The space buildings (from the Frituursatelliet) get dearer faster: each one SPACE_GROWTH times the one before.
export const SPACE_GROWTH = 1.3;
const SPACE_FROM = BUILDINGS.findIndex((b) => b.id === 'satelliet');
export const growthOf = (b: Building) => (BUILDINGS.indexOf(b) >= SPACE_FROM ? SPACE_GROWTH : GROWTH);
export const cost = (b: Building, owned: number, n = 1) => { const g = growthOf(b); return b.base * g ** owned * (g ** n - 1) / (g - 1); };

export const belly = (s: Save) => BELLY_PER_ACH * s.ach.length;
/** One building's own production before synergies and the boosts that multiply everything. */
function made(s: Save, ups: Set<string>, b: Building, i: number, oma: number) {
  const n = s.owned[b.id] ?? 0;
  const god = !oma ? 1 : i < 5 ? 1 + 2 * oma : i >= BUILDINGS.length - 5 ? 1 - 0.1 * oma : 1; // Oergrootmoeder: cheap up, dearest down
  const tiers = TIER_AT.reduce((x, t) => (ups.has(`${b.id}:${t}`) ? x * RARITIES[rarity(s, `${b.id}:${t}`)!][1] : x), 1);
  const fase = b.id !== 'oma' ? 0 : s.lijf === 'oma' ? ONRUST_UPS.length : ONRUST_UPS.filter((u) => ups.has(u)).length;
  return n && n * b.sps * tiers * (1 + LEVEL_BONUS * (s.levels[b.id] ?? 0)) * god * ONRUST_X ** fase;
}
/**
 * Each building type's part of production before the boosts, in BUILDINGS order: its own output, what its synergies add
 * to the higher building (counted for the lower one, which is what buying one more of it gets you) and its Teamwerk share.
 */
function parts(s: Save, ups: Set<string>) {
  const oma = godF(s, 'oma'), own = BUILDINGS.map((b, i) => made(s, ups, b, i, oma)), v = [...own];
  for (const [lo, hi] of SYNERGIES) {
    if (!ups.has(`syn:${lo}:${hi}`)) continue;
    v[BUILDINGS.findIndex((b) => b.id === lo)] += own[BUILDINGS.findIndex((b) => b.id === hi)] * SYN_PCT * (s.owned[lo] ?? 0);
  }
  const base = v.reduce((a, x) => a + x, 0);
  return BUILDINGS.map((b, i) => v[i] + TEAM_PCT * (s.owned[b.id] ?? 0) * base);
}
/** What multiplies all production, as [id, factor]: menu, stomachs, each sauce, Feestweek (factor 1 when it adds nothing). */
export function boosts(s: Save): [string, number][] {
  const ups = new Set(s.ups);
  return [
    ['menu', 1 + MENU_BONUS * s.ups.filter((u) => u.startsWith('menu:')).length],
    ['magen', 1 + stomachPct(s.stomachs, perk(s, 'magen') ? STOMACH_PERK : STOMACH_BONUS, stomachFull(s)) * (zonde(s, 'z5') ? 0.5 : 1)],
    ['karma', s.lperks.includes('karma') ? 1 + KARMA_BONUS : 1],
    ['tempel', (vetNode(s, 'p1') ? 1.5 : 1) * (vetNode(s, 'p5') ? 3 : 1) * (vetNode(s, 'g5') ? 1 + Math.min(2, s.caught / 500) : 1)
      * (zonde(s, 'z1') ? 2 : 1) * (zonde(s, 'z5') ? 4 : 1)
      * (relic(s, 'pan') ? 1.15 : 1) * (relic(s, 'kroon') ? 1 + 0.03 * s.relics.length : 1)],
    ['goden', (1 + 0.15 * godF(s, 'sint')) * (1 - 0.05 * godF(s, 'mayo')) * (1 - 0.1 * godF(s, 'duivel')) * (1 - 0.05 * godF(s, 'slaap'))],
    ...SAUCES.filter(([id]) => ups.has(`saus:${id}`)).map(([id, k]): [string, number] => [`saus:${id}`, 1 + belly(s) * k]),
    ['smaak', 1 + SMAAK_BONUS * s.ups.filter((u) => u.startsWith('smaak:')).length],
    ['oud', 1 + ONW_BONUS * s.ups.filter((u) => u.startsWith('oud:')).length],
    ['geluk', 1 + FORTUNE_BONUS * s.fortunes],
    ['feest', 1 + FEEST_BONUS * s.feest],
    ['kampioen', 1 + KAMPIOEN_BONUS * s.kampioen],
    ['erfenis', 1 + s.erfenis],
    ['tocht', 1 + TOCHT_BONUS * souvenirs(s)],
    ['schakel', switchOn(s, 'goud') ? 1 + SWITCH_GOUD : switchOn(s, 'gok') ? SWITCH_GOK : 1],
    ['beurs', 1 + beursBonus(s)],
  ];
}
/** Each building's share of production per second, boosts included: [id, per second]. Sums to sps(s). */
export function breakdown(s: Save): [string, number][] {
  const ups = new Set(s.ups), x = boosts(s).reduce((p, [, f]) => p * f, 1);
  const v = parts(s, ups);
  return BUILDINGS.map((b, i): [string, number] => [b.id, v[i] * x]).filter(([, y]) => y > 0);
}

// One-entry cache: owned and ups only change (as new objects) on a purchase, and a replay or a frame asks for the same pair over and over.
let memo: { key: unknown[]; v: number } | null = null;

/** Production per second without golden buffs. */
export function sps(s: Save) {
  const key = [s.owned, s.ups, s.ach, s.stomachs, s.levels, s.feest, s.fortunes, s.kampioen, s.erfenis, s.perks, s.levens, s.lperks, s.goden, s.tree, s.altaar, s.relics.length, vetNode(s, 'g5') ? s.caught : 0, s.missies, runOf(s), s.erfstukken, s.schakel, s.beurs, deadUnits(s), s.lijf];
  if (memo && memo.key.every((k, i) => k === key[i])) return memo.v;
  const ups = new Set(s.ups);
  let sum = parts(s, ups).reduce((a, x) => a + x, 0);
  for (const [, f] of boosts(s)) sum *= f;
  memo = { key, v: sum };
  return sum;
}
export const active = (s: Save, k: BuffKind, t = s.t) => s.buffs.some((b) => b.k === k && t < b.until);
export const vreetX = (s: Save) => VREET_X * (vetNode(s, 'g4') ? 2 : 1);
/** What running golden effects (and the kat on Nelson's lap) multiply production by at time t. */
export function boostAt(s: Save, t = s.t) {
  let x = katHere(s, t) ? 1 + KAT_BONUS * (vetNode(s, 't4') ? 5 : 1) : 1;
  for (const b of s.buffs) {
    if (t >= b.until) continue;
    if (b.k === 'vreet') x *= vreetX(s);
    else if (b.k === 'spits') x *= b.x ?? 1;
    else if (b.k === 'koorts') x *= KOORTS_X;
    else if (b.k === 'maagpijn') x *= 0.5;
    else if (b.k === 'trek') x *= TREK_X;
    else if (b.k === 'zegen') x *= b.x ?? ZEGEN_X;
    else if (b.k === 'gang') x *= b.x ?? 1;
  }
  if (s.lijf === 'meeuw') x *= 1 + MEEUW_GEEF * s.gulls.length; // Meeuw-Nelson: the meeuwen bring instead of eat
  if (s.honger > 0) x *= HONGER_X; // chagrijnig until fed
  return x * (1 + dishX(s, 'prod', t));
}
/** Production per second right now: with golden effects, minus what the meeuwen eat. */
export const rate = (s: Save) => sps(s) * boostAt(s) * (1 - gullEat(s) * s.gulls.length);
/** A full-value tap right now (taps beyond TAP_FULL a second are worth TAP_EXTRA of this). */
export function tapValue(s: Save) {
  const has = (i: number) => s.ups.includes(`tap:${i}`);
  const pct = [3, 4, 5, 6, 7, 8, 9, 10, 11].filter(has).length;
  const extra = (perk(s, 'tik') ? 1.25 : 1) * (1 + dishX(s, 'tik')) * (vetNode(s, 't1') ? 2 : 1) * (vetNode(s, 't5') ? 5 : 1) * (zonde(s, 'z3') ? 0.5 : 1) * (relic(s, 'vork') ? 1.5 : 1) * (1 + PEPER_TAP * ripe(s, 'peper')) * (1 + 0.5 * godF(s, 'duivel')) * (1 - 0.1 * godF(s, 'sint'));
  const lijf = s.lijf === 'spook' ? 0 : s.lijf === 'meeuw' ? TAP_MEEUW : 1;
  return (2 ** [1, 2].filter(has).length + (TAP_PCT * pct + (vetNode(s, 't3') ? 0.02 : 0)) * rate(s)) * extra * (active(s, 'klik') ? klikX(s) : 1) * lijf;
}
/** How much a running Klikgekte multiplies a tap: KLIK_X, less for each time it was stretched. */
export const klikX = (_s: Save) => KLIK_X;

/**
 * Moves the save forward to t: production (full while present, OFFLINE_RATE while away, capped) minus what the meeuwen
 * eat, meeuwen landing, buffs ending, golden snacks and gelukskoekjes passing by, challengers leaving, gouden saus ripening.
 */
export function advance(s: Save, t: number): Save {
  const r = { ...s, t: Math.max(s.t, t), gulls: [...s.gulls], gullT: [...s.gullT], gullG: [...s.gullG] };
  const base = sps(s), awayAt = s.seen + AWAY_MS, stopAt = awayAt + offlineCap(s), off = offlineRate(s);
  r.kast = spoiled(s, r.t, awayAt);
  r.bord = bordAt(s, r.t);
  const landings: [at: number, n: number][] = [];
  while (r.gullAt && r.gullAt <= r.t) { landings.push([r.gullAt, r.gullN]); r.gullAt += gullDelay(r, ++r.gullN); }
  const kat = s.katAt ? [s.katAt, s.katAt + KAT_MS, s.katOff] : [];
  const cuts = [s.t, ...[...s.buffs.map((b) => b.until), awayAt, stopAt, ...landings.map(([at]) => at), ...kat].filter((x) => x > s.t && x < r.t).sort((a, b) => a - b), r.t];
  const land = (until: number) => {
    while (landings.length && landings[0][0] <= until) {
      const [at, n] = landings.shift()!;
      if (r.gulls.length < GULL_MAX) { r.gulls.push(0); r.gullT.push(at); r.gullG.push(rnd(s.seed ^ GULL_SALT, n) < GOLD_GULL ? 1 : 0); }
    }
  };
  let gain = 0;
  for (let i = 1; i < cuts.length; i++) {
    land(cuts[i - 1]);
    const m = (cuts[i - 1] + cuts[i]) / 2;
    const made = base * boostAt(s, m) * (m < awayAt ? 1 : m < stopAt ? off * awayDecay(s, cuts[i - 1], cuts[i], awayAt) : 0) * (cuts[i] - cuts[i - 1]) / 1000;
    for (let g = 0; g < r.gulls.length; g++) r.gulls[g] += made * gullEat(s, m);
    gain += made * (1 - gullEat(s, m) * r.gulls.length);
  }
  land(r.t);
  r.snacks += gain;
  r.allTime += gain;
  if (r.buffs.some((b) => b.until <= r.t)) r.buffs = r.buffs.filter((b) => b.until > r.t);
  while (r.t >= r.goldenAt + goldMs(r)) { r.goldenAt += goldMs(r) + goldenDelay(r, ++r.golden, r.goldenAt + goldMs(r)); r.chain = 0; } // a missed link ends the chain
  while (r.luckAt && r.t >= r.luckAt + LUCK_MS) r.luckAt += LUCK_MS + luckDelay(r, ++r.luckN);
  while (r.groenAt && r.t >= r.groenAt + GROEN_MS) { r.groenAt += GROEN_MS + groenDelay(r, ++r.groenN); r.groenGot = 0; } // he stays a while: no harm done
  if (r.duel && r.t >= r.duel.until) { r.duelAt = r.duel.until + duelDelay(r, ++r.duelN); r.duel = null; } // lost: no harm done
  while (!r.duel && r.duelAt && r.t >= r.duelAt + DUEL_WAIT_MS) r.duelAt += DUEL_WAIT_MS + duelDelay(r, ++r.duelN); // nobody took him on
  while (r.sausAt && r.t >= r.sausAt) { r.saus += sausSoort(r.seed, r.sausN)[1]; r.sausN++; r.sausAt += sausMs(r); }
  // Visitors whose time is up. They only cost you something if you were there when they came (not overnight).
  const here = (at: number) => at < awayAt;
  while (r.wasAt && r.t >= r.wasAt + WAS_MS) {
    if (here(r.wasAt) && !dishX(s, 'beest', r.wasAt + WAS_MS)) { const lost = Math.min(r.snacks * WAS_STEAL, base * WAS_STEAL_SEC); r.snacks -= lost; r.rec = { ...r.rec, gestolen: (r.rec.gestolen ?? 0) + lost }; }
    r.wasAt += WAS_MS + wasDelay(r, ++r.wasN); r.wasHits = 0;
  }
  while (r.katAt && r.t >= r.katAt + KAT_MS) {
    if (!r.katOff) r.rec = { ...r.rec, kat: (r.rec.kat ?? 0) + 1 }; // he stayed the whole time
    r.katAt += KAT_MS + katDelay(r, ++r.katN); r.katOff = 0;
  }
  while (r.molAt && r.t >= r.molAt + MOL_MS) {
    const missed = MOL_N - r.molGot;
    if (missed && here(r.molAt)) r.tuin = r.tuin.map((p) => p && [p[0], p[1] + missed * MOL_DELAY]); // a later start: ripe later
    r.molAt += MOL_MS + molDelay(r, ++r.molN); r.molGot = 0;
  }
  // Breiende oma's: one sits down when it's her turn, if the oma's are restless (and not calm) and there's room. One who
  // has knitted BREI_MS finishes her trui and goes home. Without Oma-onrust (after a dieet) they all go home.
  const fase = onrust(r);
  while (r.breiAt && r.breiAt <= r.t) {
    if (fase && r.brei.length < fase && !kalm(r, r.breiAt) && here(r.breiAt)) r.brei = [...r.brei, r.breiAt];
    r.breiAt += breiDelay(r, ++r.breiN);
  }
  if (!fase) r.brei = [];
  if (r.brei.some((at) => r.t >= at + BREI_MS)) {
    const af = r.brei.filter((at) => r.t >= at + BREI_MS).length;
    r.brei = r.brei.filter((at) => r.t < at + BREI_MS);
    r.snacks += base * BREI_TRUI_SEC * af; r.allTime += base * BREI_TRUI_SEC * af;
    r.rec = { ...r.rec, trui: (r.rec.trui ?? 0) + af };
  }
  while (r.ufoAt && r.t >= r.ufoAt + UFO_MS) {
    if (here(r.ufoAt)) {
      const b = BUILDINGS.find((x) => r.owned[x.id]);
      if (b) { const took = Math.min(UFO_TAKE, r.owned[b.id]); r.owned = { ...r.owned, [b.id]: r.owned[b.id] - took }; r.rec = { ...r.rec, ontvoerd: (r.rec.ontvoerd ?? 0) + took }; }
    }
    r.ufoAt += UFO_MS + ufoDelay(r, ++r.ufoN); r.ufoHits = 0;
  }
  return r;
}

const int = (n: unknown, max: number): n is number => Number.isInteger(n) && (n as number) >= 1 && (n as number) <= max;

/** Applies one player action at its time and awards new achievements; null when it isn't allowed (bad input, unaffordable, too fast, golden snack not there). */
export function apply(s0: Save, a: Action): Save | null {
  const s = step(s0, a);
  if (!s) return null;
  // Timers that start at a milestone start at an action, so the server's replay starts them at the same moment.
  if (!s.gullAt && s.allTime >= GULL_AT) s.gullAt = a[0] + gullDelay(s, 0);
  if (!s.sausAt && s.allTime >= SAUS_AT) s.sausAt = a[0] + sausMs(s);
  if (!s.duelAt && s.allTime >= DUEL_AT) s.duelAt = a[0] + DUEL_FIRST_MS;
  if (!s.luckAt && s.allTime >= LUCK_AT) s.luckAt = a[0] + luckDelay(s, 0);
  if (!s.vetAt && s.allTime >= KEUKEN_AT) { s.vet = VET_MAX / 2; s.vetAt = a[0]; } // the pan half full to start
  if (!s.swapAt && s.allTime >= GODEN_AT) { s.swaps = GOD_SWAPS; s.swapAt = a[0]; }
  if (!s.wasAt && s.allTime >= WAS_AT) s.wasAt = a[0] + wasDelay(s, 0);
  if (!s.katAt && s.allTime >= KAT_AT) s.katAt = a[0] + katDelay(s, 0);
  if (!s.molAt && s.allTime >= TUIN_AT) s.molAt = a[0] + molDelay(s, 0);
  if (!s.ufoAt && s.owned.satelliet) s.ufoAt = a[0] + ufoDelay(s, 0);
  if (!s.groenAt && s.owned.portaal) s.groenAt = a[0] + groenDelay(s, 0);
  if (!s.breiAt && onrust(s)) s.breiAt = a[0] + breiDelay(s, 0);
  if ((s.rec.sps ?? 0) < sps(s)) record(s, 'sps', sps(s));
  const have = new Set(s.ach), got = ACHIEVEMENTS.filter((x) => !have.has(x.id) && x.done(s));
  if (got.length) s.ach = [...s.ach, ...got.map((x) => x.id)];
  if (s.uitdaging && s.allTime - s.runAt >= UITDAGING_DOEL) s.uitdaging = ''; // done: its oorkonde was just awarded
  return s;
}

/** Sets a record (a new object, so the save before it stays as it was). */
const record = (s: Save, k: string, v: number) => { s.rec = { ...s.rec, [k]: v }; };
const seedOpen = (s: Save, i: number) => (SEEDS[i].ouders ? s.mutaties.includes(SEEDS[i].id) : !SEEDS[i].needs || (s.oogst[SEEDS[i].needs!] ?? 0) >= SEED_OPEN);
/** Whether this seed can be bought and planted (when it needs none, always; else after harvesting the one it needs SEED_OPEN times). */
export const canSeed = (s: Save, id: string) => { const i = SEEDS.findIndex((x) => x.id === id); return i >= 0 && seedOpen(s, i); };
/** Building the Frituurdraak eats next, and how many. */
/** The dishes running at time t: one per kind of dish. */
export const dishesAt = (s: Save, t = s.t) => s.buffs.filter((b) => b.k.startsWith('k_') && t < b.until);
/** What a running dish does: [kind, strength] (a save from before has only x, for its own kind). */
export const dishEffects = (b: Buff): [Kind, number][] => b.e ?? [[b.k.slice(2) as Kind, b.x ?? 0]];
/** All running dishes' strength of this kind at time t (0 when none), up to its CAP. */
export function dishX(s: Save, k: Kind, t = s.t) {
  const x = dishesAt(s, t).reduce((a, b) => a + dishEffects(b).filter(([y]) => y === k).reduce((c, [, v]) => c + v, 0), 0);
  return Math.min(CAP[k], x);
}
/** Koksniveau now. */
export const kookNiveau = (s: Save) => kookLevel(s.kook);
/** Places in the Koelkast now. */
/** How many geheime recepten have been whispered to you: one for each breiende oma you sent home. */
export const geheimHints = (s: Save) => s.rec.omaweg ?? 0;
/** Recipes to know for the oorkonde lab:alles. */
export const KNOWN_ALL = 25;
/** The Winkel's rotating offers in the slot of time t (from Koksniveau 2): [ingredient, seconds of production]. */
/** How many of an ingredient lie in the Koelkast (at most kastMax). */
export const kastCount = (s: Save, id: string) => s.kast.reduce((n, c) => n + (c[0] === id ? 1 : 0), 0);
export function winkelAanbod(s: Save, t = s.t): [string, number][] {
  const lvl = kookLevel(s.kook);
  if (lvl < 2) return [];
  const pool = ROTEREND.filter(([id]) => id !== 'koelelement' || lvl >= 6), slot = Math.floor(t / WINKEL_MS), out: [string, number][] = [];
  for (let k = 0; out.length < WINKEL_N + (lvl >= 9 ? 1 : 0) && k < 16; k++) {
    const x = pool[Math.floor(rnd(s.seed ^ WINKEL_SALT, slot * 16 + k) * pool.length)];
    if (!out.includes(x)) out.push(x);
  }
  for (const id of plekDrops(s.plek)) { const x = [...ROTEREND, ...RUIMTE].find(([y]) => y === id); if (x && !out.includes(x)) out.push(x); } // the plek's own: always
  return out;
}
/** The Koelkast at time t: everything spoiled at its pace (a quarter of it while you're away from awayAt). */
export function spoiled(s: Save, t: number, awayAt = s.seen + AWAY_MS): Cell[] {
  if (t <= s.t || !s.kast.length) return s.kast;
  const here = Math.max(0, Math.min(t, awayAt) - s.t), away = Math.max(0, t - Math.max(s.t, awayAt)), dt = here + AWAY_SPOIL * away;
  const pace = paces(s.kast, s.aura === 'koel');
  return s.kast.map((c, i) => (pace[i] ? [c[0], Math.max(0, c[1] - pace[i] * dt)] : c));
}

/** What a run starts with after a detox or reïncarnatie. */
const startOwned = (s: Save): Record<string, number> => ({
  ...(perk(s, 'start') ? { hand: 10, oma: 10 } : {}),
  ...(s.lperks.includes('vroeg') ? Object.fromEntries(BUILDINGS.slice(0, 6).map((b) => [b.id, VROEG_N])) : {}),
});

function step(s0: Save, a: Action): Save | null {
  const ms = a[0];
  if (!(typeof ms === 'number' && ms >= s0.t && ms < 1e14)) return null;
  const s = advance(s0, ms);
  if (ms - s0.seen >= HONGER_AWAY_MS && s0.taps > 0 && s.lijf !== 'spook') s.honger = HONGER_TAPS; // back from a while away: chagrijnig
  s.seen = ms;
  const earn = (x: number) => { s.snacks += x; s.allTime += x; };
  const pay = (c: number) => c <= s.snacks && ((s.snacks -= c), true);
  const buff = (b: Buff) => { s.buffs = [...s.buffs.filter((x) => x.k !== b.k), b]; };
  const long = (up(s, 'goud:3') ? 2 : 1) * (1 + 0.25 * godF(s, 'chaos')) * (vetNode(s, 'g2') ? 2 : 1) * (1 + dishX(s, 'goud', ms));
  // A relikwie you don't have yet: one in RELIC_ODDS times n is the n-th golden kroket or chased-off critter.
  const find = (n: number) => {
    const left = RELICS.filter((x, k) => !s.relics.includes(x) && s.reincs >= RELIC_REINC[k]);
    if (!s.reincs || !left.length || rnd(s.seed ^ RELIC_SALT, 2 * n) * RELIC_ODDS >= 1) return;
    s.relics = [...s.relics, left[Math.floor(rnd(s.seed ^ RELIC_SALT, 2 * n + 1) * left.length)]];
  };
  const drop = (k: string, n = 1) => {
    for (let i = 0; i < n && s.allTime >= KEUKEN_AT && kastCount(s, k) < kastMax(k); i++) s.kast = [...s.kast, [k, 1]];
  };
  const item = (i: unknown): i is number => Number.isInteger(i) && (i as number) >= 0 && (i as number) < s.kast.length;
  const golden = (g: Golden) => {
    s.caught++;
    const kr = rnd(s.seed ^ KEUKEN_SALT, s.caught); // a third paneermeel, a third ragout, a third both
    if (kr < 2 / 3) drop(kr < 1 / 3 ? 'paneermeel' : 'ragout'); else { drop('paneermeel'); drop('ragout'); }
    find(s.caught);
    if (g === 'meevaller') return earn(Math.min(s.snacks * 0.15, sps(s) * 900) * (vetNode(s, 'g3') ? 3 : 1) * (zonde(s, 'z2') ? 3 : 1) + 13);
    if (g === 'ketting') {
      const link = ++s.chain, cap = Math.min(sps(s) * CHAIN_CAP_SEC, link < 4 ? Infinity : s.snacks * 0.5), pay = Math.min(sps(s) * CHAIN_BASE * 10 ** (link - 1), cap) * (zonde(s, 'z2') ? 3 : 1);
      earn(pay + 13);
      if ((s.rec.ketting ?? 0) < link) record(s, 'ketting', link);
      if (pay >= cap * (zonde(s, 'z2') ? 3 : 1) || rnd(s.seed ^ CHAIN_SALT, s.caught) < CHAIN_BREAK + 0.1 * link) s.chain = 0; // broken: back to normal
      return;
    }
    if (g === 'storm') { s.stormGot = 0; return buff({ k: 'storm', until: ms + STORM_MS * long }); }
    if (g === 'brand') { s.snacks -= Math.min(s.snacks, Math.min(s.snacks * 0.05, sps(s) * 600) * (zonde(s, 'z2') ? 3 : 1)); return; }
    if (g === 'maagpijn') return buff({ k: g, until: ms + MAAGPIJN_MS * (zonde(s, 'z2') ? 3 : 1) });
    if (g === 'koorts') { record(s, 'koorts', (s.rec.koorts ?? 0) + 1); return buff({ k: g, until: ms + KOORTS_MS * long }); }
    if (g === 'spits') {
      const mine = BUILDINGS.filter((b) => s.owned[b.id]), b = mine[Math.floor(rnd(s.seed ^ 0x5b175, s.caught) * mine.length)];
      return buff({ k: g, until: ms + SPITS_MS * long, x: b ? 1 + s.owned[b.id] / 10 : 1, b: b?.id });
    }
    buff({ k: g, until: ms + (g === 'vreet' ? VREET_MS : g === 'klik' ? KLIK_MS : REGEN_MS) * long });
  };
  switch (a[1]) {
    case 'hb':
      return s;
    case 'tap': {
      const n = a[2], since = (ms - s.tapAt) / 1000, tok = Math.min(TAP_MAX, s.tapTok + since * TAP_MAX), full = Math.min(TAP_FULL, s.fullTok + since * TAP_FULL);
      if (!int(n, TAP_MAX) || n > tok) return null;
      const snack = a[3];
      if (snack !== undefined && (typeof snack !== 'string' || !menuOf(s).includes(snack as (typeof SNACK_IDS)[number]))) return null;
      const bored = verveelt(s0, ms); // s0: seen before this action
      s.honger = Math.max(0, s.honger - n);
      const f = Math.min(n, full);
      s.tapTok = tok - n;
      s.fullTok = full - f;
      s.tapAt = ms;
      s.taps += n;
      if (n > KAT_CALM && katHere(s, ms)) { s.katOff = ms; record(s, 'katweg', (s.rec.katweg ?? 0) + 1); } // too wild: the kat runs off
      drop('meel', Math.floor(s.taps / KEUKEN_TAPS) - Math.floor((s.taps - n) / KEUKEN_TAPS));
      const here = plekDrops(s.plek); // and one of the plek's own every PLEK_TAPS
      for (let k = Math.floor((s.taps - n) / PLEK_TAPS) + 1; here.length && k <= Math.floor(s.taps / PLEK_TAPS); k++) drop(here[Math.floor(rnd(s.seed ^ PLEK_SALT, k) * here.length)]);
      if (bored) buff({ k: 'wakker', until: ms + WAKKER_MS }); // he was bored: this tap wakes him up
      let zin = 1;
      if (snack !== undefined && snack === zinIn(s, ms) && !active(s, 'klik')) {
        const streak = zinStreakAt(s, ms);
        s.zinStreak = streak; s.zinSlot = Math.floor(ms / ZIN_MS);
        zin = zinX(streak);
        if (streak > (s.rec.zinReeks ?? 0)) record(s, 'zinReeks', streak);
      }
      if (active(s, 'wakker', ms) && !active(s, 'klik')) zin *= WAKKER_X;
      const worth = s.uitdaging === 'geentik' ? 0 : (f + (n - f) * TAP_EXTRA) * (tapValue(s) + (active(s, 'regen') ? REGEN_SEC * sps(s) : 0)) * zin;
      if (s.zinSlot === Math.floor(ms / ZIN_MS) && snack === zinIn(s, ms)) record(s, 'zin', (s.rec.zin ?? 0) + n);
      earn(worth);
      if (worth > (s.rec.tap ?? 0)) record(s, 'tap', worth);
      if (active(s, 'vreet') && active(s, 'klik')) record(s, 'combo', (s.rec.combo ?? 0) + n);
      if (inGroen(s, ms)) {
        s.groenGot += n;
        if (s.groenGot >= GROEN_NEED) {
          buff({ k: 'trek', until: ms + TREK_MS });
          record(s, 'groen', (s.rec.groen ?? 0) + 1);
          drop('broccoli');
          s.groenGot = 0;
          s.groenAt = ms + groenDelay(s, ++s.groenN);
        }
      }
      if (s.duel && ms < s.duel.until) {
        const got = s.duel.got + n, took = ms - (s.duel.until - DUEL_MS);
        if (got < s.duel.need) s.duel = { ...s.duel, got };
        else {
          earn(sps(s) * DUEL_PRIZE * (perk(s, 'duel') ? 2 : 1) + 13);
          if (took < (s.rec.duel ?? Infinity)) record(s, 'duel', took);
          drop(SAUZEN[Math.floor(rnd(s.seed ^ KEUKEN_SALT ^ 0x5a, s.duelWins) * SAUZEN.length)]);
          s.duelWins++; s.duel = null; s.duelAt = ms + duelDelay(s, ++s.duelN);
        }
      }
      return s;
    }
    case 'buy': {
      const b = BUILDINGS.find((x) => x.id === a[2]), n = a[3], owned = s.owned[a[2]] ?? 0;
      if (!b || !buildingOpen(s, b) || !int(n, 100) || !pay(cost(b, owned, n))) return null;
      s.owned = { ...s.owned, [b.id]: owned + n };
      return s;
    }
    case 'up': {
      const u = UPGRADES.find((x) => x.id === a[2]);
      if (!u || s.uitdaging === 'geenup' || s.ups.includes(u.id) || !u.unlock(s) || !pay(upCost(s, u))) return null;
      s.ups = [...s.ups, u.id];
      return s;
    }
    case 'gold': {
      if (a[2] !== s.golden || ms < s.goldenAt) return null;
      const g = nextGolden(s);
      if (g !== 'ketting' && burnt(s.seed, s.golden, burntOdds(s))) record(s, 'burnt', (s.rec.burnt ?? 0) + 1);
      golden(g);
      s.golden++;
      s.goldenAt = ms + (s.chain > 0 ? CHAIN_GAP_MS : goldenDelay(s, s.golden, ms));
      return s;
    }
    case 'storm': {
      if (!active(s, 'storm', ms) || s.stormGot >= STORM_MAX) return null;
      earn(sps(s) * STORM_SEC + 1);
      s.stormGot++;
      if ((s.rec.storm ?? 0) < s.stormGot) record(s, 'storm', s.stormGot);
      return s;
    }
    case 'wasbeer': {
      if (!wasHere(s, ms)) return null;
      if (++s.wasHits >= WAS_HITS) {
        earn(sps(s) * WAS_SEC * beestX(s) + 13);
        drop('kaas');
        find(1e6 + s.wasN);
        record(s, 'wasbeer', (s.rec.wasbeer ?? 0) + 1);
        s.wasAt = ms + wasDelay(s, ++s.wasN); s.wasHits = 0;
      }
      return s;
    }
    case 'mol': {
      if (!molHere(s, ms) || s.molGot >= MOL_N) return null;
      earn(sps(s) * MOL_SEC * beestX(s) + 1);
      if (rnd(s.seed ^ KEUKEN_SALT ^ 0x301, s.molN * MOL_N + s.molGot) < 1 / 3) drop('pieper');
      if (++s.molGot >= MOL_N) { record(s, 'mol', (s.rec.mol ?? 0) + 1); s.molAt = ms + molDelay(s, ++s.molN); s.molGot = 0; }
      return s;
    }
    case 'ufo': {
      if (!ufoHere(s, ms)) return null;
      if (++s.ufoHits >= UFO_HITS) {
        earn(sps(s) * UFO_SEC * beestX(s) + 13);
        drop('ruimtestof');
        find(2e6 + s.ufoN);
        record(s, 'ufo', (s.rec.ufo ?? 0) + 1);
        s.ufoAt = ms + ufoDelay(s, ++s.ufoN); s.ufoHits = 0;
      }
      return s;
    }
    case 'god': {
      const i = a[2], g = a[3];
      if (!Number.isInteger(i) || i < 0 || i >= GOD_SLOT.length || !s.swapAt || s.goden[i] === g) return null;
      if (g !== '' && !(GODS as readonly string[]).includes(g)) return null;
      const have = swapsAt(s, ms);
      if (g !== '' && have < 1) return null;                  // placing costs a wissel, taking one off is free
      s.goden = s.goden.map((x, j) => (j === i ? g : x === g ? '' : x));
      s.swaps = have - (g !== '' ? 1 : 0);
      s.swapAt = ms;
      return s;
    }
    case 'perk': {
      const p = PERKS.find(([id]) => id === a[2]);
      if (!p || perk(s, p[0]) || (p[2] && !perk(s, p[2])) || freeStomachs(s) < p[1]) return null;
      s.perks = [...s.perks, p[0]];
      return s;
    }
    case 'detox': {
      const gain = detoxGain(s), ch = a[2];
      // A challenge run may start without new stomachs, once detox is open.
      if (ch !== undefined ? !(CHALLENGES as readonly string[]).includes(ch) || s.allTime < DETOX_AT : gain < 1) return null;
      const vast = s.vast.filter((u, k) => u && perk(s, `vast${k + 1}`));
      const keep = (u: string) => u === 'draak' || vast.includes(u) || (perk(s, 'menu') && u.startsWith('menu:')) || (perk(s, 'tier') && u.endsWith(':1'));
      const erf = erfKeus(s), [stomachs, inruil, kwijt] = naDieet(s, gain);
      // shortcut: meeuwen still sitting there fly off with what they ate, and what's in the beurs is gone; sell and pop first (or do it here if players ask)
      Object.assign(s, {
        snacks: 0, owned: startOwned(s), ups: s.ups.filter(keep), buffs: [], gulls: [], gullT: [], gullG: [], beurs: {},
        stomachs, inruil, kwijt, erf: '', erfstukken: erf ? [...s.erfstukken, [erf, runOf(s) + 1]] : s.erfstukken,
        detoxes: s.detoxes + 1, uitdaging: ch ?? '', runAt: s.allTime,
      });
      tochtStart(s); // a new run: a new Snackvontuur
      return s;
    }
    case 'reinc': {
      const gain = reincGain(s), lijf = a[2] ?? '';
      if (gain < 1 || (lijf && (!LIJVEN.some((l) => l.id === lijf) || s.reincs < LIJF_REINC))) return null;
      s.lijf = lijf;
      const keep = s.lperks.includes('oudemaag') ? Math.floor(Math.min(s.stomachs * OUDEMAAG_KEEP, stomachFull(s) * OUDEMAAG_FULL)) : 0;
      s.heilig += heiligGain(s);
      if (!s.reincs) { s.geloof = GELOOF_MAX / 2; s.geloofAt = ms; } // the Frituurtempel opens: some geloof to start with
      Object.assign(s, {
        snacks: 0, ups: s.ups.filter((u) => u === 'draak'), buffs: [], gulls: [], gullT: [], gullG: [], beurs: {},
        stomachs: keep, inruil: 0, kwijt: 0, erf: '', erfstukken: [], perks: [], vast: [], uitdaging: '', runAt: s.allTime, reincAt: s.allTime, levens: s.levens + gain, reincs: s.reincs + 1,
        kast: [], bord: [], kook: 0, draak: 0, draakEten: 0, aura: '', // a new life: an empty Koelkast and plate, a young draak
      });
      s.owned = startOwned(s);
      tochtStart(s);
      return s;
    }
    case 'terug': {
      // Magen, levens and heilig vet aren't lost by spending them: give a perk back and spend them on another. Not one
      // that something you have needs (a perk's next perk, a node's next node).
      const id = a[3];
      if (a[2] === 'perk') {
        if (!perk(s, id) || PERKS.some(([x, , need]) => need === id && perk(s, x))) return null;
        s.perks = s.perks.filter((x) => x !== id);
      } else if (a[2] === 'lperk') {
        if (!s.lperks.includes(id)) return null;
        s.lperks = s.lperks.filter((x) => x !== id);
      } else if (a[2] === 'heilig') {
        const i = VET_TREE.findIndex(([x]) => x === id);
        if (i < 0 || !vetNode(s, id) || (i % 5 < 4 && vetNode(s, VET_TREE[i + 1][0]))) return null;
        s.tree = s.tree.filter((x) => x !== id);
      } else return null;
      return s;
    }
    case 'heilig': {
      const i = VET_TREE.findIndex(([id]) => id === a[2]);
      if (i < 0 || vetNode(s, VET_TREE[i][0]) || (i % 5 && !vetNode(s, VET_TREE[i - 1][0])) || s.reincs < TIER_REINC[i % 5] || freeHeilig(s) < VET_TREE[i][1]) return null;
      if (i % 5 === 3 && meesters(s).length >= MEESTER_MAX) return null; // a third mastery: give one back first
      s.tree = [...s.tree, VET_TREE[i][0]];
      return s;
    }
    case 'zegen': {
      const z = ZEGENS.find(([id]) => id === a[2]), g = geloofAt(s, ms), x = zonde(s, 'z4') ? 2 : 1, misX = zonde(s, 'z4') ? HOOGMOED_MIS : 1;
      if (!z || s.reincs < z[2] || g < z[1]) return null;
      if (z[0] === 'goud' && s.goldenAt <= ms) return null; // one is already there
      if (z[0] === 'groei' && !s.tuin.some((p) => p)) return null;
      s.geloof = g - z[1];
      s.geloofAt = ms;
      if (rnd(s.seed ^ ZEGEN_SALT, s.zegenN++) * (relic(s, 'spies') ? 2 : 1) < z[3] * misX) { // it goes wrong, each in its own way
        record(s, 'zegenmis', (s.rec.zegenmis ?? 0) + 1);
        if (z[4]) buff({ k: 'maagpijn', until: ms + z[4] });
        if (z[0] === 'groei') s.tuin = s.tuin.map((p) => p && [p[0], ms]);                         // the garden starts over: every plant just sown
        if (z[0] === 'wonder') s.snacks -= Math.min(s.snacks, sps(s) * WONDER_LOSS_SEC);           // the snacks go up in smoke
        if (z[0] === 'tijd') s.buffs = s.buffs.filter((b) => b.k === 'maagpijn' || b.until <= ms); // every good effect ends now
        return s;
      }
      record(s, 'zegen', (s.rec.zegen ?? 0) + 1);
      if (z[0] === 'vet') buff({ k: 'zegen', until: ms + ZEGEN_MS, x: ZEGEN_X * x });
      if (z[0] === 'mirakel') buff({ k: 'zegen', until: ms + MIRAKEL_MS, x: MIRAKEL_X * x });
      if (z[0] === 'goud') { s.goldenAt = ms; s.stormGot = 0; buff({ k: 'storm', until: ms + STORM_MS * x }); }
      if (z[0] === 'groei') s.tuin = s.tuin.map((p) => p && [p[0], ms - (SEEDS.find((y) => y.id === p[0])?.grow ?? 0)]);
      if (z[0] === 'wonder') earn(sps(s) * WONDER_SEC * x + 13);
      if (z[0] === 'tijd') s.buffs = s.buffs.map((b) => (b.k === 'maagpijn' || b.until <= ms ? b : { ...b, until: ms + (b.until - ms) * (1 + x) }));
      return s;
    }
    case 'relic': {
      const i = a[2], x = a[3];
      if (!(Number.isInteger(i) && i >= 0 && i < RELIC_SLOTS) || (x !== '' && (!s.relics.includes(x) || s.altaar.includes(x)))) return null;
      s.altaar = s.altaar.map((y, j) => (j === i ? x : y));
      return s;
    }
    case 'lperk': {
      const p = LIFE_PERKS.find(([id]) => id === a[2]);
      if (!p || s.lperks.includes(p[0]) || freeLevens(s) < p[1]) return null;
      s.lperks = [...s.lperks, p[0]];
      return s;
    }
    case 'brei': { // send a breiende oma home early: a little production, a present from her bag, a geheim recept whispered
      const i = a[2];
      if (!Number.isInteger(i) || i < 0 || i >= s.brei.length) return null;
      s.brei = s.brei.filter((_, k) => k !== i);
      earn(sps(s) * BREI_SEC + 13);
      drop(BREI_GIFTS[Math.floor(rnd(s.seed ^ BREI_SALT ^ KEUKEN_SALT, s.rec.omaweg ?? 0) * BREI_GIFTS.length)]);
      record(s, 'omaweg', (s.rec.omaweg ?? 0) + 1);
      return s;
    }
    case 'bloem': { // a bloemetje for oma: calm for KALM_MS, and the breisters go home
      if (!onrust(s) || kalm(s, ms) || !pay(sps(s) * BLOEM_SEC)) return null;
      s.kalmTot = ms + KALM_MS; s.brei = [];
      record(s, 'bloem', (s.rec.bloem ?? 0) + 1);
      return s;
    }
    case 'pop': {
      const i = a[2];
      if (!Number.isInteger(i) || i < 0 || i >= s.gulls.length) return null;
      earn(s.gulls[i] * gullBack(s, i));
      if (ms - s.gullT[i] > (s.rec.gull ?? 0)) record(s, 'gull', ms - s.gullT[i]);
      const gold = s.gullG[i];
      s.gulls.splice(i, 1);
      s.gullT.splice(i, 1);
      s.gullG.splice(i, 1);
      drop(rnd(s.seed ^ KEUKEN_SALT ^ 0xf1, s.popped) < 0.5 ? 'friet' : 'vis');
      if (gold) { golden(gullEffect(s.seed, s.popped)); if (s.chain > 0) s.goldenAt = Math.min(s.goldenAt, ms + CHAIN_GAP_MS); }
      s.popped++;
      return s;
    }
    case 'level': {
      const b = BUILDINGS.find((x) => x.id === a[2]), lvl = s.levels[a[2]] ?? 0;
      if (!b || s.saus < lvl + 1) return null;
      s.saus -= lvl + 1;
      s.levels = { ...s.levels, [b.id]: lvl + 1 };
      return s;
    }
    case 'duel': {
      if (a[2] !== s.duelN || s.duel || !s.duelAt || ms < s.duelAt) return null;
      s.duel = { until: ms + DUEL_MS, need: duelNeed(s), got: 0 };
      return s;
    }
    case 'beurs': {
      const dead = deadGoods(s, ms);
      if (dead.length) { // a failed good's day is over: what you held of it is gone
        s.beurs = Object.fromEntries(Object.entries(s.beurs).filter(([k]) => !dead.includes(k)));
        s.flops = s.flops.filter((f) => !dead.includes(f.split(':')[0]) || ms < (Number(f.split(':')[1]) + 1) * DAY_MS);
      }
      const g = a[2];
      if (!(GOODS as readonly string[]).includes(g) || !beursLevel(s)) return null;
      // a[5]: the price the worker quoted at a[6], a[7] its signature (the worker checks those before apply)
      const p = a[5], [units, paid, pu] = s.beurs[g] ?? [0, 0, 0], part = a[4], per = beursSps(s);
      if (!(typeof part === 'number' && part > 0 && part <= 1) || !(typeof p === 'number' && p >= 0.01 && p <= 10) || !(per > 0)) return null;
      if (typeof a[6] !== 'number' || !(a[6] <= ms && a[6] > s.quoteAt) || typeof a[7] !== 'string') return null;
      s.quoteAt = a[6];
      const unit = p * per; // what a unit costs now, before the spread
      if (a[3] === 'koop') {
        const x = part * Math.min(s.snacks, (beursCap(s) - beursUnits(s)) * unit * (1 + BEURS_SPREAD)), u = x / (unit * (1 + BEURS_SPREAD));
        if (!(x >= 1)) return null;
        s.snacks -= x;
        s.beurs = { ...s.beurs, [g]: [units + u, paid + x, pu + u * p] };
        return s;
      }
      if (a[3] !== 'verkoop' || !units) return null;
      const back = part * units * unit * (1 - BEURS_SPREAD), cost = part * paid;
      s.snacks += back;
      s.allTime += Math.max(0, back - cost); // only the profit is newly eaten
      const { [g]: _, ...rest } = s.beurs;
      s.beurs = part < 1 ? { ...s.beurs, [g]: [units * (1 - part), paid - cost, pu * (1 - part)] } : rest;
      return s;
    }
    case 'gok': {
      const bet = a[2], stake = a[3], n = a[4], perSec = sps(s);
      if (!gokBet(bet) || !(typeof stake === 'number' && stake >= 1) || !(perSec > 0) || stake > gokMax(s, ms) * (1 + 1e-9)) return null;
      if (!(Number.isInteger(n) && n >= 0 && n < GOK_SLOTS) || typeof a[5] !== 'string' || gokSpinsLeft(s, ms) < 1) return null;
      const day = Math.floor(ms / DAY_MS), back = stake * gokPays(bet, n);
      s.gokUsed = (s.gokDay === day ? s.gokUsed : 0) + stake / perSec;
      s.gokSpins = (s.gokDay === day ? s.gokSpins : 0) + 1;
      s.gokDay = day;
      s.gokN++;
      s.gokLast = n;
      s.snacks += back - stake;
      s.gokNet += back - stake;
      if (s.gokNet > s.gokTop) { s.allTime += s.gokNet - s.gokTop; s.gokTop = s.gokNet; }
      if (back - stake > (s.rec.gok ?? 0)) record(s, 'gok', back - stake);
      if (n === 0) record(s, 'nul', (s.rec.nul ?? 0) + 1);
      if (back && bet.startsWith('n')) record(s, 'raak', (s.rec.raak ?? 0) + 1);
      return s;
    }
    case 'plek': { // Nelson goes somewhere else: free, any time
      const p = a[2];
      const at = PLEKKEN.find((x) => x.id === p);
      if (s.allTime < KEUKEN_AT || !(p === '' || at) || p === s.plek || s.reincs < (at?.reincs ?? 0)) return null;
      if (s.vetAt) { s.vet = vetAt(s, ms); s.vetAt = ms; } // vet filled at the old plek's pace until now
      s.plek = p;
      return s;
    }
    case 'aura': {
      const au = AURAS.find(([id]) => id === a[2]);
      if (!au || au[1] > s.draak || s.aura === au[0]) return null;
      if (s.aura) { // the first one is free, switching costs AURA_VET
        const v = vetAt(s, ms);
        if (v < AURA_VET) return null;
        s.vet = v - AURA_VET; s.vetAt = ms;
      }
      s.aura = au[0];
      return s;
    }
    case 'geluk': {
      if (a[2] !== s.luckN || !s.luckAt || ms < s.luckAt) return null;
      if (s.fortunes < FORTUNE_MAX) s.fortunes++;
      else earn(sps(s) * LUCK_SEC);
      if (rnd(s.seed ^ KEUKEN_SALT ^ 0x6e1, s.luckN) < 0.5) drop('chocoreep');
      s.luckAt = ms + luckDelay(s, ++s.luckN);
      return s;
    }
    case 'zaad': {
      const seed = SEEDS.find((x) => x.id === a[2]), n = a[3];
      if (!seed || !int(n, ZAAD_BUY_MAX) || s.allTime < TUIN_AT || !canSeed(s, seed.id) || !pay(zaadPrijs(s, seed) * sps(s) * n)) return null;
      s.zaden = { ...s.zaden, [seed.id]: (s.zaden[seed.id] ?? 0) + n };
      return s;
    }
    case 'plant': {
      const i = a[2], seed = SEEDS.find((x) => x.id === a[3]);
      if (!Number.isInteger(i) || i < 0 || i >= plotsOpen(s) || s.tuin[i] || !seed || s.allTime < TUIN_AT || !canSeed(s, seed.id) || !(s.zaden[seed.id] > 0)) return null;
      s.zaden = { ...s.zaden, [seed.id]: s.zaden[seed.id] - 1 };
      s.tuin = s.tuin.map((p, j) => (j === i ? [seed.id, ms] : p));
      return s;
    }
    case 'oogst': {
      const i = a[2], plant = Number.isInteger(i) ? s.tuin[i] : null;
      if (!plant) return null;
      const seed = SEEDS.find((x) => x.id === plant[0])!;
      s.tuin = s.tuin.map((p, j) => (j === i ? null : p));
      if (ms - plant[1] < seed.grow) return s; // pulled out before it was ripe: nothing
      s.oogst = { ...s.oogst, [seed.id]: (s.oogst[seed.id] ?? 0) + 1 };
      earn(seed.pays * sps(s));
      if (seed.gives) drop(seed.gives[0], seed.gives[1]);
      if (seed.id === 'koolzaad' && s.vetAt) { s.vet = Math.min(VET_MAX, vetAt(s, ms) + KOOLZAAD_VET); s.vetAt = ms; }
      if (seed.id === 'goudknol' && s.goldenAt > ms) s.goldenAt = ms;
      const harvests = Object.values(s.oogst).reduce((x, n) => x + n, 0);
      if (rnd(s.seed ^ ZAAD_SALT, harvests) < ZAAD_BACK) s.zaden = { ...s.zaden, [seed.id]: (s.zaden[seed.id] ?? 0) + 1 }; // a seed back
      for (const j of buren(i)) { // a ripe neighbour of the other parent: sometimes a seed of their kruising
        const n = s.tuin[j], mut = n && ms - n[1] >= SEEDS.find((x) => x.id === n[0])!.grow ? kruising(seed.id, n[0]) : undefined;
        if (!mut || rnd(s.seed ^ MUT_SALT, harvests * 16 + j) >= MUT_ODDS) continue;
        s.zaden = { ...s.zaden, [mut.id]: (s.zaden[mut.id] ?? 0) + 1 };
        if (!s.mutaties.includes(mut.id)) s.mutaties = [...s.mutaties, mut.id];
        record(s, 'kruising', (s.rec.kruising ?? 0) + 1);
        break;
      }
      return s;
    }
    case 'weg': {
      if (!item(a[2])) return null;
      s.kast = s.kast.filter((_, k) => k !== a[2]);
      return s;
    }
    case 'voer': {
      const c = item(a[2]) ? s.kast[a[2]] : null;
      if (!c || !hatched(s) || s.draak >= PET_MAX || !(c[1] < NEAR_ROT) || !isFinite(INGR[c[0]].ms)) return null;
      s.kast = s.kast.filter((_, k) => k !== a[2]);
      s.draakEten += perk(s, 'draak') ? 2 : 1;
      while (s.draak < PET_MAX && s.draakEten >= DRAAK_FOOD[s.draak]) s.draak++;
      return s;
    }
    case 'koop': {
      if (s.lijf === 'draak') return null; // Draak-Nelson: no Winkel
      const offer = [...ALTIJD, ...winkelAanbod(s, ms)].find(([x]) => x === a[2]), slot = Math.floor(ms / WINKEL_MS);
      if (s.koopSlot !== slot) { s.koopSlot = slot; s.gekocht = {}; }
      const beperkt = !ALTIJD.some(([x]) => x === a[2]); // a rotating or plek offer: WINKEL_MAX a slot
      if (s.allTime < KEUKEN_AT || !offer || kastCount(s, offer[0]) >= kastMax(offer[0]) || (beperkt && (s.gekocht[offer[0]] ?? 0) >= WINKEL_MAX) || !pay(offer[1] * sps(s))) return null;
      s.kast = [...s.kast, [offer[0], 1]];
      if (beperkt) s.gekocht = { ...s.gekocht, [offer[0]]: (s.gekocht[offer[0]] ?? 0) + 1 };
      return s;
    }
    case 'kook': {
      const laid = a[2];
      if (!Array.isArray(laid) || laid.length < 2 || laid.length > MAX_COOK || !laid.every((x) => Array.isArray(x) && x.length === 2)) return null;
      const cells = laid.map(([i]) => i), places = laid.map(([, p]) => p);
      if (new Set(cells).size !== cells.length || new Set(places).size !== places.length) return null;
      if (!places.every((p) => Number.isInteger(p) && p >= 0 && p < KAST_W * KAST_W) || !connected(places)) return null;
      if (!cells.every((i) => item(i) && s.kast[i][1] > 0 && isFinite(INGR[s.kast[i][0]]?.ms ?? 0))) return null;
      const ids = cells.map((i) => s.kast[i][0]), m = matchRecipe(ids), vet = vetAt(s, ms);
      if (m && TIERS[m.r.tier][0] > kookLevel(s.kook)) return null;                        // not at that Koksniveau yet: keep it all
      if (m?.r.plek && m.r.plek !== s.plek) return null;                                    // a streekgerecht: only there
      if (m?.r.special === 'mand' && !laid.some(([i, p]) => s.kast[i][0] === 'paneermeel' && sides(p).length === 4 && sides(p).every((j) => places.includes(j)))) return null; // a plus
      const cost = m ? TIERS[m.r.tier][1] : MISLUKT_VET;
      if (!s.vetAt || vet < cost) return null;
      s.vet = vet - cost; s.vetAt = ms;
      const fresh = cells.reduce((x, i) => x + s.kast[i][1], 0) / cells.length;
      if (!m) { // a mislukte bak: gone (with the Proever half of it comes back), Nelson eats it anyway
        const back = s.aura === 'proef' ? cells.slice(0, Math.floor(cells.length / 2)) : [];
        s.kast = s.kast.filter((_, k) => !cells.includes(k) || back.includes(k));
        s.kook += MISLUKT_KP;
        record(s, 'mislukt', (s.rec.mislukt ?? 0) + 1);
        earn(sps(s) * MISLUKT_SEC * volX(s, 'p', ms));
        vol(s, 'p', ms);
        return s;
      }
      if (bordAt(s, ms).length >= BORD_MAX) return null;                                    // the plate is full: eat something first
      s.kast = s.kast.filter((_, k) => !cells.includes(k));
      s.kook += TIERS[m.r.tier][2];
      if (!s.known.includes(m.r.id)) s.known = [...s.known, m.r.id];
      record(s, 'gerecht', (s.rec.gerecht ?? 0) + 1);
      // It goes on Nelson's plate: he eats it when you say so ('eet'), with the aura there was when it was cooked.
      s.bord = [...bordAt(s, ms), { r: m.r.id, s: m.sauzen, x: m.extras, f: fresh, at: ms, a: s.aura }];
      return s;
    }
    case 'eet': {
      const i = a[2], bord = bordAt(s, ms);
      if (!Number.isInteger(i) || i < 0 || i >= bord.length) return null;
      const { m, d } = plateDish(bord[i], s.lijf === 'draak');
      s.honger = 0; // a dish cheers him up at once
      s.bord = bord.filter((_, k) => k !== i);
      // One dish per kind (its first timed effect): a new one replaces the one running, with everything it did.
      if (d.buffs.length) {
        buff({ k: `k_${d.buffs[0][0]}` as BuffKind, until: ms + d.buffs[0][2], d: m.r.id, t: m.r.tier, e: d.buffs.map(([k, x]) => [k, x]) });
        // Gangenmenu: GANG_MIN or more kinds within GANG_MS; each new kind makes it stronger and starts its time again.
        s.gangen = [...s.gangen.filter(([, at]) => ms - at < GANG_MS), [d.buffs[0][0], ms]];
        const kinds = gangAt(s, ms).length, was = s.buffs.find((x) => x.k === 'gang' && x.until > ms)?.x ?? 1, x = 1 + GANG_STEP * (kinds - 1);
        if (kinds >= GANG_MIN && x > was) { buff({ k: 'gang', until: ms + GANG_LEN, x }); if (kinds > (s.rec.gangen ?? 0)) record(s, 'gangen', kinds); }
      }
      if (d.tuinMin) s.tuin = s.tuin.map((p) => p && [p[0], p[1] - d.tuinMin * 60_000]);
      if (d.instantSec) { earn(sps(s) * d.instantSec * volX(s, 'p', ms) + 13); vol(s, 'p', ms); }
      if (d.vet) { s.vet = Math.min(VET_MAX, vetAt(s, ms) + d.vet * volX(s, 'v', ms)); s.vetAt = ms; vol(s, 'v', ms); }
      if ((d.gold || (bord[i].a === 'goud' && rnd(s.seed ^ KEUKEN_SALT ^ 0x90d, s.rec.gegeten ?? 0) < GOUD_ADEM)) && s.goldenAt > ms) s.goldenAt = ms;
      record(s, 'gegeten', (s.rec.gegeten ?? 0) + 1);
      if (d.storm) { s.stormGot = 0; buff({ k: 'storm', until: ms + STORM_MS }); }
      if (d.trek) buff({ k: 'trek', until: ms + TREK_MS });
      if (d.regen) buff({ k: 'regen', until: ms + 4 * REGEN_MS });
      if (d.klik) buff({ k: 'klik', until: ms + KLIK_MS });
      if (d.kat && s.katAt && !katHere(s, ms)) { s.katAt = ms; s.katOff = 0; }
      if (d.kalm) { s.kalmTot = Math.max(s.kalmTot, ms + KALM_MS); s.brei = []; }
      return s;
    }
    case 'schakel': {
      const id = a[2];
      if (!(SWITCHES as readonly string[]).includes(id)) return null;
      if (switchOn(s, id)) s.schakel = s.schakel.filter((x) => x !== id);
      else if (s.allTime < SAUS_AT || !pay(sps(s) * SWITCH_SEC)) return null;
      else s.schakel = [id];
      if (s.goldenAt > ms) s.goldenAt = ms + goldenDelay(s, s.golden, ms); // the next one on the new clock (one on screen stays)
      return s;
    }
    case 'vast': {
      const k = a[2], id = a[3];
      if (!Number.isInteger(k) || k < 0 || k > 2 || !perk(s, `vast${k + 1}`)) return null;
      if (id !== '' && (typeof id !== 'string' || !s.ups.includes(id) || id === 'draak' || s.vast.includes(id))) return null;
      s.vast = [0, 1, 2].map((x) => (x === k ? id : s.vast[x] ?? ''));
      return s;
    }
    case 'erf': {
      const id = a[2];
      if (id !== '' && (!legends(s).includes(id) || erfActief(s, runOf(s) + 1).length >= ERF_MAX)) return null;
      s.erf = id;
      return s;
    }
    case 'tocht': {
      const m = TOCHT.find((x) => x.id === a[2]);
      if (!m || !missieKlaar(s, m)) return null;
      earn(missieLoon(s, m));
      for (const k of m.klus ?? []) drop(k);
      s.missies = { ...s.missies, [m.id]: [s.missies[m.id][0], s.missies[m.id][1], missieN(s, m) + 1] };
      if (m.klus) missieAan(s, m); // a klus starts over from now
      missiesOpen(s);
      return s;
    }
  }
  return null;
}
