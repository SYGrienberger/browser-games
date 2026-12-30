import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  ACHIEVEMENTS, AWAY_MS, BEURS_RENTE, BEURS_SEC, BEURS_SPREAD, CRASH_X, GOODS, HYPE_WARN, HYPE_X, KOERS_MS, MARKET_STEPS, beursPaid, beursBonus, beursSps, localMarket,
  marketAt, marketEvent, marketPrice, type MarketRandom, SPACE_GROWTH, GROWTH, cost, freeStomachs, freeLevens, GELOOF_MAX, GELOOF_MS, RELICS, freeHeilig, geloofAt, heiligGain, beursUnits, DAY_MS, DETOX_AT, DUEL_AT, DUEL_FIRST_MS, DUEL_MS, DUEL_PRIZE, DUEL_WAIT_MS, FEEST_BONUS, GOLD_GULL,
  HEILIG_PER_10, REINC_STEP, REINC_WEEK, REINC_LATE, REINC_OORKONDES, reincNeed, gullEat, GULL_AT, GULL_BACK, GULL_BACK_MAX, GULL_EAT, GULL_MAX, GULL_RIPE_MS, KLIK_X, WAS_HITS, WAS_MS, wasHere, katHere, KAT_BONUS, KAT_CALM, MOL_N, UFO_HITS, UFO_MS, UFO_TAKE, SAUS_MS, LEVEL_BONUS, GODEN_AT, GOD_SWAPS, GOD_SWAP_MS, swapsAt, nextGolden, CHAIN_BASE, STORM_MAX, active, stomachPct, stomachFull, levensFor, reincGain, stomachsFor, REINC_AT, REINC_FULL, REINC_MAX, STOMACH_FULL, KARMA_BONUS, VROEG_N, GOK_AT, GOK_DAY_SEC, GOK_MAX_SEC, GOK_SLOTS, GOK_SPINS, gokPays, SAUS_AT, SYN_PCT, TEAM_PCT, TAP_EXTRA, TAP_FULL, VREET_X, weekOf,
  OFFLINE_CAP_MS, OFFLINE_RATE, TAP_MAX, advance, apply, breakdown, detoxGain, duelNeed, feestFor, goldenEffect, gullBack, gullEffect,
  FAIL_X, FLOP_FROM_DAY, flopOf, flopAt, deadGoods, MEDAL_TOP, FINALE_MS, inFinale, bestMedal, klikX, DEMAND_DECAY, DEMAND_X, demandFactor,
  SEIZOEN_BASE, SEIZOEN_END, SEIZOEN_MIN, nextSeason, seasonEnd, seasonOf, inOudNieuw, inKnal, oudNieuwSpan, OUDJAAR, OUDJAAR_COST, ONW_BONUS, KNAL_MS,
  TOCHT, TOCHT_BONUS, TOCHT_MIN, missieKlaar, missieLoon, missieStand, missieDone, souvenirs, KEUKEN_AT as KEUKEN_OPEN, ACHIEVEMENTS as ALL_ACH,
  RARITIES, UPGRADES, TIER_AT, rarity, upCost, LEGEND, INRUIL_PCT, ERF_KOST, legends, inruilEach, inruilGain, zaadPrijs, ZAAD_KORTING, ZAAD_MIN, meesters, MEESTER_MAX, SWITCH_SEC, SWITCH_GOUD, sausSoort, buren,
  migrate, newSave, rate, rnd, sps, tapValue, type Action, type Save,
  PLOTS, PLOTS_BASE, KOOLZAAD_VET, plotsOpen, BUILDINGS, CHALLENGES, FORTUNE_MAX, KOORTS_X, LUCK_AT, LUCK_MS, PERKS, SEEDS, SMAAK_BONUS, TUIN_AT,
  UITDAGING_DOEL, VET_MAX, VET_MS, GROEN_MS, GROEN_NEED, TREK_X, inGroen, boostAt, burnt, canSeed, deadlineOf, goldMs, hatched, ripe, vetAt,
} from './game.ts';
import {
  ALTIJD, AURAS, AURA_VET, DRAAK_FOOD, KOEL_X, MISLUKT_VET, ROT_X, STRENGTH, TIERS, connected, kastPace, matchRecipe, type Cell,
} from './keuken.ts';
import { KEUKEN_AT, KEUKEN_TAPS, BORD_MAX, BORD_MS, GANG_LEN, GANG_MS, GANG_STEP, VERVEEL_MS, WAKKER_MS, WAKKER_X, ZIN_TOP, gangAt, verveelt, zinX, dishX, dishesAt, winkelAanbod, ZIN_MS, ZIN_X, menuOf, zinIn, volX, ONRUST_UPS, ONRUST_X, ONRUST_BURNT, BREI_BURNT, BREI_GIFTS, BREI_MS, BREI_TRUI_SEC, BLOEM_SEC, KALM_MS, BURNT, burntOdds, geheimHints, kalm, BEYOND_FROM, BEYOND_REINC, BEYOND_LEVENS, SYNERGIES, OFFLINE_HALF_MS, HONGER_AWAY_MS, HONGER_TAPS, HONGER_X, LIJF_REINC, LIJVEN, MEEUW_GEEF, TAP_MEEUW } from './game.ts';
import { CHOCO_VET, EXTRAS, GROENTE, KAST_MAX, MAX_COOK, RECIPES, SAUZEN, VOL_MS, WINKEL_N, PLEK_BURNT, PLEK_TAPS, MARS_VET, plekDrops, dishOf } from './keuken.ts';
import { simulate } from './sim.ts';
import { week } from './week.ts';

const must = (s: Save | null) => { assert.ok(s); return s; };
const rich = (s: Save) => ({ ...s, snacks: 1e6, allTime: 1e6 });

test('pacing: first purchase within 30s, lots to buy in hour 1, 1 miljard after 1-3h', () => {
  const { buys, reached } = simulate(5, 3);
  assert.ok(buys[0][0] <= 30, `first purchase at ${buys[0][0]}s`);
  assert.ok(buys.filter(([sec]) => sec <= 3600).length >= 100);
  const bln = reached.get(9) ?? Infinity;
  assert.ok(bln >= 3600 && bln <= 3 * 3600, `1e9 at ${bln}s`);
});

test('rejects what a client may not do', () => {
  const s = newSave(1000, 1);
  const bad: Action[] = [
    [999, 'hb'],                          // back in time
    [NaN, 'hb'],
    [2000, 'buy', 'oma', 1],              // can't afford
    [2000, 'buy', 'nope', 1],
    [2000, 'up', 'oma:1'],                // not unlocked
    [2000, 'tap', TAP_MAX + 1],
    [2000, 'tap', 1.5],
    [2000, 'gold', 0],                    // not there yet
    [2000, 'gold', 1] as Action,
    [2000, 'dance'] as unknown as Action,
  ];
  for (const a of bad) assert.equal(apply(s, a), null, JSON.stringify(a));
});

test('taps are rate limited to TAP_MAX per second; beyond TAP_FULL a second they count for TAP_EXTRA', () => {
  let s = must(apply(newSave(0, 1), [0, 'tap', TAP_MAX]));
  assert.equal(apply(s, [100, 'tap', 5]), null);
  s = must(apply(s, [1000, 'tap', TAP_MAX]));
  assert.equal(s.snacks, 2 * (TAP_FULL + (TAP_MAX - TAP_FULL) * TAP_EXTRA));
  assert.equal(s.taps, 2 * TAP_MAX);
  let steady = newSave(0, 1);
  for (let i = 0; i < 10; i++) steady = must(apply(steady, [i * 1000, 'tap', TAP_FULL]));
  assert.equal(steady.snacks, 10 * TAP_FULL);                                       // a steady TAP_FULL a second is all full value
});

test('zin in: a tap with the snack Nelson wants is worth ZIN_X; a snack not on the menu is refused', () => {
  const one = newSave(0, 1);
  assert.equal(zinIn(one), null);                                   // only the frikandel: nothing to choose
  const s = { ...one, ups: ['menu:speciaal', 'menu:kroket'] };
  const want = zinIn(s, 1000)!, other = menuOf(s).find((x) => x !== want)!;
  assert.ok(menuOf(s).includes(want as never));
  for (const x of [s, { ...s, ups: ['menu:kroket'] }]) for (let k = 1; k < 200; k++) assert.notEqual(zinIn(x, k * ZIN_MS), zinIn(x, (k - 1) * ZIN_MS)); // never twice in a row
  assert.equal(must(apply(s, [1000, 'tap', 1, want])).snacks, ZIN_X);
  assert.equal(must(apply(s, [1000, 'tap', 1, other])).snacks, 1);
  assert.equal(must(apply(s, [1000, 'tap', 1])).snacks, 1);
  assert.equal(apply(s, [1000, 'tap', 1, 'mexicano']), null);       // not on the menu
  assert.equal(apply(s, [1000, 'tap', 1, 7 as unknown as string]), null);
});

test('zin streak: each slot in a row he gets what he wants adds ZIN_STEP, up to ZIN_TOP; a gap starts over', () => {
  let s: Save = { ...newSave(0, 1), ups: ['menu:speciaal', 'menu:kroket'] };
  const feed = (t: number) => { const before = s.snacks; s = must(apply(s, [t, 'tap', 1, zinIn(s, t)!])); return s.snacks - before; };
  const worth = [0, 1, 2, 3, 4, 5].map((k) => feed(k * ZIN_MS + 1000));
  assert.deepEqual(worth.map((x) => +x.toFixed(6)), [1.5, 1.6, 1.7, 1.8, 1.8, 1.8]);
  assert.ok(Math.abs(feed(5 * ZIN_MS + 2000) - zinX(ZIN_TOP)) < 1e-9);  // the same slot keeps it
  assert.ok(Math.abs(feed(7 * ZIN_MS + 1000) - ZIN_X) < 1e-9);          // a slot skipped: start over
  assert.equal(s.rec.zinReeks, ZIN_TOP + 2);
});

test('verveelt: after VERVEEL_MS without a tap, the next tap wakes Nelson: taps x WAKKER_X for WAKKER_MS', () => {
  let s = must(apply(newSave(0, 1), [1000, 'tap', 1]));
  assert.ok(!verveelt(s, 1000 + VERVEEL_MS));                           // no heartbeat: away, not bored
  for (let hb = 61_000; hb < 1000 + VERVEEL_MS; hb += 60_000) s = must(apply(s, [hb, 'hb'])); // the game open
  assert.ok(!verveelt(s, 1000 + VERVEEL_MS - 1) && verveelt(s, 1000 + VERVEEL_MS));
  const t = 1000 + VERVEEL_MS, before = s.snacks;
  s = must(apply(s, [t, 'tap', 1]));
  assert.equal(s.snacks - before, WAKKER_X);
  assert.ok(active(s, 'wakker', t + WAKKER_MS - 1) && !active(s, 'wakker', t + WAKKER_MS));
  assert.ok(!verveelt(newSave(0, 1), VERVEEL_MS * 2));                  // a new player hasn't tapped yet: not bored
});

test('buying costs snacks and adds production; upgrades double it', () => {
  let s = must(apply(rich(newSave(0, 1)), [0, 'buy', 'oma', 10]));
  const team = 1 + 10 * TEAM_PCT;
  assert.ok(Math.abs(sps(s) - 10 * team) < 1e-9);
  s = must(apply(s, [0, 'up', 'oma:1']));
  assert.ok(Math.abs(sps(s) - 20 * team) < 1e-9);
  assert.equal(apply(s, [0, 'up', 'oma:1']), null); // only once
  assert.ok(s.snacks < 1e6);
});

test('full production while present, OFFLINE_RATE while away (halving every OFFLINE_HALF_MS), nothing past the cap', () => {
  const s = { ...must(apply(rich(newSave(0, 1)), [0, 'buy', 'oma', 1])), katAt: 0, wasAt: 0 }; // no visitors: just production
  const at = (ms: number) => (advance(s, ms).snacks - s.snacks) / sps(s);
  const near = (a: number, b: number) => assert.ok(Math.abs(a - b) < 1e-6, `${a} vs ${b}`);
  const away = (ms: number) => OFFLINE_RATE * (OFFLINE_HALF_MS / 1000 / Math.LN2) * (1 - 0.5 ** (ms / OFFLINE_HALF_MS)); // seconds of production in ms away
  near(at(AWAY_MS), AWAY_MS / 1000);
  near(at(AWAY_MS + 100_000), AWAY_MS / 1000 + away(100_000));
  near(at(1e10), AWAY_MS / 1000 + away(OFFLINE_CAP_MS));
});

test('golden snacks: seeded, catchable only while there, then the next one is scheduled', () => {
  const s0 = newSave(0, 7);
  const s = must(apply(s0, [s0.goldenAt + 1000, 'gold', 0]));
  assert.equal(s.golden, 1);
  assert.ok(s.goldenAt >= s0.goldenAt + 5 * 60_000);
  assert.equal(goldenEffect(7, 0), goldenEffect(7, 0));
  if (goldenEffect(7, 0) !== 'meevaller') assert.equal(s.buffs.length, 1);
  // missed: it moves on by itself
  assert.equal(advance(s0, s0.goldenAt + 13_000).golden, 1);
});

test('pacing: first detox after 1h45-3h, the next run gets there again in about half the time', () => {
  // golden snack luck moves a single run by half an hour either way: take the median of five
  const runs = [1, 2, 3, 4, 5].map((seed) => simulate(5, 4, newSave(0, seed), (s) => s.allTime >= DETOX_AT)).sort((a, b) => a.sec - b.sec);
  const one = runs[2];
  assert.ok(one.sec >= 1.75 * 3600 && one.sec <= 3 * 3600, `first detox at ${one.sec}s`); // a kroketketting's first three links always pay in full
  // the second run swings more (0.13-0.77 of the first per seed): take the median of the five ratios
  const ratios = runs.map((r) => {
    const s = must(apply(r.save, [r.save.t, 'detox']));
    return simulate(5, 4, s, (x) => x.allTime - s.allTime >= DETOX_AT).sec / r.sec;
  }).sort((a, b) => a - b);
  assert.ok(ratios[2] >= 0.3 && ratios[2] <= 0.6, `second run ${ratios.map((x) => x.toFixed(2)).join(', ')} of the first`);
});

test('detox resets the run, keeps achievements and all-time, adds stomachs; perks cost stomachs', () => {
  const s0 = { ...newSave(0, 1), snacks: 5e9, allTime: DETOX_AT, owned: { oma: 10 }, ups: ['oma:1', 'menu:kroket'] };
  assert.equal(apply({ ...s0, allTime: DETOX_AT / 2 }, [0, 'detox']), null);
  const s = must(apply(s0, [0, 'detox']));
  assert.deepEqual([s.snacks, s.owned, s.ups, s.allTime, s.detoxes], [0, {}, [], DETOX_AT, 1]);
  assert.ok(s.stomachs >= 20 && s.ach.includes('detox:1') && s.ach.includes('snacks:10'));
  assert.equal(detoxGain(s), 0);
  const p = must(apply(s, [0, 'perk', 'menu']));
  assert.equal(apply(p, [0, 'perk', 'menu']), null); // once
  assert.equal(apply({ ...p, stomachs: 15 }, [0, 'perk', 'goud']), null); // 15 already spent
  const again = must(apply({ ...p, allTime: DETOX_AT * 8, ups: ['menu:kroket', 'oma:1'] }, [0, 'detox']));
  assert.deepEqual(again.ups, ['menu:kroket']); // the menu perk keeps the menu
});

test('achievements are awarded once by any action, and their ids are unique', () => {
  assert.equal(new Set(ACHIEVEMENTS.map((a) => a.id)).size, ACHIEVEMENTS.length);
  const s = must(apply({ ...newSave(0, 1), allTime: 1e3 }, [0, 'hb']));
  assert.deepEqual(s.ach, ['snacks:2', 'snacks:3']);
  assert.deepEqual(must(apply(s, [1, 'hb'])).ach, s.ach);
});

test('meeuwen land from GULL_AT, each eats 5% of production, and give back 110-150% (growing while they sit) when chased off', () => {
  let s = must(apply({ ...newSave(0, 3), snacks: 1e9, allTime: GULL_AT, owned: { oma: 100 } }, [0, 'hb']));
  assert.ok(s.gullAt > 0 && s.gulls.length === 0);
  const full = sps(s);
  s = must(apply(s, [s.gullAt + 1000, 'hb']));                                      // still here, so full production
  assert.equal(s.gulls.length, 1);
  const later = advance(s, s.t + 10_000);
  assert.ok(Math.abs(later.gulls[0] - s.gulls[0] - full * GULL_EAT * 10) < 1e-6);   // it ate 5% for 10s
  assert.ok(Math.abs(later.snacks - s.snacks - full * (1 - GULL_EAT) * 10) < 1e-6);  // you got the rest
  const popped = must(apply(later, [later.t, 'pop', 0]));
  assert.ok(Math.abs(popped.snacks - later.snacks - later.gulls[0] * gullBack(later, 0)) < 1e-6);
  assert.equal(gullBack(s, 0), GULL_BACK + (GULL_BACK_MAX - GULL_BACK) * (1000 / GULL_RIPE_MS)); // landed a second ago
  assert.equal(gullBack(advance(s, s.t + 2 * GULL_RIPE_MS), 0), GULL_BACK_MAX);
  assert.equal(popped.gulls.length, 0);
  assert.equal(apply(popped, [popped.t, 'pop', 0]), null);
  assert.ok(advance(s, s.t + 10 * 3600_000).gulls.length <= GULL_MAX);               // never more than the max
});

test('gouden saus ripens every SAUS_MS from SAUS_AT and levels buildings', () => {
  let s = must(apply({ ...newSave(0, 1), allTime: SAUS_AT, owned: { oma: 10 } }, [0, 'hb']));
  assert.equal(s.sausAt, SAUS_MS);
  assert.equal(apply(s, [1, 'level', 'oma']), null);                                // none yet
  s = advance(s, 3 * SAUS_MS);
  assert.equal(s.saus, [0, 1, 2].reduce((a, n) => a + sausSoort(1, n)[1], 0));      // three, each of its kind
  s = { ...s, saus: 3 };
  const before = sps(s);
  s = must(apply(s, [s.t, 'level', 'oma']));
  s = must(apply(s, [s.t, 'level', 'oma']));                                        // level 2 costs 2
  assert.deepEqual([s.saus, s.levels.oma], [0, 2]);
  assert.ok(Math.abs(sps(s) / before - (1 + 2 * LEVEL_BONUS)) < 1e-9);
});

test('calendar weeks run Monday to Monday (UTC)', () => {
  const mon = Date.UTC(2026, 9, 26), sun = mon - 1;                                  // 26 Oct 2026 is a Monday
  assert.equal(weekOf(mon), weekOf(sun) + 1);
});

test('older saves migrate: one buff becomes buffs, sitting meeuwen get a landing time', () => {
  const { buffs: _, gullT: _t, gullG: _g, ...rest } = { ...newSave(0, 1), t: 5000, gulls: [10, 20] };
  const old = { ...rest, buff: { k: 'vreet', until: 9000 } } as unknown as Save;
  const s = migrate(old);
  assert.deepEqual(s.buffs, [{ k: 'vreet', until: 9000 }]);
  assert.deepEqual([s.gullT, s.gullG], [[5000, 5000], [0, 0]]);
  assert.deepEqual(migrate({ ...old, buff: { k: 'klik', until: 10 } } as unknown as Save).buffs, []); // already over
  assert.ok(must(apply(s, [6000, 'hb'])));
});

test('golden meeuwen: one in GOLD_GULL lands golden, and chasing it off gives a golden snack effect', () => {
  let seed = 1, s = newSave(0, 1);
  for (; seed < 500; seed++) {                                                     // a seed whose first meeuw is golden
    s = advance(must(apply({ ...newSave(0, seed), snacks: 1e9, allTime: GULL_AT, owned: { oma: 100 } }, [0, 'hb'])), 9 * 60_000);
    if (s.gullG[0]) break;
  }
  assert.ok(s.gullG[0] && GOLD_GULL > 0);
  const p = must(apply(s, [s.t, 'pop', 0]));
  assert.equal(p.caught, 1);
  if (gullEffect(seed, 0) !== 'meevaller') assert.equal(p.buffs[0].k, gullEffect(seed, 0));
});

test('combo: a Klikgekte during a Vreetbui multiplies taps by both', () => {
  const s = { ...newSave(0, 1), owned: { oma: 100 }, ups: ['tap:3'] };
  const plain = tapValue(s);
  const both = { ...s, buffs: [{ k: 'vreet' as const, until: 60_000 }, { k: 'klik' as const, until: 10_000 }] };
  assert.ok(Math.abs(tapValue(both) - (1 + (plain - 1) * VREET_X) * KLIK_X) < 1e-6);
  assert.equal(rate(both), sps(s) * VREET_X);
});

test('synergies: the higher building gets SYN_PCT more per lower building', () => {
  const s = { ...newSave(0, 1), snacks: 1e12, owned: { oma: 20, snackbar: 15 } };
  assert.equal(apply({ ...s, owned: { oma: 14, snackbar: 15 } }, [0, 'up', 'syn:oma:snackbar']), null); // needs 15 of both
  const u = must(apply(s, [0, 'up', 'syn:oma:snackbar']));
  assert.ok(Math.abs(sps(u) - sps(s) - 15 * 47 * 20 * SYN_PCT * (1 + 35 * TEAM_PCT)) < 1e-9);
  // breakdown counts the synergy for the oma's: it's what buying one more oma gets you
  const [b0, b1] = [new Map(breakdown(s)), new Map(breakdown(u))];
  assert.ok(b1.get('oma')! - b0.get('oma')! > 10 * (b1.get('snackbar')! - b0.get('snackbar')!)); // the snackbars only gain their Teamwerk share
});

test('teamwerk: every building adds TEAM_PCT to production, so cheap ones keep a share', () => {
  const s = { ...newSave(0, 1), owned: { muur: 10 } }, base = sps(s) / (1 + 10 * TEAM_PCT);
  const more = { ...s, owned: { muur: 10, hand: 50 } };
  assert.ok(Math.abs(sps(more) - (base + 50 * 0.1) * (1 + 60 * TEAM_PCT)) < 1e-6);
  const hand = new Map(breakdown(more)).get('hand')!;
  assert.ok(hand > 50 * 0.1 && hand / sps(more) > 0.009); // 50 hands: about 1% of 14.000/s, not 0.04%
});

test('breakdown: buildings sum to sps', () => {
  const s = { ...newSave(0, 1), owned: { oma: 20, snackbar: 15, pan: 3 }, ups: ['oma:1', 'menu:speciaal', 'syn:oma:snackbar'], stomachs: 3, feest: 1 };
  assert.ok(Math.abs(breakdown(s).reduce((x, [, v]) => x + v, 0) - sps(s)) < 1e-9);
  assert.ok(Math.abs(sps(s) / sps({ ...s, feest: 0 }) - (1 + FEEST_BONUS)) < 1e-12);
  assert.deepEqual([feestFor(99), feestFor(100), feestFor(5000)], [0, 1, 3]);
});

test('eetwedstrijd: a challenger from DUEL_AT, waits, and pays for winning; losing costs nothing', () => {
  const s0 = must(apply({ ...newSave(0, 4), allTime: DUEL_AT, owned: { oma: 10 } }, [0, 'hb']));
  assert.equal(s0.duelAt, DUEL_FIRST_MS);
  assert.equal(apply(s0, [DUEL_FIRST_MS - 1, 'duel', 0]), null);                    // not there yet
  const gone = advance(s0, DUEL_FIRST_MS + DUEL_WAIT_MS);                           // nobody took him on
  assert.ok(gone.duelN === 1 && gone.duelAt >= DUEL_FIRST_MS + DUEL_WAIT_MS + 20 * 60_000);
  let s = must(apply(s0, [DUEL_FIRST_MS, 'duel', 0]));
  const need = duelNeed(s0);
  assert.deepEqual(s.duel, { until: DUEL_FIRST_MS + DUEL_MS, need, got: 0 });
  assert.equal(apply(s, [s.t, 'duel', 0]), null);                                  // already on
  const lost = advance(s, s.t + DUEL_MS);
  assert.ok(lost.duel === null && lost.duelWins === 0 && lost.duelN === 1);
  for (let i = 0; s.duel; i++) s = must(apply(s, [DUEL_FIRST_MS + i * 1000, 'tap', 4]));
  assert.ok(s.duelWins === 1 && s.duelN === 1 && s.ach.includes('duel:1'));
  assert.ok(s.snacks >= sps(s) * DUEL_PRIZE);
  assert.ok(duelNeed(s) > need && duelNeed({ ...s, duelWins: 100 }) / (DUEL_MS / 1000) < TAP_FULL); // harder, but never needs mashing
});

// A beurs trade as the worker quotes it: at time `at`, at `price` (the signature is the worker's to check).
const q = (at: number, good: string, side: 'koop' | 'verkoop', price: number, part = 1): Action => [at, 'beurs', good, side, part, price, at, ''];

test('frituurvetbeurs: in seconds of production, capped in all, at the quoted price, each quote once; grows with production', () => {
  const s0 = { ...newSave(0, 9), snacks: 1e12, allTime: 1e9, owned: { oma: 100, snackbar: 1 } };
  assert.equal(apply(s0, q(1, 'vet', 'koop', 1)), null);                              // closed
  const open = { ...s0, levels: { snackbar: 1 } }, per = sps(open);
  assert.equal(apply(open, q(1, '__proto__', 'koop', 1)), null);
  assert.equal(apply(open, q(1, 'vet', 'verkoop', 1)), null);                         // nothing to sell
  for (const p of [0, -1, NaN, 11]) assert.equal(apply(open, q(1, 'vet', 'koop', p)), null, `price ${p}`);
  assert.equal(apply(open, [1, 'beurs', 'vet', 'koop', 1, 1, 2, '']), null);           // quoted after it's used
  // half of the room (BEURS_SEC units) at price 0.8: costs BEURS_SEC / 2 seconds of production x 0.8 x the spread
  const bought = must(apply(open, q(1, 'vet', 'koop', 0.8, 0.5)));
  assert.ok(Math.abs(bought.beurs.vet[0] - BEURS_SEC / 2) < 1e-6);
  assert.ok(Math.abs((advance(open, 1).snacks - bought.snacks) / (BEURS_SEC / 2 * 0.8 * per * (1 + BEURS_SPREAD)) - 1) < 1e-9);
  assert.equal(apply(bought, q(1, 'mayo', 'koop', 1)), null);                          // the same quote time again: used
  const full = must(apply(bought, q(2, 'mayo', 'koop', 1)));
  assert.ok(Math.abs(beursUnits(full) - BEURS_SEC) < 1e-6);                            // the cap is for all goods together
  assert.equal(apply(full, q(3, 'kipcorn', 'koop', 1)), null);                         // full
  const sold = must(apply(bought, q(3, 'vet', 'verkoop', 1.2)));
  const paid = bought.beurs.vet[1], back = BEURS_SEC / 2 * 1.2 * beursSps(advance(bought, 3)) * (1 - BEURS_SPREAD); // at the production of the moment it's sold, without the beurs bonus
  assert.ok(Math.abs(sold.allTime / (advance(bought, 3).allTime + Math.max(0, back - paid)) - 1) < 1e-9);
  assert.deepEqual(sold.beurs, {});
  // more production, worth more: the same sale brings as much more as production went up
  const more = { ...bought, owned: { ...bought.owned, oma: 200 } }, grown = must(apply(more, q(3, 'vet', 'verkoop', 1.2)));
  assert.ok(Math.abs((grown.snacks - bought.snacks) / (sold.snacks - bought.snacks) / (beursSps(more) / beursSps(bought)) - 1) < 1e-3);
  assert.deepEqual(must(apply({ ...bought, allTime: DETOX_AT }, [5, 'detox'])).beurs, {});
  // a save from before: holdings in snacks become the same worth in seconds of production
  const old = { ...open, beurs: { mayo: [1000 * per, 900] } } as unknown as Save;
  delete (old as Partial<Save>).beursSec;
  const m = migrate(old);
  assert.ok(m.beursSec && Math.abs(m.beurs.mayo[0] - 1000) < 1e-9 && m.beurs.mayo[1] === 900);
});

test('markt: prices walk around 1 from the randomness alone; a hype or crash moves its good; the client sees the rumour only', () => {
  const R = localMarket, n0 = 100_000;
  const all = GOODS.flatMap((_, i) => Array.from({ length: 2000 }, (_, k) => marketPrice(R, i, n0 + k)));
  assert.ok(Math.min(...all) >= 0.2 && Math.max(...all) < 3.1);
  const calm = all.filter((p) => p > 0.4 && p < 1.6).length / all.length;
  assert.ok(calm > 0.9, `${calm} within 0.4-1.6`);
  // a different random number in the newest step changes the price: it can't be read off the past
  const other: MarketRandom = { step: (n) => (n === n0 ? GOODS.map(() => 0.49) : R.step(n)), slot: R.slot };
  assert.notEqual(marketPrice(other, 0, n0), marketPrice(R, 0, n0));
  // events: about one every 2 slots
  let events = 0;
  for (let slot = 0; slot < 400; slot++) {
    const ev = marketEvent(R, slot);
    if (!ev) continue;
    events++;
    const i = GOODS.indexOf(ev.good as (typeof GOODS)[number]), mid = Math.floor((ev.start + ev.end) / 2 / KOERS_MS);
    const flat: MarketRandom = { step: () => GOODS.map(() => 0), slot: R.slot };
    assert.ok(ev.kind === 'hype' ? marketPrice(flat, i, mid) > 1 + 0.8 * HYPE_X : marketPrice(flat, i, mid) < 1 - 0.8 * CRASH_X);
    assert.ok(Math.abs(marketPrice(flat, (i + 1) % GOODS.length, mid) - 1) < 1e-9);
    // marketAt shows it from HYPE_WARN before it starts, not earlier
    assert.equal(marketAt(flat, ev.start - HYPE_WARN - KOERS_MS).event, null);
    assert.deepEqual(marketAt(flat, ev.start - HYPE_WARN / 2).event, ev);
  }
  assert.ok(events > 150 && events < 250, `${events} events`);
  const m = marketAt(R, n0 * KOERS_MS);
  assert.ok(m.prices.length === GOODS.length && m.prices.every((p) => p.length === MARKET_STEPS + 1));
});

test('golden kroketten: burnt ones exist and can go wrong; Spits scales with the building; Vreetkoorts x666', () => {
  const effects = Array.from({ length: 2000 }, (_, n) => [burnt(5, n), goldenEffect(5, n)] as const);
  const share = effects.filter(([b]) => b).length / effects.length;
  assert.ok(share > 0.1 && share < 0.2, `burnt share ${share}`);
  assert.ok(effects.every(([b, g]) => b || !['maagpijn', 'brand', 'koorts'].includes(g)));    // only burnt ones go wrong (or wild)
  assert.ok(new Set(effects.map(([, g]) => g)).size === 10); // ketting and storm included
  const s = { ...newSave(0, 1), owned: { oma: 50 } };
  assert.equal(boostAt({ ...s, buffs: [{ k: 'spits', until: 10, x: 6 }, { k: 'vreet', until: 10 }] }, 5), 6 * 7);
  assert.equal(boostAt({ ...s, buffs: [{ k: 'koorts', until: 10 }, { k: 'maagpijn', until: 10 }] }, 5), KOORTS_X / 2);
  // A run through many golden kroketten never breaks the save.
  let x: Save = { ...newSave(0, 11), snacks: 1e9, allTime: 1e9, owned: { oma: 50, pan: 10 } };
  for (let i = 0; i < 60; i++) { x = must(apply(x, [x.goldenAt, 'gold', x.golden])); x = must(apply(x, [x.t + 500, 'tap', 3])); }
  assert.ok(Number.isFinite(x.snacks) && x.snacks >= 0 && x.caught === 60);
  assert.equal(goldMs({ ...s, ups: ['goud:1'] }), 2 * goldMs(s));
});

test('magen: perks need the one before them, spent stomachs keep their bonus', () => {
  const s = { ...newSave(0, 1), stomachs: 100, owned: { oma: 10 } };
  assert.equal(apply(s, [0, 'perk', 'kroket']), null);                                   // needs goud
  const p = must(apply(must(apply(s, [0, 'perk', 'goud'])), [0, 'perk', 'kroket']));
  assert.equal(sps(p), sps(s));
  assert.ok(PERKS.every(([, , need]) => !need || PERKS.some(([id]) => id === need)));
  const start = must(apply({ ...p, perks: [...p.perks, 'start'], stomachs: 0, allTime: 1e10 }, [0, 'detox']));
  assert.deepEqual(start.owned, { hand: 10, oma: 10 });
});

test('gelukskoekje: from LUCK_AT in the news for LUCK_MS, adds production up to FORTUNE_MAX', () => {
  let s = must(apply({ ...newSave(0, 1), allTime: LUCK_AT, owned: { oma: 10 } }, [0, 'hb']));
  assert.ok(s.luckAt > 0);
  assert.equal(apply(s, [s.luckAt - 1, 'geluk', 0]), null);
  const before = sps(s);
  s = must(apply(s, [s.luckAt, 'geluk', 0]));
  assert.deepEqual([s.fortunes, s.luckN], [1, 1]);
  assert.ok(Math.abs(sps(s) / before - 1.01) < 1e-9);
  assert.equal(advance(s, s.luckAt + LUCK_MS).luckN, 2);                                  // missed: the next one
  const full = must(apply({ ...s, fortunes: FORTUNE_MAX, t: s.luckAt, seen: s.luckAt }, [s.luckAt, 'geluk', 1]));
  assert.ok(full.fortunes === FORTUNE_MAX && full.snacks > s.snacks);
});

test('moestuin: buy seeds, plant them from stock, harvest; seeds open one by one; ripe uitjes and pepertjes help', () => {
  let s: Save = { ...newSave(0, 1), snacks: 1e12, allTime: TUIN_AT, owned: { oma: 100 }, molAt: 1e15 }; // moles far away
  const price = (id: string) => SEEDS.find((x) => x.id === id)!.cost * sps(s);
  assert.equal(apply(s, [0, 'plant', 0, 'pieper']), null);                                // no seed in stock
  assert.equal(apply(s, [0, 'zaad', 'ui', 1]), null);                                     // not open yet
  assert.equal(apply(s, [0, 'zaad', 'pieper', 0]), null);
  assert.equal(apply(s, [0, 'zaad', 'pieper', 100]), null);
  const had = s.snacks;
  s = must(apply(s, [0, 'zaad', 'pieper', 5]));
  assert.ok(Math.abs(had - s.snacks - 5 * price('pieper')) < 1e-3 && s.zaden.pieper === 5);
  assert.ok(canSeed(s, 'pieper') && canSeed(s, 'tarwe') && !canSeed(s, 'ui') && !canSeed(s, 'maanbloem'));
  const grow = SEEDS[1].grow;
  for (let i = 0; i < 3; i++) {
    s = must(apply(s, [s.t, 'plant', 0, 'pieper']));
    assert.equal(apply(s, [s.t, 'plant', 0, 'pieper']), null);                            // plot taken
    s = must(apply(s, [s.t + grow, 'oogst', 0]));
  }
  assert.ok(s.oogst.pieper === 3 && canSeed(s, 'ui'));
  assert.ok(s.zaden.pieper >= 2 && s.zaden.pieper <= 5);                                  // 5 bought, 3 planted, some came back
  const early = must(apply(must(apply(s, [s.t, 'plant', 1, 'pieper'])), [s.t + 1000, 'oogst', 1]));
  assert.equal(early.oogst.pieper, 3);                                                    // pulled out unripe: nothing
  const peper = { ...s, tuin: [['peper', 0], ...Array(PLOTS - 1).fill(null)] as Save['tuin'], t: 10 * 3600_000 };
  assert.equal(ripe(peper, 'peper'), 1);
  assert.ok(Math.abs(tapValue(peper) / tapValue({ ...peper, tuin: Array(PLOTS).fill(null) }) - 1.2) < 1e-9);
});

test('moestuin: harvests go into the Koelkast and seeds back, plots open with harvests, koolzaad fills the vet', () => {
  let s: Save = { ...newSave(0, 3), snacks: 1e12, allTime: KEUKEN_AT * 1e4, owned: { oma: 100 }, molAt: 1e15 };
  s = must(apply(s, [0, 'zaad', 'tarwe', 20]));
  assert.equal(plotsOpen(s), PLOTS_BASE);
  assert.equal(apply(s, [0, 'plant', PLOTS_BASE, 'tarwe']), null);                        // that plot isn't open yet
  const g = SEEDS.find((x) => x.id === 'tarwe')!;
  let back = 0;
  for (let k = 0; k < 20; k++) {
    const before = s.zaden.tarwe;
    s = must(apply(s, [s.t, 'plant', 0, 'tarwe']));
    s = must(apply(s, [s.t + g.grow, 'oogst', 0]));
    back += s.zaden.tarwe - (before - 1);
    if (k === 0) assert.equal(s.kast.filter((c) => c[0] === 'meel').length, 3);       // growing your own flour, in the Koelkast
  }
  assert.equal(s.kast.filter((c) => c[0] === 'meel').length, KAST_MAX);                  // 60 meel harvested, KAST_MAX of it fits
  assert.ok(back >= 4 && back <= 14, `${back} seeds back out of 20`);                     // about ZAAD_BACK
  assert.equal(plotsOpen(s), PLOTS_BASE + 2);                                             // 20 harvests: two more plots
  assert.equal(plotsOpen({ ...s, oogst: { tarwe: 1000 } }), PLOTS);
  s = { ...s, vet: 0, vetAt: s.t, oogst: { ...s.oogst, tarwe: 3 }, zaden: { ...s.zaden, koolzaad: 1 } };
  s = must(apply(s, [s.t, 'plant', 1, 'koolzaad']));
  s = must(apply(s, [s.t + SEEDS.find((x) => x.id === 'koolzaad')!.grow, 'oogst', 1]));
  assert.ok(vetAt(s) >= KOOLZAAD_VET);
  assert.equal(migrate({ ...newSave(0, 1), tuin: [null, null, null, null] }).tuin.length, PLOTS);  // an older save gets the new plots
});

test('uitdagingen: a run without taps or upgrades, its oorkonde at UITDAGING_DOEL', () => {
  const s0 = { ...newSave(0, 1), allTime: 1e10, stomachs: 21, snacks: 1e9, owned: { oma: 10 } };
  assert.equal(apply(s0, [0, 'detox', 'vliegen']), null);
  const s = must(apply(s0, [0, 'detox', 'geentik']));                                  // allowed without new stomachs
  assert.deepEqual([s.uitdaging, s.runAt, s.stomachs], ['geentik', 1e10, 21]);
  assert.equal(must(apply(s, [0, 'tap', 5])).snacks, 0);
  const done = must(apply({ ...s, allTime: 1e10 + UITDAGING_DOEL }, [1, 'hb']));
  assert.ok(done.ach.includes('uitdaging:geentik') && done.uitdaging === '');
  const noUp = must(apply(s0, [0, 'detox', 'geenup']));
  assert.equal(apply({ ...noUp, snacks: 1e9, owned: { oma: 1 } }, [0, 'up', 'oma:1']), null);
  assert.equal(CHALLENGES.length, 2);
});

test('sausjes and the Friday deadline', () => {
  const s = { ...newSave(0, 1), owned: { oma: 10 } };
  assert.ok(Math.abs(sps({ ...s, ups: ['smaak:joppie', 'smaak:kaas'] }) / sps(s) - (1 + 2 * SMAAK_BONUS)) < 1e-9);
  assert.ok(Math.abs(sps({ ...s, kampioen: 1 }) / sps(s) - 1.1) < 1e-9);
  const fri = Date.UTC(2026, 9, 30, 19), d = new Date(deadlineOf(fri + 3600_000));     // Friday 30 Oct 2026, 20:00 in NL
  assert.equal(deadlineOf(fri), fri);
  assert.equal(deadlineOf(fri - 1), fri - 7 * DAY_MS);
  assert.deepEqual([d.getUTCDay(), d.getUTCHours()], [5, 19]);
  assert.equal(BUILDINGS.length, 28);
});

test('groenteverse: from owning a portaal Nelson slips away now and then; tapping him back gives snacktrek, missing it costs nothing', () => {
  let s = must(apply({ ...newSave(1000, 3), snacks: 1e20, allTime: 1e12, owned: { portaal: 1, oma: 10 } }, [1000, 'hb']));
  const at = s.groenAt;
  assert.ok(at >= 1000 + 2 * 3600_000 && at <= 1000 + 4 * 3600_000);
  assert.ok(!inGroen(s) && inGroen(s, at) && !inGroen(s, at + GROEN_MS));
  const missed = advance(s, at + GROEN_MS);
  assert.ok(missed.groenN === 1 && missed.groenAt > at && missed.buffs.length === 0);
  for (let i = 0; i * 5 < GROEN_NEED; i++) s = must(apply(s, [at + i * 1000, 'tap', 5]));
  assert.ok(s.buffs.some((b) => b.k === 'trek') && s.groenN === 1 && s.ach.includes('geheim:groen'));
  assert.equal(boostAt(s), TREK_X);
  const { groenAt: _, ...old } = s;
  assert.equal(migrate(old as Save).groenAt, 0);                                         // an older save starts without one
});

test('snackroulette: pays by the number the worker drew, within the stake and spin limits; only a new best net result counts as eaten', () => {
  const s0 = { ...newSave(0, 3), allTime: GOK_AT, snacks: 1e9, owned: { pan: 100 } }, perSec = sps(s0);
  for (const [bet, stake, n] of [['rood', 10, 1], ['n0', 10, 1], ['n37', 10, 1], ['kroket', 0, 1], ['kroket', NaN, 1], ['kroket', perSec * GOK_MAX_SEC * 1.01, 1],
    ['kroket', 10, -1], ['kroket', 10, GOK_SLOTS], ['kroket', 10, 1.5]] as [string, number, number][]) {
    assert.equal(apply(s0, [0, 'gok', bet, stake, n, '']), null, `${bet} ${stake} ${n}`);
  }
  assert.equal(apply(s0, [0, 'gok', 'kroket', 10] as unknown as Action), null);            // no number: an old client
  assert.equal(apply({ ...s0, allTime: GOK_AT / 2 }, [0, 'gok', 'kroket', 10, 2, '']), null); // not open yet
  // payouts follow gokPays; the snacks change by stake x (pays - 1)
  let s = s0, best = 0;
  for (let i = 0; i < GOK_SPINS; i++) {
    const before = s, stake = 1000, n = (i * 7) % GOK_SLOTS, r = must(apply(s, [0, 'gok', 'frikandel', stake, n, '']));
    assert.equal(r.gokLast, n);
    assert.ok(Math.abs(r.snacks - before.snacks - stake * (gokPays('frikandel', n) - 1)) < 1e-6);
    // all-time grows only by what lifts the net result above its best
    assert.ok(Math.abs(r.allTime - before.allTime - Math.max(0, r.gokNet - best)) < 1e-6);
    best = Math.max(best, r.gokNet);
    s = r;
  }
  assert.ok(s.gokN === GOK_SPINS && s.gokUsed > 0);
  // GOK_SPINS a day, back the next day
  assert.equal(apply(s, [0, 'gok', 'kroket', 10, 2, '']), null);
  assert.ok(apply(s, [DAY_MS, 'gok', 'kroket', 10, 2, '']));
  // the day limit: GOK_DAY_SEC of production a day, back the next day
  const spent = { ...s0, gokDay: 0, gokUsed: GOK_DAY_SEC - 1 };
  assert.equal(apply(spent, [0, 'gok', 'kroket', perSec * 2, 2, '']), null);
  assert.ok(apply(spent, [DAY_MS, 'gok', 'kroket', perSec * 2, 2, '']));
  assert.deepEqual([gokPays('d2', 13), gokPays('d2', 25), gokPays('n7', 7), gokPays('kroket', 0), gokPays('frikandel', 0)], [3, 0, 36, 0, 0]);
});

test('beurs: what you hold raises production by BEURS_RENTE per hour of production held, and a round trip gains nothing', () => {
  const s = { ...newSave(0, 1), allTime: 1e9, snacks: 1e12, owned: { pan: 100 }, levels: { snackbar: 1 }, seen: 0 };
  const b = must(apply(s, q(1, 'mayo', 'koop', 1))), units = b.beurs.mayo[0];
  assert.ok(Math.abs(units - BEURS_SEC) < 1e-6);                                            // a full beurs: 12 hours
  assert.ok(Math.abs(beursBonus(b) - BEURS_RENTE * BEURS_SEC / 3600) < 1e-12);              // +12%
  assert.ok(Math.abs(sps(b) / sps(s) - (1 + beursBonus(b))) < 1e-9);
  const back = must(apply(b, q(2, 'mayo', 'verkoop', 1)));                                  // at the same price: the spread, both ways
  assert.ok(back.snacks < advance(s, 2).snacks && beursBonus(back) === 0);
});

test('beurs: sell part of a good; only the profit on that part is eaten', () => {
  const s = { ...newSave(0, 1), allTime: 1e9, snacks: 1e9, owned: { pan: 100 }, levels: { snackbar: 1 } };
  const b = must(apply(s, q(1, 'mayo', 'koop', 1, 0.5)));
  const [shares, paid] = b.beurs.mayo;
  assert.ok(Math.abs(advance(s, 1).snacks - b.snacks - paid) < 1e-6 && paid > 0);
  const half = must(apply(b, q(2, 'mayo', 'verkoop', 1, 0.5)));
  assert.ok(Math.abs(half.beurs.mayo[0] - shares / 2) < 1e-9 && Math.abs(half.beurs.mayo[1] - paid / 2) < 1e-6);
  assert.equal(apply(b, q(2, 'mayo', 'verkoop', 1, 1.5)), null);
  assert.equal(apply(b, q(2, 'mayo', 'verkoop', 1, 0)), null);
});

test('stomachs: full value up to STOMACH_FULL, then each worth STOMACH_DECAY of the one before', () => {
  assert.ok(Math.abs(stomachPct(10) - 0.5) < 1e-9);                   // +5% each
  assert.ok(Math.abs(stomachPct(1000) - 50) < 1e-9);
  assert.ok(Math.abs(stomachPct(1001) - 50.045) < 1e-9);              // the 1001st: +4.5%
  assert.ok(Math.abs(stomachPct(1002) - 50.0855) < 1e-9);             // then +4.05%
  assert.ok(stomachPct(1e9) < 50.45 + 1e-9 && stomachPct(1e9) > 50.44); // never more than +45% above the first 1000
  const s = { ...newSave(0, 1), owned: { oma: 10 } };
  assert.ok(Math.abs(sps({ ...s, stomachs: 1e8 }) / sps(s) - (1 + stomachPct(1e8))) < 1e-9);
});

test('reïncarnatie: a Leven per factor 10 above REINC_AT; resets stomachs too, keeps all-time; stomachs then count from there', () => {
  const s = { ...newSave(0, 1), allTime: REINC_AT * 120, stomachs: 5000, perks: ['start'], owned: { oma: 10 }, ach: ['snacks:2'] };
  assert.equal(levensFor(REINC_AT / 2), 0);
  assert.equal(levensFor(REINC_AT), 1);
  assert.equal(levensFor(REINC_AT * 120), 3);
  assert.equal(reincGain(s), 3);
  assert.equal(reincGain({ ...s, allTime: REINC_AT * 1e9 }), REINC_MAX); // 10 earned, 5 at once
  const r = must(apply(s, [0, 'reinc']));
  assert.deepEqual([r.levens, r.reincs, r.stomachs, r.perks, r.owned, r.allTime, r.reincAt], [3, 1, 0, [], {}, s.allTime, s.allTime]);
  assert.ok(r.ach.includes('reinc:1'));
  assert.equal(reincGain(r), 0);
  // the next one asks REINC_STEP times as much eaten in that life
  assert.equal(reincGain({ ...r, allTime: r.allTime + REINC_AT * REINC_STEP * 0.99 }), 0);
  assert.ok(reincGain({ ...r, allTime: r.allTime + REINC_AT * REINC_STEP }) >= 1);
  assert.equal(detoxGain(r), 0); // stomachs count from the reïncarnatie, not from the start
  assert.equal(detoxGain({ ...r, allTime: r.allTime + 1e12 }), stomachsFor(1e12));
  // Levens: more stomachs count in full, and they buy LIFE_PERKS
  assert.equal(stomachFull(r), STOMACH_FULL + 3 * REINC_FULL);
  assert.equal(apply(r, [0, 'lperk', 'karma']), null); // costs 5 Levens
  const r5 = { ...r, levens: 5, owned: { oma: 10 } }, k = must(apply(r5, [0, 'lperk', 'karma']));
  assert.equal(apply(k, [0, 'lperk', 'karma']), null);
  assert.ok(Math.abs(sps(k) / sps(r5) - (1 + KARMA_BONUS)) < 1e-9);
  assert.equal(apply(r, [0, 'lperk', 'nope']), null);
  // Oude maag keeps 10% of the stomachs, at most half the ones that count in full; Vroege vogel starts the run with buildings
  const o = must(apply({ ...s, levens: 0, lperks: ['oudemaag', 'vroeg'] }, [0, 'reinc']));
  assert.equal(o.stomachs, 500);
  const lots = must(apply({ ...s, stomachs: 1e9, levens: 0, lperks: ['oudemaag'] }, [0, 'reinc']));
  assert.equal(lots.stomachs, Math.floor(stomachFull({ ...s, levens: 0 }) / 2));
  assert.equal(o.owned.snackbar, VROEG_N);
});

test('snacktempel: placing a god costs a wissel (3 max, one back per hour), taking it off is free; slots weigh 100/50/25%', () => {
  const t0 = 1000; // the temple opens at the action's time; 0 means not open
  let s = must(apply({ ...newSave(t0, 1), allTime: GODEN_AT, owned: { oma: 10 } }, [t0, 'hb']));
  assert.equal(swapsAt(s), GOD_SWAPS);
  const base = sps(s);
  s = must(apply(s, [t0, 'god', 0, 'sint']));
  assert.ok(Math.abs(sps(s) / base - 1.15) < 1e-9);
  s = must(apply(s, [t0, 'god', 1, 'sint'])); // moves it: half strength now
  assert.deepEqual(s.goden, ['', 'sint', '']);
  assert.ok(Math.abs(sps(s) / base - 1.075) < 1e-9);
  s = must(apply(s, [t0, 'god', 2, 'mayo']));
  assert.equal(apply(s, [t0, 'god', 0, 'duivel']), null); // no wissels left
  assert.equal(apply(s, [t0, 'god', 0, 'nope']), null);
  assert.ok(apply(s, [t0, 'god', 2, ''])); // taking off is free
  assert.ok(apply(s, [t0 + GOD_SWAP_MS, 'god', 0, 'duivel'])); // one back after an hour
  assert.equal(apply({ ...newSave(0, 1) }, [0, 'god', 0, 'sint']), null); // not open yet
});

test('kroketketting pays 10x more each link and breaks; kroketstorm pays per tapped kroket, up to STORM_MAX', () => {
  // find a seed whose first golden is a chain
  let seed = 1;
  while (goldenEffect(seed, 0) !== 'ketting' || burnt(seed, 0)) seed++;
  let s: Save = { ...newSave(0, seed), snacks: 1e12, allTime: 1e12, owned: { oma: 100 } };
  const per = sps(s), before = advance(s, s.goldenAt).snacks;
  s = must(apply(s, [s.goldenAt, 'gold', 0]));
  assert.ok(Math.abs(s.snacks - before - (per * CHAIN_BASE + 13)) < 1e-3);
  let links = 1;
  while (s.chain > 0) { assert.equal(nextGolden(s), 'ketting'); s = must(apply(s, [s.goldenAt, 'gold', s.golden])); links++; }
  assert.equal(s.rec.ketting, links);
  // storm
  let t = 1;
  while (goldenEffect(t, 0) !== 'storm' || burnt(t, 0)) t++;
  let st: Save = { ...newSave(0, t), snacks: 1, allTime: 1e9, owned: { oma: 100 } };
  st = must(apply(st, [st.goldenAt, 'gold', 0]));
  assert.ok(active(st, 'storm'));
  for (let i = 0; i < STORM_MAX; i++) st = must(apply(st, [st.t + 100, 'storm']));
  assert.equal(apply(st, [st.t + 100, 'storm']), null);
  assert.equal(apply({ ...st, buffs: [] }, [st.t, 'storm']), null);
});

test('beestjes: the wasbeer pays when chased off, steals when not; the kat purrs until you tap wildly; moles and the ufo', () => {
  const t0 = 1000, base = { ...newSave(t0, 1), snacks: 1e9, allTime: 1e9, owned: { oma: 100, satelliet: 1 } };
  let s = must(apply(base, [t0, 'hb']));
  assert.ok(s.wasAt > t0 && s.katAt > t0 && s.molAt > t0 && s.ufoAt > t0);
  // wasbeer: WAS_HITS taps send him off with a reward
  let w = must(apply(s, [s.wasAt, 'hb']));
  const before = w.snacks;
  for (let i = 0; i < WAS_HITS; i++) w = must(apply(w, [w.t, 'wasbeer']));
  assert.ok(w.snacks > before && w.rec.wasbeer === 1 && !wasHere(w));
  assert.equal(apply(w, [w.t, 'wasbeer']), null);
  // not chased while you're there: he steals; while you're away: nothing
  const seen = must(apply(s, [s.wasAt + 1000, 'hb'])), after = advance(seen, s.wasAt + WAS_MS + 1);
  assert.ok((after.rec.gestolen ?? 0) > 0);
  const away = advance(s, s.wasAt + WAS_MS + 1);
  assert.equal(away.rec.gestolen ?? 0, s.wasAt > t0 + AWAY_MS ? 0 : away.rec.gestolen);
  // kat: +KAT_BONUS while he's there, gone after a wild tap action
  const k = must(apply({ ...s, wasAt: 0, molAt: 0, ufoAt: 0, gullAt: 0 }, [s.katAt, 'hb'])); // just the kat
  assert.ok(katHere(k) && Math.abs(rate(k) / sps(k) - (1 + KAT_BONUS)) < 1e-9);
  const calm = must(apply(k, [k.t + 1000, 'tap', KAT_CALM])), wild = must(apply(k, [k.t + 1000, 'tap', KAT_CALM + 1]));
  assert.ok(katHere(calm) && !katHere(wild));
  // moles: up to MOL_N hits pay; ufo: UFO_HITS taps pay and drop a ruimtefrikandel
  let m = must(apply({ ...s, wasAt: 0, katAt: 0 }, [s.molAt, 'hb']));
  for (let i = 0; i < MOL_N; i++) m = must(apply(m, [m.t, 'mol']));
  assert.equal(m.rec.mol, 1);
  let u = must(apply({ ...s, wasAt: 0, katAt: 0, molAt: 0, allTime: 1e12 }, [s.ufoAt, 'hb']));
  for (let i = 0; i < UFO_HITS; i++) u = must(apply(u, [u.t, 'ufo']));
  assert.equal(u.rec.ufo, 1);
  assert.ok(u.kast.some((c) => c?.[0] === 'ruimtestof'));
  // a ufo you don't shoot (while there) beams up your cheapest building
  const seenU = must(apply({ ...s, wasAt: 0, katAt: 0, molAt: 0 }, [s.ufoAt + 1000, 'hb'])), gone = advance(seenU, s.ufoAt + UFO_MS + 1);
  assert.equal(gone.owned.oma, 100 - UFO_TAKE);
});

test('frituurtempel: heilig vet per reïncarnatie, the boom in order, zegeningen from geloof, relikwieën found and placed', () => {
  // Heilig vet: 1 + HEILIG_PER_10 per factor 10 eaten above REINC_AT, no cap
  const life = { ...newSave(0, 4), allTime: REINC_AT * 1e3, reincAt: 0 };
  assert.equal(heiligGain(life), 1 + 3 * HEILIG_PER_10);
  assert.equal(heiligGain({ ...life, allTime: REINC_AT / 2 }), 0);
  const born = must(apply({ ...life, levens: 0 }, [1, 'reinc']));
  assert.deepEqual([born.heilig, born.reincs, geloofAt(born, 1)], [1 + 3 * HEILIG_PER_10, 1, GELOOF_MAX / 2]);
  // the boom: a node needs the one before it in its branch, and enough heilig vet
  assert.equal(apply(born, [2, 'heilig', 'p2']), null);
  const p1 = must(apply({ ...born, heilig: 6 }, [2, 'heilig', 'p1']));
  assert.ok(Math.abs(sps({ ...p1, owned: { oma: 10 } }) / sps({ ...born, owned: { oma: 10 } }) - 1.5) < 1e-9);
  assert.equal(apply(p1, [2, 'heilig', 'p2']), null);                                     // the second row opens at the second reïncarnatie
  const p2 = must(apply({ ...p1, reincs: 5 }, [2, 'heilig', 'p2']));
  assert.equal(apply(p2, [2, 'heilig', 'p3']), null);                                     // 6 > 6 - 1 - 3
  assert.equal(freeHeilig(p2), 2);
  // zegeningen: cost geloof, which fills by one every GELOOF_MS; the Vette zegen goes wrong about one in five times
  const s = { ...p2, owned: { oma: 100 }, snacks: 1e6, geloof: 0, geloofAt: 0, goldenAt: 1e12 };
  assert.equal(apply(s, [GELOOF_MS * 39, 'zegen', 'vet']), null);
  assert.equal(apply({ ...s, reincs: 2 }, [GELOOF_MS * 100, 'zegen', 'goud']), null);    // Gouden regen opens at the third reïncarnatie
  let ok = 0, mis = 0, x = s;
  for (let i = 0; i < 200; i++) {
    const t = GELOOF_MS * 100 * (i + 1), r = must(apply(x, [t, 'zegen', 'vet']));
    if ((r.rec.zegenmis ?? 0) > (x.rec.zegenmis ?? 0)) { mis++; assert.ok(active(r, 'maagpijn', t)); } else { ok++; assert.ok(active(r, 'zegen', t)); }
    x = { ...r, buffs: [] };
  }
  assert.ok(mis > 10 && mis < 60 && ok + mis === 200, `${mis} mislukt`);
  const gold = apply(s, [GELOOF_MS * 100, 'zegen', 'goud']);
  assert.ok(gold && (gold.rec.zegenmis || gold.goldenAt === GELOOF_MS * 100));
  assert.equal(apply({ ...s, goldenAt: GELOOF_MS * 100 - 1000 }, [GELOOF_MS * 100, 'zegen', 'goud']), null); // one is already there
  assert.equal(apply({ ...s, reincs: 0 }, [GELOOF_MS * 100, 'zegen', 'vet']), null);       // closed before the first reïncarnatie
  // going wrong costs something of its own: the garden starts over, an hour's wonder becomes 15 min gone, running effects end
  const five = { ...s, reincs: 5, tuin: [['pieper', 0], ...Array(PLOTS - 1).fill(null)] as Save['tuin'], buffs: [{ k: 'vreet' as const, until: 1e15 }] };
  const wrong = (id: string, from: Save) => {
    for (let i = 0; i < 400; i++) { const r = must(apply({ ...from, zegenN: i }, [GELOOF_MS * 100, 'zegen', id])); if (r.rec.zegenmis) return r; }
    throw new Error(`${id} never went wrong`);
  };
  assert.deepEqual(wrong('groei', five).tuin[0], ['pieper', GELOOF_MS * 100]);              // still there, just sown again
  assert.ok(wrong('wonder', five).snacks < must(apply(five, [GELOOF_MS * 100, 'hb'])).snacks);
  assert.ok(!active(wrong('tijd', five), 'vreet', GELOOF_MS * 100));
  assert.ok(active(wrong('mirakel', five), 'maagpijn', GELOOF_MS * 100 + 9 * 60_000));      // ten minutes of maagpijn
  // Hoogmoed: twice as strong, HOOGMOED_MIS times as often wrong
  let proud = 0;
  for (let i = 0; i < 200; i++) {
    const r = must(apply({ ...five, tree: ['z4'], zegenN: i }, [GELOOF_MS * 100, 'zegen', 'vet']));
    if (r.rec.zegenmis) proud++; else assert.equal(r.buffs.find((b) => b.k === 'zegen')?.x, 30);
  }
  assert.ok(proud > 25 && proud < 70, `${proud} mislukt met Hoogmoed`);                   // about 0.15 x 1.5 of 200
  // relikwieën: found from golden kroketten after the first reïncarnatie, about one in RELIC_ODDS
  let g = { ...p2, goldenAt: 0, owned: { oma: 10 } };
  for (let i = 0; i < 2000 && g.relics.length < RELICS.length; i++) g = must(apply({ ...g, goldenAt: 0, buffs: [], chain: 0 }, [3 + i, 'gold', g.golden]));
  assert.ok(g.relics.length >= 5 && new Set(g.relics).size === g.relics.length, `${g.relics.length} relikwieën`);
  const placed = must(apply(g, [5000, 'relic', 0, g.relics[0]]));
  assert.equal(placed.altaar[0], g.relics[0]);
  assert.equal(apply(placed, [5000, 'relic', 1, g.relics[0]]), null);                    // already on an altar
  assert.equal(apply(placed, [5000, 'relic', 3, g.relics[1]]), null);                    // no such altar
  assert.equal(apply({ ...placed, relics: [] }, [5000, 'relic', 1, 'pan']), null);       // not found
  assert.equal(must(apply(placed, [5000, 'relic', 0, ''])).altaar[0], '');
});

test('zonden: each one strong, each one with a catch', () => {
  const s = { ...newSave(0, 1), owned: { oma: 100 }, stomachs: 2000, reincs: 5 };
  const with_ = (z: string) => ({ ...s, tree: [z] });
  assert.ok(Math.abs(sps(with_('z1')) / sps(s) - 2) < 1e-9);
  assert.equal(gullEat(with_('z1')), 2 * GULL_EAT);
  assert.ok(Math.abs(tapValue(with_('z3')) / tapValue(s) - 0.5) < 1e-9);
  const magen = (x: Save) => sps(x) / sps({ ...x, stomachs: 0 }) - 1;
  assert.ok(Math.abs(magen(with_('z5')) / magen(s) - 0.5) < 1e-9);                          // stomachs count half
  assert.ok(Math.abs(sps({ ...with_('z5'), stomachs: 0 }) / sps({ ...s, stomachs: 0 }) - 4) < 1e-9);
});

test('terugnemen: perks, life perks and heilig vet nodes come back, unless something you have needs them; space buildings 30% dearer each', () => {
  const s = { ...newSave(0, 1), stomachs: 100, levens: 5, heilig: 50, reincs: 5, perks: ['goud', 'kroket', 'tik'], lperks: ['karma'], tree: ['p1', 'p2'] };
  assert.equal(apply(s, [1, 'terug', 'perk', 'goud']), null);                                // kroket needs it
  const k = must(apply(s, [1, 'terug', 'perk', 'kroket']));
  assert.deepEqual(k.perks, ['goud', 'tik']);
  assert.equal(freeStomachs(k), freeStomachs(s) + PERKS.find(([id]) => id === 'kroket')![1]);
  assert.ok(must(apply(k, [1, 'terug', 'perk', 'goud'])).perks.length === 1);
  assert.equal(apply(s, [1, 'terug', 'perk', 'menu']), null);                               // not bought
  assert.equal(freeLevens(must(apply(s, [1, 'terug', 'lperk', 'karma']))), 5);
  assert.equal(apply(s, [1, 'terug', 'heilig', 'p1']), null);                                // p2 needs it
  assert.equal(freeHeilig(must(apply(s, [1, 'terug', 'heilig', 'p2']))), 50 - 1);
  assert.equal(apply(s, [1, 'terug', 'stomach', 'goud'] as unknown as Action), null);
  const sat = BUILDINGS.find((b) => b.id === 'satelliet')!, kloon = BUILDINGS.find((b) => b.id === 'kloon')!;
  assert.ok(Math.abs(cost(sat, 1) / cost(sat, 0) - SPACE_GROWTH) < 1e-9 && Math.abs(cost(kloon, 1) / cost(kloon, 0) - GROWTH) < 1e-9);
  assert.ok(Math.abs(cost(sat, 0, 3) / (cost(sat, 0) + cost(sat, 1) + cost(sat, 2)) - 1) < 1e-12);
});

test('seizoen: the same bonus for everyone who took part, a new season starts from nothing and keeps only the bonus', () => {
  assert.equal(seasonOf(SEIZOEN_END - 1), 0);
  assert.equal(seasonOf(SEIZOEN_END), 1);
  assert.equal(seasonEnd(1), Date.UTC(2026, 10, 29, 19));                        // a season is a month: to the last Sunday of November
  assert.equal(seasonOf(seasonEnd(1)), 2);
  const old = { ...newSave(0, 5), allTime: 1e9, snacks: 7, owned: { oma: 50 }, ach: ['x'], stomachs: 3 };
  const next = nextSeason(old, SEIZOEN_END, 9, 2);
  assert.equal(next.seizoen, 1);
  assert.equal(next.erfRang, 2);
  assert.equal(next.allTime, 0);
  assert.deepEqual(next.owned, {});
  assert.equal(next.t, SEIZOEN_END);
  assert.equal(next.erfenis, SEIZOEN_BASE);
  for (const rank of [1, 5, 100, null]) assert.equal(nextSeason(old, SEIZOEN_END, 9, rank).erfenis, SEIZOEN_BASE); // first or last: the same
  assert.equal(nextSeason({ ...old, allTime: SEIZOEN_MIN - 1 }, SEIZOEN_END, 9, 1).erfenis, 0);                     // didn't really take part
  const plain = { ...newSave(SEIZOEN_END, 9), owned: { oma: 10 } };
  assert.ok(Math.abs(sps({ ...plain, erfenis: 0.2 }) / sps(plain) - 1.2) < 1e-9);
  assert.equal(nextSeason({ ...old, allTime: 10 }, SEIZOEN_END, 9, 1).erfenis, 0);
  assert.equal(nextSeason({ ...old, kampioen: 1 }, SEIZOEN_END, 9, 2).kampioen, 1);   // the Friday crown runs until next Friday, wipe or not
});

test('seizoen: every season ends on the last Sunday of a month at 20:00 Dutch time, summer time too', () => {
  const nl = (ms: number) => new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Amsterdam', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(ms);
  for (let n = 0; n < 40; n++) {                                                  // three years, past every clock change
    const end = seasonEnd(n), weeks = Math.round((seasonEnd(n + 1) - end) / (7 * DAY_MS));
    assert.equal(nl(end), 'Sun 20:00', `season ${n}`);
    if (n) assert.ok(new Date(end + 7 * DAY_MS).getUTCMonth() !== new Date(end).getUTCMonth(), `season ${n}: the month's last Sunday`);
    assert.ok(weeks === 4 || weeks === 5, `season ${n + 1}: ${weeks} weeks`);
    assert.equal(seasonOf(end - 1), n);
    assert.equal(seasonOf(end), n + 1);
  }
  assert.equal(seasonEnd(5), Date.UTC(2027, 2, 28, 18));                          // the day the clocks go forward
  assert.equal(seasonEnd(12), Date.UTC(2027, 9, 31, 19));                         // the day they go back
});

test('beurs: what everyone buys moves the next price, within bounds, and fades', () => {
  const calm = localMarket, i = 3, n = 5000;
  const up: MarketRandom = { ...calm, demand: () => GOODS.map(() => demandFactor(1e6)) };
  const down: MarketRandom = { ...calm, demand: () => GOODS.map(() => demandFactor(-1e6)) };
  const base = marketPrice(calm, i, n);
  assert.ok(Math.abs(marketPrice(up, i, n) / base - (1 + DEMAND_X)) < 1e-9);          // piles of buying: at most +10%
  assert.ok(Math.abs(marketPrice(down, i, n) / base - (1 - DEMAND_X)) < 1e-9);        // piles of selling: at most -10%
  assert.equal(demandFactor(0), 1);
  assert.ok(demandFactor(1) > 1 && demandFactor(1) < demandFactor(2));                // more buying, higher
  assert.ok(Math.abs(DEMAND_DECAY ** 12 - 0.5) < 1e-9);                               // half gone after 2 hours (12 steps)
  assert.equal(marketPrice({ ...calm, demand: () => undefined }, i, n), base);        // a step without a factor: as before
});

test('seizoen: the top five get a medal that survives later seasons; the last hour brings golden kroketten twice as fast', () => {
  const old = { ...newSave(0, 5), allTime: 1e9 };
  const s1 = nextSeason(old, SEIZOEN_END, 9, 3);
  assert.deepEqual(s1.medals, ['0:3']);
  assert.equal(nextSeason(old, SEIZOEN_END, 9, MEDAL_TOP + 1).medals.length, 0);
  assert.equal(nextSeason(old, SEIZOEN_END, 9, null).medals.length, 0);          // season not ranked: base bonus, no medal
  assert.equal(nextSeason(old, SEIZOEN_END, 9, null).erfenis, SEIZOEN_BASE);
  assert.equal(nextSeason({ ...old, allTime: 10 }, SEIZOEN_END, 9, 1).medals.length, 0); // didn't take part
  const keep = nextSeason({ ...old, ach: ['a', 'b'], rec: { tap: 5 } }, SEIZOEN_END, 9, 1);
  assert.deepEqual([keep.ach, keep.rec], [['a', 'b'], { tap: 5 }]);                       // oorkondes and records survive, the rest doesn't
  const s2 = nextSeason({ ...s1, allTime: 1e9 }, seasonEnd(1), 9, 1);
  assert.deepEqual(s2.medals, ['0:3', '1:1']);
  assert.equal(bestMedal(s2), 1);
  assert.equal(bestMedal(newSave(0, 1)), 0);
  assert.ok(inFinale(SEIZOEN_END - FINALE_MS) && !inFinale(SEIZOEN_END - FINALE_MS - 1) && !inFinale(SEIZOEN_END));
  // a golden kroket that ends inside the last hour is followed by one in about half the time
  const base = { ...newSave(0, 7), goldenAt: 0 };
  const late = (t: number) => advance({ ...base, t, goldenAt: t - 20_000, seen: t, seizoen: 0 }, t + 1000).goldenAt - (t - 20_000);
  assert.ok(late(SEIZOEN_END - FINALE_MS + 60_000) < 0.55 * late(SEIZOEN_END - 3 * FINALE_MS));
});

test('oud & nieuw: 28 december to 1 january Dutch time, oliebollen on sale, more golden kroketten', () => {
  const nl = (y: number, m: number, d: number, h = 0) => Date.UTC(y, m, d, h) - 3600_000; // Dutch winter time
  assert.deepEqual(oudNieuwSpan(nl(2026, 11, 30)), [nl(2026, 11, 28), nl(2027, 0, 2)]);
  assert.deepEqual(oudNieuwSpan(nl(2027, 0, 1, 12)), [nl(2026, 11, 28), nl(2027, 0, 2)]);
  assert.ok(!inOudNieuw(nl(2026, 11, 28) - 1) && inOudNieuw(nl(2026, 11, 28)) && inOudNieuw(nl(2027, 0, 2) - 1) && !inOudNieuw(nl(2027, 0, 2)));
  assert.ok(!inOudNieuw(nl(2027, 6, 1)) && inOudNieuw(nl(2030, 11, 31, 22)));
  assert.ok(!inKnal(nl(2027, 0, 1) - 1) && inKnal(nl(2027, 0, 1)) && inKnal(nl(2027, 0, 1) + KNAL_MS - 1) && !inKnal(nl(2027, 0, 1) + KNAL_MS));
  // the treats: on sale during the event only, and each adds ONW_BONUS production for the run
  const t = nl(2026, 11, 29), rich = { ...newSave(t, 1), allTime: 1e20, snacks: 1e20, owned: { oma: 10 } };
  const all = OUDJAAR.reduce((x, id) => must(apply(x, [t, 'up', `oud:${id}`])), rich);
  assert.ok(Math.abs(sps(all) / sps(rich) - (1 + OUDJAAR.length * ONW_BONUS)) < 1e-9);
  const later = { ...rich, t: nl(2027, 0, 3) };
  assert.equal(apply(later, [later.t, 'up', 'oud:oliebol']), null);
  assert.equal(apply({ ...rich, allTime: OUDJAAR_COST[1] / 2 - 1 }, [t, 'up', 'oud:appelflap']), null);
  // golden kroketten: sooner during the event, sooner still in the first half hour of the year
  const base = { ...newSave(0, 7), goldenAt: 0 };
  const gap = (at: number) => advance({ ...base, t: at, goldenAt: at - 20_000, seen: at }, at + 1000).goldenAt - (at - 20_000) - goldMs(base); // the next one waits for this one to go
  assert.ok(!inOudNieuw(SEIZOEN_END - DAY_MS * 300) && !inOudNieuw(0)); // none before the first season (the simulations start at 0)
  assert.ok(Math.abs(gap(nl(2026, 11, 29)) / gap(nl(2026, 10, 29)) - 0.75) < 1e-9);
  assert.ok(Math.abs(gap(nl(2027, 0, 1) + 60_000) / gap(nl(2026, 10, 29)) - 0.25) < 1e-9);
});

test('failliet: one good a day, a different one each day, its price falls and holders are written off the day after', () => {
  const R = localMarket, days = Array.from({ length: 200 }, (_, k) => FLOP_FROM_DAY + k);
  assert.equal(flopAt(R, (FLOP_FROM_DAY - 1) * DAY_MS), null);
  const fl = days.map((d) => flopAt(R, d * DAY_MS)!);
  assert.ok(fl.every((f, k) => f && f.at >= days[k] * DAY_MS && f.at < (days[k] + 1) * DAY_MS && f.at % KOERS_MS === 0));
  assert.ok(fl.filter((f, k) => k > 0 && f.good !== fl[k - 1].good).length >= 190);   // nearly always another snack than yesterday
  assert.equal(new Set(fl.map((f) => f.good)).size, GOODS.length);                    // and every good gets its turn
  assert.equal(flopOf(undefined, undefined, FLOP_FROM_DAY), null);
  const f = fl[5], step = f.at / KOERS_MS;
  assert.ok(marketPrice(R, f.good, step) < 0.35 && marketPrice(R, f.good, step + 5) < 0.35);
  assert.ok(FAIL_X * 3.1 < 0.35);                                                     // even a hype on top stays a crash
  const calm = marketPrice(R, f.good, days[6] * DAY_MS / KOERS_MS + 30);              // the next day it's back to an ordinary price (unless it flops again)
  assert.ok(fl[6].good === f.good || calm > 0.3);

  // the write-off: from midnight after the flop day, the next beurs action loses what you held of that good
  const D = FLOP_FROM_DAY + 3, end = (D + 1) * DAY_MS;
  const base = { ...newSave(D * DAY_MS, 9), snacks: 1e12, allTime: 1e12, owned: { oma: 100, snackbar: 1 }, levels: { snackbar: 1 } };
  const held = { ...base, beurs: { kroket: [10, 100, 10] as [number, number, number], mayo: [5, 50, 5] as [number, number, number] }, flops: [`kroket:${D}`] };
  assert.deepEqual(deadGoods(held, end - 1), []);
  assert.deepEqual(deadGoods(held, end), ['kroket']);
  const sellLate = must(apply(held, q(end - 10, 'kroket', 'verkoop', 0.08)));         // salvage on the day itself, at the crash price
  assert.equal(sellLate.beurs.kroket, undefined);
  assert.equal(apply(held, q(end + 10, 'kroket', 'verkoop', 1)), null);               // after: nothing left to sell
  const next = must(apply(held, q(end + 10, 'kroket', 'koop', 1, 0.5)));              // the new snack can be bought; the old one is gone
  assert.ok(Math.abs(next.beurs.kroket[2] / next.beurs.kroket[0] - 1) < 1e-9);                 // only the new buy at price 1: the old 10 units aren't in it
  assert.ok(next.beurs.mayo[0] === 5 && next.flops.length === 0);
  assert.equal(must(apply(held, q(end + 10, 'mayo', 'verkoop', 1))).beurs.kroket, undefined); // any trade writes it off
});

test('keuken: things you do drop ingredients in the Koelkast; the Winkel sells them for production time', () => {
  const k = (x: Partial<Save>) => ({ ...newSave(0, 1), allTime: KEUKEN_AT, snacks: 1e9, owned: { pan: 10 }, ...x });
  const tapped = must(apply(k({ taps: KEUKEN_TAPS - 1 }), [0, 'tap', 2]));
  assert.deepEqual(tapped.kast[0], ['meel', 1]);
  assert.equal(must(apply(k({ taps: KEUKEN_TAPS - 1, allTime: 0 }), [0, 'tap', 2])).kast.length, 0); // not before the Keuken opens
  const meel = (n: number) => Array.from({ length: n }, () => ['meel', 1] as [string, number]);
  assert.equal(must(apply(k({ taps: KEUKEN_TAPS - 1, kast: meel(KAST_MAX - 1) }), [0, 'tap', 2])).kast.length, KAST_MAX); // any number of kinds...
  assert.equal(must(apply(k({ taps: KEUKEN_TAPS - 1, kast: meel(KAST_MAX) }), [0, 'tap', 2])).kast.length, KAST_MAX);     // ...but KAST_MAX of each
  const s = k({});
  const bought = must(apply(s, [0, 'koop', 'gehakt']));
  assert.deepEqual(bought.kast[0], ['gehakt', 1]);
  assert.ok(Math.abs(s.snacks - bought.snacks - ALTIJD.find(([id]) => id === 'gehakt')![1] * sps(s)) < 1e-6);
  assert.equal(apply(s, [0, 'koop', 'shoarma']), null);                                   // rotating: not at Koksniveau 1
  const lvl2 = { ...s, kook: 10 }, offers = winkelAanbod(lvl2, 0);
  assert.equal(offers.length, WINKEL_N);
  assert.ok(must(apply(lvl2, [0, 'koop', offers[0][0]])).kast[0]);
  assert.deepEqual(winkelAanbod(lvl2, 1000), offers);                                      // the same all slot long
  const full = { ...s, kast: [...meel(KAST_MAX), ...Array.from({ length: KAST_MAX }, (): Cell => ['kip', 1])] };
  assert.equal(must(apply(full, [0, 'koop', 'gehakt'])).kast.length, 2 * KAST_MAX + 1);  // room for another kind
  assert.equal(apply(full, [0, 'koop', 'meel']), null);                                   // not a 21st meel
});

test('keuken: a group laid touching on the Aanrecht that makes a recipe is cooked and eaten for a buff; anything else is a mislukte bak', () => {
  const at = (...ids: string[]) => ids.map((id): Cell => [id, 1]);
  const row = (n: number) => Array.from({ length: n }, (_, i): [number, number] => [i, i]); // items 0..n-1 in a row on the Aanrecht
  const k = (kast: Cell[], x: Partial<Save> = {}) => ({ ...newSave(0, 1), allTime: KEUKEN_AT, snacks: 1e9, owned: { pan: 10 }, vet: 100, vetAt: 1, kast, ...x });
  const s = k(at('gehakt', 'meel', 'mayo', 'ui'));
  // cooked, it waits on Nelson's plate; eaten ('eet'), it works
  const plated = must(apply(s, [1, 'kook', row(2)]));
  assert.deepEqual([plated.bord.map((p) => p.r), dishX(plated, 'prod')], [['frikandel'], 0]);
  const eat = (x: Save, t: number) => must(apply(must(apply(x, [t, 'kook', row(x.kast.length)])), [t, 'eet', 0]));
  const one = must(apply(plated, [1, 'eet', 0]));
  assert.equal(one.bord.length, 0);
  assert.equal(apply(one, [1, 'eet', 0]), null);                                          // nothing left on it
  assert.deepEqual([one.known, one.kook, one.kast.map(([id]) => id)], [['frikandel'], TIERS[0][2], ['mayo', 'ui']]);
  assert.ok(Math.abs(dishX(one, 'prod') - STRENGTH.prod[0]) < 1e-6 && Math.abs(one.vet - (100 - TIERS[0][1])) < 1e-9);
  assert.ok(Math.abs(boostAt(one) - (1 + STRENGTH.prod[0])) < 1e-6);
  // a sauce in its slot adds its own effect at half strength, an uitje makes it last half as long again
  const sauced = eat(s, 1);
  assert.ok(Math.abs(dishX(sauced, 'prod') - 1.5 * STRENGTH.prod[0]) < 1e-6);
  assert.equal(sauced.buffs.find((b) => b.k === 'k_prod')!.until, 1 + TIERS[0][3] * 1.5);
  assert.equal(apply(s, [1, 'kook', [[0, 0], [1, 2]]]), null);                            // not touching
  assert.equal(apply(s, [1, 'kook', [[0, 0], [0, 1]]]), null);                            // one item twice
  assert.equal(apply(s, [1, 'kook', [[0, 0], [1, 0]]]), null);                            // one place twice
  assert.equal(apply(s, [1, 'kook', [[0, 24], [1, 25]]]), null);                          // off the Aanrecht
  assert.equal(apply(s, [1, 'kook', [[0, 0], [9, 1]]]), null);                            // not in the Koelkast
  assert.equal(apply(k(at('ragout', 'paneermeel', 'mosterd')), [1, 'kook', row(3)]), null); // Bitterballen: Koksniveau 3
  assert.ok(apply(k(at('ragout', 'paneermeel', 'mosterd'), { kook: 35 }), [1, 'kook', row(3)]));
  assert.equal(apply(k(at('gehakt', 'meel'), { vet: 5 }), [1, 'kook', row(2)]), null);   // not enough vet
  // a mislukte bak: the ingredients are gone, a kookpunt, and it counts
  const bad = must(apply(k(at('meel', 'meel')), [1, 'kook', row(2)]));
  assert.deepEqual([bad.kast, bad.known, bad.kook, bad.rec.mislukt, bad.vet], [[], [], 1, 1, 100 - MISLUKT_VET]);
  // one dish per kind: a new one replaces the one running, with everything it did (here the sauce's extra productie)
  const again = eat({ ...sauced, kast: at('gehakt', 'meel') }, 60_000);
  assert.equal(again.buffs.filter((b) => b.k === 'k_prod').length, 1);
  assert.equal(again.buffs.find((b) => b.k === 'k_prod')!.until, 60_000 + TIERS[0][3]);
  assert.ok(Math.abs(dishX(again, 'prod') - STRENGTH.prod[0]) < 1e-3);             // a minute less fresh
  // dishes of another kind run beside it and add up, up to the CAP; its side effects go with it
  const poppers = eat({ ...again, kast: at('peper', 'kaas') }, 60_000);
  assert.deepEqual(dishesAt(poppers).map((b) => [b.k, b.d]), [['k_prod', 'frikandel'], ['k_tik', 'poppers']]);
  assert.ok(dishX(poppers, 'tik') > 0 && dishX(poppers, 'prod') === dishX(again, 'prod'));
  // gangenmenu: a third kind within GANG_MS (kibbeling: meeuwen) makes everything x1.5 for GANG_LEN
  assert.ok(!active(poppers, 'gang'));
  const drie = eat({ ...poppers, kast: at('vis', 'meel') }, 120_000);
  assert.deepEqual([gangAt(drie, 120_000).length, drie.buffs.find((b) => b.k === 'gang')?.x], [3, 1 + 2 * GANG_STEP]);
  assert.ok(Math.abs(boostAt(drie, 120_000) / boostAt(poppers, 120_000) - (1 + 2 * GANG_STEP) * (1 + dishX(drie, 'prod')) / (1 + dishX(poppers, 'prod'))) < 1e-9);
  assert.ok(!active(drie, 'gang', 120_000 + GANG_LEN));
  const laat = eat({ ...poppers, kast: at('vis', 'meel') }, 1 + GANG_MS + 60_000);   // the frikandel is too long ago
  assert.ok(!laat.buffs.some((b) => b.k === 'gang'));
  // the plate holds BORD_MAX dishes for BORD_MS: then full, and what's left spoils
  let full = k(at(...Array(BORD_MAX + 1).fill(['gehakt', 'meel']).flat()));
  for (let i = 0; i < BORD_MAX; i++) full = must(apply(full, [1, 'kook', [[0, 0], [1, 1]]]));
  assert.equal(apply({ ...full, vet: 100, vetAt: 1 }, [1, 'kook', [[0, 0], [1, 1]]]), null);
  assert.equal(advance(full, 1 + BORD_MS).bord.length, 0);
  assert.equal(apply(full, [1 + BORD_MS, 'eet', 0]), null);
  // a save from before (a dish buff with only x) still counts
  assert.equal(dishX({ ...one, buffs: [{ k: 'k_goud', until: 1e9, x: 0.2 }] }, 'goud'), 0.2);
  // the bigger recipe wins, groente is any of them, the Frituurmand needs its plus
  assert.equal(matchRecipe(['gehakt', 'meel', 'tomaat', 'ui'])!.r.id, 'hamburger');
  assert.equal(matchRecipe(['broccoli', 'paneermeel'])!.r.id, 'groentekroket');
  assert.equal(matchRecipe(['meel', 'meel']), null);
  const mand = (kast: Cell[]) => k(kast, { kook: 2025 });
  const five = mand(at('gehakt', 'ragout', 'paneermeel', 'kip', 'vis'));
  assert.ok(must(apply(five, [1, 'kook', [[0, 1], [1, 5], [2, 6], [3, 7], [4, 11]]])).known.includes('frituurmand')); // paneermeel in the middle
  assert.equal(apply(five, [1, 'kook', [[0, 0], [1, 1], [2, 2], [3, 5], [4, 6]]]), null);
  assert.ok(connected([0, 1, 6]) && !connected([0, 6]));
});

test('keuken: ingredients spoil (slower while away, the whole Koelkast faster with rot in it); the draak eats the rot; a reïncarnatie empties it', () => {
  const kast: Cell[] = [['friet', 1], ['meel', 1]];
  const s = { ...newSave(0, 1), allTime: KEUKEN_AT, owned: { pan: 10 }, kast, seen: 0 };
  const here = advance({ ...s, seen: 3600_000 }, 1800_000);                               // there all the time: half of an hour's friet
  assert.ok(Math.abs(here.kast[0]![1] - 0.5) < 1e-9);
  const away = advance(s, 1800_000);                                                       // away after AWAY_MS: a quarter as fast
  assert.ok(Math.abs(away.kast[0]![1] - (1 - (AWAY_MS + 0.25 * (1800_000 - AWAY_MS)) / 3600_000)) < 1e-9);
  const rot = advance({ ...s, seen: 1e9 }, 3 * 3600_000);
  assert.deepEqual(rot.kast[0], ['friet', 0]);                                             // bedorven: it stays until thrown out
  assert.equal(apply(rot, [rot.t, 'kook', [[0, 0], [1, 1]]]), null);
  // one rotten apple speeds up the whole Koelkast, every Koelelement slows it down
  assert.equal(kastPace(rot.kast, false), ROT_X);
  assert.equal(kastPace([...kast, ['koelelement', 1], ['koelelement', 1]], false), KOEL_X ** 2);
  assert.ok(Math.abs(advance({ ...s, kast: [...kast, ['vis', 0.2]], seen: 1e9 }, 600_000).kast[1][1] - (1 - ROT_X * 600_000 / (24 * 3600_000))) < 1e-9);
  // the draak: hatched, he eats rot (fresh he refuses) and grows
  const egg = { ...rot, ups: ['draak'], vet: 100, vetAt: rot.t };
  assert.equal(apply(egg, [egg.t, 'voer', 1]), null);                                      // the meel is still fresh
  let d = egg;
  for (let i = 0; i < DRAAK_FOOD[0]; i++) d = must(apply({ ...d, kast: kast.map((c, j) => (j === 0 ? ['vis', 0] as Cell : c)) }, [d.t, 'voer', 0]));
  assert.equal(d.draak, 1);
  const aura = must(apply(d, [d.t, 'aura', AURAS[0][0]]));
  assert.equal(apply(aura, [d.t, 'aura', AURAS[1][0]]), null);                            // needs level 2
  // a reïncarnatie: an empty Koelkast, Koksniveau and draak back to nothing; the recipes you know stay
  const life = { ...aura, kook: 500, known: ['frikandel'], allTime: REINC_AT * 10, reincAt: 0, vet: AURA_VET };
  const born = must(apply(life, [life.t, 'reinc']));
  assert.deepEqual([born.kast.length, born.kook, born.draak, born.aura, born.known], [0, 0, 0, '', ['frikandel']]);
});

// The month after the first week (15 reïncarnaties after ~27 days) takes minutes to simulate, so it isn't asserted here:
// run `node shared/week.ts 42 4 28` after changing REINC_LATE.
test('the first week of a season: playing smart 4 hours a day brings 5 reïncarnaties and every oorkonde but the month\'s in 7 days, not in 6', () => {
  const { log } = week(42, 4, 7);
  const [six, seven] = [log[5], log[6]], month = REINC_OORKONDES.filter((n) => n > REINC_WEEK).map((n) => `reinc:${n}`);
  assert.equal(seven.reincs, 5, `${seven.reincs} reïncarnaties`);
  assert.deepEqual(seven.missing, month);
  assert.ok(six.missing.length > month.length, 'everything after 6 days already');
});

test('snackvontuur: a tree of missions, opened by the ones before, counted from when they opened, new every run', () => {
  const M = (id: string) => TOCHT.find((m) => m.id === id)!;
  let s: Save = { ...newSave(1000, 3) };
  assert.deepEqual(Object.keys(s.missies), ['bank']);                                     // only the root is open
  assert.deepEqual(missieStand(s, M('bank')), [0, M('bank').n]);
  assert.equal(apply(s, [2000, 'tocht', 'bank']), null);                                  // not there yet
  assert.equal(apply(s, [2000, 'tocht', 'hoek']), null);                                  // not open
  for (let i = 0; i < 10; i++) s = must(apply(s, [2000 + i * 1000, 'tap', 10]));
  assert.ok(missieKlaar(s, M('bank')));
  const before = s.snacks, pays = missieLoon(s, M('bank'));
  s = must(apply(s, [20_000, 'tocht', 'bank']));
  assert.ok(Math.abs(s.snacks - before - pays) < 1e-6 && pays >= TOCHT_MIN);
  assert.ok(missieDone(s, M('bank')) && souvenirs(s) === 1);
  assert.equal(apply(s, [21_000, 'tocht', 'bank']), null);                                // claimed once
  assert.deepEqual(Object.keys(s.missies).sort(), ['bank', 'hoek', 'kermis']);            // both branches open
  assert.equal(s.missies.hoek[0], s.allTime);                                              // 'eet' counts from when it opened
  assert.equal(s.missies.hoek[1], TOCHT_MIN);                                              // no production yet: the floor
  // the souvenir: production for the rest of this run
  const big = { ...s, owned: { oma: 10 } };
  assert.ok(Math.abs(sps(big) / sps({ ...big, missies: {} }) - (1 + TOCHT_BONUS)) < 1e-9);
  // the finale needs all three branches
  assert.deepEqual(M('frikandel').na.sort(), ['frietkot', 'museum', 'portaal']);
  // a dieet starts a new tree; a new season too
  const d = must(apply({ ...s, allTime: DETOX_AT * 8, snacks: 1 }, [30_000, 'detox']));
  assert.deepEqual([Object.keys(d.missies), souvenirs(d)], [['bank'], 0]);
  assert.deepEqual(Object.keys(nextSeason(s, 40_000, 5, 1).missies), ['bank']);
});

test('snackvontuur: a klus pays ingredients and opens again; the museum never asks more oorkondes than are left', () => {
  const M = (id: string) => TOCHT.find((m) => m.id === id)!, markt = M('markt');
  const base = { ...newSave(0, 3), allTime: KEUKEN_OPEN, snacks: 1e9, taps: 0, missies: { markt: [0, markt.n, 0] as [number, number, number] } };
  assert.equal(apply({ ...base, allTime: 0 }, [0, 'tocht', 'markt']), null);              // not done yet
  const done = { ...base, taps: markt.n };
  assert.equal(apply({ ...done, allTime: KEUKEN_OPEN / 2 }, [0, 'tocht', 'markt']), null); // no Keuken yet: nowhere to put them
  const once = must(apply(done, [0, 'tocht', 'markt']));
  assert.deepEqual(once.kast.map(([id]) => id), markt.klus);                               // its ingredients
  assert.deepEqual(once.missies.markt, [markt.n, markt.n, 1]);                             // open again, counted from now
  assert.equal(souvenirs(once), 0);                                                        // no souvenir for a klus
  const twice = must(apply({ ...once, taps: 2 * markt.n }, [0, 'tocht', 'markt']));
  assert.equal(twice.missies.markt[2], 2);
  // a player with every oorkonde passes the museum at once
  const all = { ...newSave(0, 3), ach: ALL_ACH.map((x) => x.id), missies: { volkstuin: [0, 0, 0] as [number, number, number] } };
  const museum = must(apply(all, [0, 'tocht', 'volkstuin'])).missies.museum;
  assert.equal(museum[1], 0);
  assert.ok(missieKlaar(must(apply(all, [0, 'tocht', 'volkstuin'])), M('museum')));
});

test('zeldzaamheid: from the first dieet on, each run draws every building upgrade\'s rarity; rarer is stronger and dearer', () => {
  const s = { ...newSave(0, 7), detoxes: 1, snacks: 1e30, allTime: 1e30, owned: Object.fromEntries(BUILDINGS.map((b) => [b.id, 100])) };
  const ids = BUILDINGS.flatMap((b) => TIER_AT.map((n) => `${b.id}:${n}`));
  const drawn = ids.map((id) => rarity(s, id)!);
  assert.equal(rarity(s, 'tap:1'), null);                                                 // only building upgrades
  assert.ok(ids.every((id) => rarity({ ...s, detoxes: 0 }, id) === 0));                   // a season's first run: all gewoon
  assert.deepEqual(ids.map((id) => rarity(s, id)), drawn);                                 // the same all run long (the server replays it)
  assert.ok(drawn.some((r) => r > 0) && drawn.filter((r) => r === 0).length > ids.length / 2, 'mostly gewoon, some rarer');
  // a run later (after a dieet) it's drawn again
  assert.notDeepEqual(ids.map((id) => rarity({ ...s, detoxes: 2 }, id)), drawn);
  // what one does and costs, by its rarity
  const id = ids[drawn.findIndex((r) => r > 0)], [, x, c] = RARITIES[rarity(s, id)!], b = id.split(':')[0];
  const u = UPGRADES.find((y) => y.id === id)!, only = { ...s, owned: { [b]: 100 }, snacks: 2 * u.cost * c };
  assert.equal(upCost(only, u), u.cost * c);
  const bought = must(apply(only, [0, 'up', id]));
  assert.ok(Math.abs(sps(bought) / sps(only) - x) < 1e-9, `×${x}`);
  assert.ok(Math.abs(only.snacks - bought.snacks - upCost(only, u)) < 1e-6 * u.cost * c);
});

test('erfstuk of inleveren: trade legendarische upgrades for stomachs that count in full, or keep one for three runs at half of what your stomachs add for the life', () => {
  // seed 1, run 1 draws snackbar:1 and oerknal:1 legendarisch (run 2 draws none)
  const all = Object.fromEntries(BUILDINGS.map((b) => [b.id, 1]));
  const s: Save = { ...newSave(0, 1), detoxes: 1, allTime: 8e15, snacks: 0, stomachs: 900, owned: all, ups: ['snackbar:1', 'oerknal:1', 'hand:1', 'tap:1'] };
  assert.deepEqual(legends(s), ['snackbar:1', 'oerknal:1']);
  assert.equal(apply(s, [0, 'erf', 'hand:1']), null);                                     // only a legendarische one
  assert.equal(apply(s, [0, 'erf', 'zon:1']), null);                                      // that you bought
  // Without a pick both are traded in: each INRUIL_PCT of the stomachs that count in full after the dieet
  const gain = detoxGain(s), full = stomachFull(s), each = inruilEach(s);
  assert.equal(each, Math.round(INRUIL_PCT * Math.min(900 + gain, full)));
  const both = must(apply(s, [0, 'detox']));
  assert.deepEqual([both.stomachs, both.inruil, both.kwijt, both.erfstukken], [900 + gain + 2 * each, 2 * each, 0, []]);
  assert.equal(stomachFull(both), full + both.inruil);                                     // traded stomachs always count in full
  assert.equal(detoxGain({ ...both, allTime: 64e15 }), stomachsFor(64e15) - (900 + gain)); // and a later dieet doesn't eat them
  // Keep oerknal:1: snackbar:1 is traded, then what the stomachs add halves; past stomachFull that's more than half of them
  const picked = must(apply(s, [0, 'erf', 'oerknal:1']));
  assert.equal(inruilGain(picked), each);
  const n = 900 + gain + each, kept = must(apply(picked, [0, 'detox']));
  assert.ok(n > full + each, 'past stomachFull');
  assert.deepEqual([kept.stomachs, kept.inruil], [Math.floor((full + each) * ERF_KOST), Math.floor(each * ERF_KOST)]);
  assert.equal(kept.kwijt, (n - each) - (kept.stomachs - kept.inruil));
  const pct = (x: Save) => stomachPct(x.stomachs, undefined, stomachFull(x));
  assert.ok(Math.abs(pct(kept) / stomachPct(n, undefined, full + each) - ERF_KOST) < 0.01, 'what stomachs add halves');
  // The lost stomachs don't come back with a later dieet
  assert.equal(detoxGain({ ...kept, allTime: 64e15 }), stomachsFor(64e15) - (n - each));
  assert.equal(detoxGain({ ...kept, allTime: 8e15 }), 0);
  // Legendarisch in the next run, episch in the one after, zeldzaam in the third, then the draw again; bought at that price
  assert.deepEqual([kept.erfstukken, kept.erf], [[['oerknal:1', 2]], '']);
  const run = (n: number) => ({ ...kept, detoxes: n });
  assert.deepEqual([2, 3, 4].map((n) => rarity(run(n), 'oerknal:1')), [LEGEND, LEGEND - 1, LEGEND - 2]);
  assert.equal(rarity(run(5), 'oerknal:1'), rarity({ ...run(5), erfstukken: [] }, 'oerknal:1'));
  const u = UPGRADES.find((x) => x.id === 'oerknal:1')!;
  assert.equal(upCost(kept, u), u.cost * RARITIES[LEGEND][2]);
  assert.deepEqual(legends({ ...kept, ups: ['oerknal:1'] }), []);                         // not traded or kept again while it's legendarisch from keeping
  // One at a time: a new one only once the last one has faded by the next run (s is run 1; the next run is 2)
  assert.equal(apply({ ...s, erfstukken: [['zon:1', 0]] }, [0, 'erf', 'oerknal:1']), null);   // zeldzaam in run 2
  assert.equal(must(apply({ ...s, erfstukken: [['zon:1', -1]] }, [0, 'erf', 'oerknal:1'])).erf, 'oerknal:1'); // faded by then
  // A reïncarnatie ends it
  const born = must(apply({ ...kept, allTime: REINC_AT * 10, reincAt: 0 }, [0, 'reinc']));
  assert.deepEqual([born.inruil, born.kwijt, born.erfstukken, born.erf], [0, 0, [], '']);
  assert.equal(stomachFull(born), STOMACH_FULL + REINC_FULL * born.levens);
});

test('groene vingers: every harvest of a crop makes its seeds cheaper, down to ZAAD_MIN', () => {
  const tarwe = SEEDS.find((x) => x.id === 'tarwe')!, s = { ...newSave(0, 3), snacks: 1e12, allTime: 1e12, owned: { oma: 100 } };
  assert.equal(zaadPrijs(s, tarwe), tarwe.cost);
  assert.ok(Math.abs(zaadPrijs({ ...s, oogst: { tarwe: 3 } }, tarwe) - tarwe.cost * (1 - 3 * ZAAD_KORTING)) < 1e-9);
  assert.equal(zaadPrijs({ ...s, oogst: { tarwe: 100 } }, tarwe), tarwe.cost * ZAAD_MIN);
  const bought = must(apply({ ...s, oogst: { tarwe: 100 } }, [0, 'zaad', 'tarwe', 10]));
  assert.ok(Math.abs(s.snacks - bought.snacks - 10 * tarwe.cost * ZAAD_MIN * sps(s)) < 1e-3);
});

test('meesterschap: the 4th and 5th node of at most MEESTER_MAX branches; give one back to choose another', () => {
  const upto = (b: string, n: number) => Array.from({ length: n }, (_, k) => `${b}${k + 1}`);
  const s = { ...newSave(0, 3), reincs: 5, heilig: 1000, tree: [...upto('p', 4), ...upto('g', 4), ...upto('t', 3)] };
  assert.equal(meesters(s).length, MEESTER_MAX);
  assert.equal(apply(s, [0, 'heilig', 't4']), null);                                        // a third mastery
  assert.ok(apply(s, [0, 'heilig', 'p5']));                                                  // the 5th of one you master
  const back = must(apply(s, [0, 'terug', 'heilig', 'g4']));
  assert.ok(must(apply(back, [0, 'heilig', 't4'])).tree.includes('t4'));                     // given one back: now you can
});

test('schakelaars: on for an hour of production, off for free; goud +50% and no golden kroketten, gok twice as many', () => {
  const s = { ...newSave(0, 3), snacks: 1e12, allTime: SAUS_AT, owned: { oma: 100 }, goldenAt: 1e6 };
  assert.equal(apply({ ...s, allTime: SAUS_AT / 2 }, [0, 'schakel', 'goud']), null);
  const goud = must(apply(s, [0, 'schakel', 'goud']));
  assert.ok(Math.abs(s.snacks - goud.snacks - sps(s) * SWITCH_SEC) < 1e-3);
  assert.ok(Math.abs(sps(goud) / sps(s) - (1 + SWITCH_GOUD)) < 1e-9);
  assert.ok(goud.goldenAt > 1e10);                                                            // none by itself
  const gok = must(apply(goud, [1, 'schakel', 'gok']));                                       // one at a time
  assert.deepEqual(gok.schakel, ['gok']);
  assert.ok(gok.goldenAt < 15 * 60_000 / 2 + 1);
  const off = must(apply(gok, [2, 'schakel', 'gok']));
  assert.deepEqual(off.schakel, []);
  assert.ok(off.snacks >= gok.snacks);                                                        // off is free
});

test('vaste plekken: an upgrade of your choice outlives a dieet', () => {
  const s = { ...newSave(0, 3), perks: ['vast1'], ups: ['oma:1', 'tap:1'], allTime: DETOX_AT * 8 };
  assert.equal(apply(s, [0, 'vast', 1, 'tap:1']), null);                                     // slot 2 not bought
  assert.equal(apply(s, [0, 'vast', 0, 'pan:1']), null);                                     // not yours
  const v = must(apply(s, [0, 'vast', 0, 'tap:1']));
  assert.deepEqual(must(apply(v, [1, 'detox'])).ups, ['tap:1']);
});

test('gouden saus comes in kinds, and kruisingen grow from two ripe parents side by side', () => {
  const kinds: Record<string, number> = {};
  for (let n = 0; n < 2000; n++) { const [id, k] = sausSoort(7, n); kinds[id] = (kinds[id] ?? 0) + 1; assert.ok(k >= 1 && k <= 7); }
  assert.ok(kinds.gewoon > 1500 && kinds.dubbel > 100 && kinds.goud > 30, JSON.stringify(kinds));
  const z = { ...newSave(0, 3), saus: 0, sausAt: 1000 };
  assert.equal(advance(z, 1001).saus, sausSoort(3, 0)[1]);
  // pieper (plot 0) beside tomaat (plot 1): harvesting brings zoete aardappel seeds now and then
  const pieper = SEEDS.find((x) => x.id === 'pieper')!, base = { ...newSave(0, 3), snacks: 1e12, allTime: 1e12, owned: { oma: 100 } };
  assert.ok(!canSeed(base, 'zoeteaardappel'));
  assert.deepEqual(buren(4).sort(), [1, 3, 5, 7]);
  let got = 0, found: Save | null = null;
  for (let k = 0; k < 60; k++) {
    const t = 10 * 3600_000, r = must(apply({ ...base, oogst: { pieper: k }, tuin: [['pieper', 0], ['tomaat', 0], ...Array(PLOTS - 2).fill(null)] as Save['tuin'] }, [t, 'oogst', 0]));
    if (r.zaden.zoeteaardappel) { got++; found = r; }
  }
  assert.ok(got > 5 && got < 40, `${got} kruisingen`);
  assert.ok(found && canSeed(found, 'zoeteaardappel') && found.mutaties.includes('zoeteaardappel'));
  void pieper;
});

test('reïncarnaties after the first week: each asks REINC_LATE times the fifth, and always brings a Leven', () => {
  const s = { ...newSave(0, 3), reincs: REINC_WEEK, levens: 99, allTime: REINC_AT * 1e20, reincAt: 0 };
  assert.equal(reincNeed(s), REINC_AT * REINC_STEP ** (REINC_WEEK - 1) * REINC_LATE);
  assert.equal(reincNeed({ ...s, reincs: 14 }), reincNeed(s));                              // flat from here
  assert.equal(reincGain({ ...s, allTime: reincNeed(s) * 0.99 }), 0);
  const r = must(apply({ ...s, allTime: reincNeed(s) }, [0, 'reinc']));                      // no factor 10 more all-time: still one
  assert.deepEqual([r.reincs, r.levens], [REINC_WEEK + 1, 100]);
  assert.ok(must(apply({ ...s, reincs: 14, allTime: reincNeed(s) }, [0, 'reinc'])).ach.includes('reinc:15'));
});

test('volle maag: production or frituurvet at once halves for each such dish eaten in the hour before', () => {
  const at = (...ids: string[]) => ids.map((id): Cell => [id, 1]);
  const row = (n: number, from = 0) => Array.from({ length: n }, (_, i): [number, number] => [from + i, i]);
  const s = { ...newSave(0, 1), allTime: KEUKEN_AT, snacks: 0, owned: { pan: 10 }, kook: 35, vet: 100, vetAt: 1, kast: at('garnalen', 'meel', 'garnalen', 'meel', 'chocoreep', 'meel', 'ei', 'chocoreep', 'meel', 'ei') };
  const per = sps(s), d = dishOf(matchRecipe(['garnalen', 'meel'])!, 1).instantSec;
  const eat = (x: Save, n: number, t: number) => must(apply(must(apply(x, [t, 'kook', row(n)])), [t, 'eet', 0]));
  const gain = (a: Save, b: Save) => b.snacks - a.snacks;
  const one = eat(s, 2, 1), two = eat(one, 2, 2);
  const made = (a: Save, b: Save) => gain(a, b) - per * (b.t - a.t) / 1000 - 13;
  assert.ok(Math.abs(made(s, one) - per * d) < 1 && Math.abs(made(one, two) - per * d / 2) < 1);
  // the chocoreep brings CHOCO_VET (no longer a full pan), and half of that the second time
  const c1 = eat({ ...two, vet: 20, vetAt: 3 }, 3, 3);
  assert.ok(Math.abs(c1.vet - CHOCO_VET) < 1e-3);
  const c2 = eat({ ...c1, vet: 20, vetAt: 4 }, 3, 4);
  assert.ok(Math.abs(c2.vet - CHOCO_VET / 2) < 1e-3);
  // an hour later the stomach is empty again
  assert.equal(volX(c2, 'p', 2 + VOL_MS), 1);
  assert.equal(volX(c2, 'v', 3 + VOL_MS), 0.5);
});

test('no recipe hides another: each one, with any extras and sauce it allows, still makes itself', () => {
  const fill = (needs: string[]) => needs.map((n) => (n === 'groente' ? GROENTE[0] : n === 'saus' ? 'mayo' : n));
  const pairs = [[], ...EXTRAS.map((e) => [e]), ...EXTRAS.flatMap((e, i) => EXTRAS.slice(i).map((f) => [e, f]))];
  const bad: string[] = [], old = new Set(RECIPES.slice(0, 56).map((x) => x.id));
  for (const rc of RECIPES) {
    for (const extra of pairs) for (const saus of rc.saus ? [[], ...SAUZEN.map((x) => [x])] : [[]]) {
      const ids = [...fill(rc.needs), ...extra, ...saus];
      if (ids.length > MAX_COOK) continue;
      const m = matchRecipe(ids);
      // A smaller recipe with extras may make a bigger one of the first batch (Krokante kip with a pepertje is a Kipstick, as
      // that group always was); a later recipe may never take a group that made something else.
      if (m && m.r.id !== rc.id && !old.has(m.r.id)) bad.push(`${rc.id} + ${[...extra, ...saus].join(' ')} makes ${m.r.id}`);
    }
  }
  assert.deepEqual(bad, []);
});

test('oma-onrust: restless oma\'s burn golden kroketten more often, breisters sit down, a bloemetje calms them', () => {
  const s0 = { ...newSave(0, 3), allTime: 1e12, snacks: 1e12, owned: { oma: 50 } };
  assert.equal(apply(s0, [1, 'up', ONRUST_UPS[1]]), null);                                  // in order
  assert.equal(apply(s0, [1, 'bloem']), null);                                              // nothing to calm yet
  const per = sps(s0), s = must(apply(s0, [1, 'up', ONRUST_UPS[0]]));
  assert.ok(Math.abs(sps(s) - per * ONRUST_X) < per * 1e-9);                                 // only oma's: all of it here
  assert.ok(s.breiAt > 1 && burntOdds(s) === BURNT + ONRUST_BURNT[1]);
  // the first breiende oma sits down (only one at fase 1) and makes burning likelier
  const sat = must(apply({ ...s, seen: s.breiAt }, [s.breiAt, 'hb'])); // she only comes while you're there
  assert.deepEqual(sat.brei, [s.breiAt]);
  assert.ok(Math.abs(burntOdds(sat) - (BURNT + ONRUST_BURNT[1] + BREI_BURNT)) < 1e-9);
  // sent home early: a present in the Koelkast and a whispered geheim recept
  const home = must(apply(sat, [sat.t + 1000, 'brei', 0]));
  assert.deepEqual([home.brei, geheimHints(home), home.kast.length], [[], 1, 1]);
  assert.ok(BREI_GIFTS.includes(home.kast[0][0]));
  // left alone she finishes her trui: BREI_TRUI_SEC of production at once
  const done = must(apply(sat, [sat.brei[0] + BREI_MS, 'hb']));
  assert.equal(done.rec.trui, 1);
  assert.ok(done.snacks - sat.snacks >= sps(sat) * BREI_TRUI_SEC);
  // a bloemetje: calm for an hour, the breister goes home, no restless burning; not twice at once
  const calm = must(apply(sat, [sat.t + 1000, 'bloem']));
  assert.ok(Math.abs(sat.snacks - calm.snacks - sps(sat) * BLOEM_SEC) < sps(sat) * 2);
  assert.deepEqual([calm.brei, burntOdds(calm), calm.kalmTot], [[], BURNT, sat.t + 1000 + KALM_MS]);
  assert.equal(apply(calm, [calm.t + 1, 'bloem']), null);
  // the odds go into which golden kroketten burn: with them high, more of them do
  const n = (odds: number) => Array.from({ length: 1000 }, (_, k) => burnt(3, k, odds)).filter(Boolean).length;
  assert.ok(n(BURNT) < n(BURNT + 0.3));
  // oma's own cooking calms them too
  const kook = { ...sat, kook: 175, vet: 100, vetAt: sat.t, kast: (['stoofvlees', 'appelmoes', 'friet', 'ui'] as const).map((id): Cell => [id, 1]) };
  const ate = must(apply(must(apply(kook, [sat.t + 1, 'kook', [[0, 0], [1, 1], [2, 2], [3, 3]]])), [sat.t + 1, 'eet', 0]));
  assert.deepEqual([ate.known.at(-1), ate.brei.length, kalm(ate)], ['stoofpotje', 0, true]);
});

test('plekken: Nelson goes anywhere for free; each plek drops its own, sells them, has streekgerechten and a catch', () => {
  const s0 = { ...newSave(0, 4), allTime: KEUKEN_AT, snacks: 1e9, owned: { pan: 10 }, kook: 35, vet: 100, vetAt: 1 };
  assert.equal(apply({ ...s0, allTime: 0 }, [1, 'plek', 'vijver']), null);           // no keuken yet
  assert.equal(apply(s0, [1, 'plek', 'maan']), null);                                  // no such plek
  const s = must(apply(s0, [1, 'plek', 'vijver']));
  assert.equal(apply(s, [1, 'plek', 'vijver']), null);                                 // already there
  assert.equal(must(apply(s, [1, 'plek', ''])).plek, '');                               // home again, free
  // every PLEK_TAPS taps one of the plek's own; and the Winkel always has them
  const tapped = must(apply({ ...s, taps: PLEK_TAPS - 1 }, [2, 'tap', 1]));
  assert.ok(plekDrops('vijver').includes(tapped.kast.at(-1)![0]));
  assert.ok(['haring', 'mosselen', 'garnalen'].every((id) => winkelAanbod(s, 0).some(([x]) => x === id)));
  // a streekgerecht only cooks there
  const vis = (x: Save) => ({ ...x, kast: (['vis', 'mosselen', 'ui'] as const).map((id): Cell => [id, 1]) });
  const lay: [number, number][] = [[0, 0], [1, 1], [2, 2]];
  assert.equal(must(apply(vis(s), [3, 'kook', lay])).bord[0].r, 'vispannetje');
  assert.equal(apply(vis({ ...s, plek: 'stal' }), [3, 'kook', lay]), null);
  // the kermis: golden kroketten burn more often
  assert.ok(Math.abs(burntOdds({ ...s, plek: 'kermis' }) - (BURNT + PLEK_BURNT)) < 1e-9);
});

test('past the oerknal: five more buildings, a flatter curve on, with synergies but no oorkondes of their own', () => {
  const beyond = BUILDINGS.slice(BEYOND_FROM);
  assert.equal(beyond.length, 5);
  for (let i = BEYOND_FROM; i < BUILDINGS.length; i++) {
    assert.ok(BUILDINGS[i].base > 10 * BUILDINGS[i - 1].base && BUILDINGS[i].sps >= 2 * BUILDINGS[i - 1].sps);
  }
  assert.ok(!ACHIEVEMENTS.some((x) => beyond.some((b) => x.id.startsWith(`own:${b.id}:`))));
  assert.ok(beyond.every((b) => SYNERGIES.some(([, hi]) => hi === b.id)));
  const s = { ...newSave(0, 1), snacks: 1e27, allTime: 1e27 };
  assert.equal(apply(s, [1, 'buy', 'multiversum', 1]), null);                          // not before the BEYOND_REINC-th reïncarnatie
  assert.equal(apply({ ...s, reincs: BEYOND_REINC, levens: BEYOND_LEVENS[0] - 1 }, [1, 'buy', 'multiversum', 1]), null); // nor before its Levens
  assert.equal(must(apply({ ...s, reincs: BEYOND_REINC, levens: BEYOND_LEVENS[0] }, [1, 'buy', 'multiversum', 1])).owned.multiversum, 1);
  assert.equal(BEYOND_LEVENS.at(-1), 25);                                              // the Reuzenelson at 25 Levens
});

test('levensloop: from the LIJF_REINC-th reïncarnatie Nelson is reborn as something else, which changes a rule and brings Levens', () => {
  const ready = { ...newSave(0, 6), allTime: 1e40, snacks: 0, reincs: LIJF_REINC, reincAt: 0, levens: 30, owned: { oma: 10, hand: 10 } };
  assert.equal(apply({ ...ready, reincs: LIJF_REINC - 1 }, [1, 'reinc', 'meeuw']), null);   // not yet
  assert.equal(apply(ready, [1, 'reinc', 'robot']), null);                                    // no such lijf
  const meeuw = must(apply(ready, [1, 'reinc', 'meeuw']));
  assert.equal(meeuw.lijf, 'meeuw');
  // leaving a lijf brings its bonus on top
  const again = { ...meeuw, allTime: 1e60, reincAt: 0 };
  assert.equal(reincGain(again), reincGain({ ...again, lijf: '' }) + LIJVEN.find((l) => l.id === 'meeuw')!.bonus);
  assert.equal(must(apply(again, [2, 'reinc'])).lijf, '');                                   // plain Nelson again
  // meeuw: they eat nothing and add to production; taps count half
  const sat = { ...meeuw, owned: { oma: 10 }, gulls: [0, 0], gullT: [0, 0], gullG: [0, 0] };
  assert.equal(gullEat(sat), 0);
  assert.ok(Math.abs(boostAt(sat) - (1 + 2 * MEEUW_GEEF)) < 1e-9);
  assert.ok(Math.abs(tapValue(sat) - TAP_MEEUW * tapValue({ ...sat, lijf: '' })) < 1e-9);
  // oma: Oma-onrust at its fullest without the upgrades
  const oma = { ...meeuw, lijf: 'oma', owned: { oma: 10 } };
  assert.ok(Math.abs(sps(oma) - sps({ ...oma, lijf: '' }) * ONRUST_X ** 3) < 1e-6);
  // spook: taps bring nothing; draak: no Winkel
  assert.equal(tapValue({ ...meeuw, lijf: 'spook' }), 0);
  assert.equal(apply({ ...meeuw, lijf: 'draak', allTime: 1e40, kook: 10, snacks: 1e40 }, [3, 'koop', 'meel']), null);
});

test('ruimteplekken open after 5 reïncarnaties', () => {
  const s = { ...newSave(0, 7), allTime: 1e20, snacks: 1e30, owned: { oma: 10 }, kook: 35, vet: 50, vetAt: 1 };
  assert.equal(apply(s, [1, 'plek', 'maan']), null);
  const maan = must(apply({ ...s, reincs: 5 }, [1, 'plek', 'maan']));
  assert.ok(winkelAanbod(maan, 1).some(([id]) => id === 'maankaas'));
  // mars: vet fills at MARS_VET; switching plek settles what filled before
  const mars = must(apply({ ...s, reincs: 5 }, [1, 'plek', 'mars']));
  assert.ok(Math.abs(vetAt(mars, 1 + VET_MS * 10) - (mars.vet + 10 * MARS_VET)) < 1e-9);
});

test('away: production halves every OFFLINE_HALF_MS, and back after a while Nelson is chagrijnig until fed', () => {
  const s = { ...newSave(0, 8), owned: { oma: 100 }, taps: 10, tapAt: 0 };
  const per = sps(s), gain = (t: number, x: Save = s) => advance(x, t).snacks - x.snacks;
  // two half-lives away bring OFFLINE_RATE * (1 - 1/4) / ln 2 * OFFLINE_HALF_MS of production, after the AWAY_MS still present
  const two = gain(AWAY_MS + 2 * OFFLINE_HALF_MS) - per * AWAY_MS / 1000;
  assert.ok(Math.abs(two - per * OFFLINE_RATE * (OFFLINE_HALF_MS / 1000) * 0.75 / Math.LN2) < per * 1e-3);
  // Spook-Nelson eats on in full
  assert.ok(gain(AWAY_MS + 2 * OFFLINE_HALF_MS, { ...s, lijf: 'spook' }) > gain(AWAY_MS + 2 * OFFLINE_HALF_MS, { ...s, lijf: 'spook', owned: { oma: 50 } }) * 1.9);
  // back after an hour: chagrijnig, half production, until HONGER_TAPS taps
  const back = must(apply(s, [HONGER_AWAY_MS, 'hb']));
  assert.equal(back.honger, HONGER_TAPS);
  assert.ok(Math.abs(boostAt(back) - HONGER_X) < 1e-9);
  assert.equal(must(apply(s, [HONGER_AWAY_MS - 1, 'hb'])).honger, 0);              // not long enough away
  let t = HONGER_AWAY_MS, x = back;
  while (x.honger > 0) { t += 1000; x = must(apply(x, [t, 'tap', 5])); }
  assert.ok(t - HONGER_AWAY_MS <= HONGER_TAPS / 5 * 1000 + 1000);
  assert.equal(boostAt(x), 1);
  assert.equal(must(apply({ ...s, lijf: 'spook' }, [HONGER_AWAY_MS, 'hb'])).honger, 0);
});
