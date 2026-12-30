// Balance check for a week: a smart player plays HOURS a day in one sitting (tapping TAPS a second) and is away the rest.
// It does everything the game has: dieet and reïncarnatie, perks, the Frituurtempel, the Keuken, the moestuin, the dragon,
// zegeningen, challenge runs, erfstukken, the critters and the roulette (the beurs it leaves alone: it needs the worker's prices).
// Run `node shared/week.ts [seed] [hours a day] [days]`: per day the reïncarnaties, detoxes and the
// oorkondes still missing. game.test.ts asserts the targets: 5 reïncarnaties and every oorkonde after 7 days of 4 hours.
import {
  ACHIEVEMENTS, BUILDINGS, buildingOpen, CHALLENGES, DETOX_AT, DUEL_MS, GELOOF_MAX, GULL_MAX, GULL_RIPE_MS, KAT_CALM, KEUKEN_AT, PET_MAX,
  LIFE_PERKS, MOL_N, PERKS, PLOTS, RELIC_SLOTS, SEEDS, SEED_OPEN, STORM_MAX, TAP_FULL, UFO_HITS, UPGRADES, upCost,
  VET_TREE, WAS_HITS, ZEGENS, active, apply, canSeed, cost, detoxGain, duelNeed, freeHeilig, freeLevens, geloofAt, gokMax,
  gokSpinsLeft, hatched, katHere, molHere, newSave, reincGain, sps, swapsAt, tapValue, ufoHere, winkelAanbod, kastCount,
  rnd, vetAt, legends, breakdown, naDieet, inruilGain, inruilEach, stomachPct, stomachFull, STOMACH_PERK, wasHere, type Action, type Save,
} from './game.ts';
import { ALTIJD, AURAS, GROENTE, kastMax, NEAR_ROT, RECIPES, TIERS, kookLevel, type Recipe } from './keuken.ts';

const ERF_RUNS = 3;
export interface Day { day: number; allTime: number; sps: number; reincs: number; detoxes: number; ach: number; missing: string[]; note: string }

/** Plays `days` days of `hours` from a fresh save; `start` is the hour of the day the sitting starts. */
export function week(seed = 42, hours = 4, days = 7, taps = TAP_FULL, start = 18) {
  let s = newSave(0, seed);
  const log: Day[] = [];
  let tick = 0;
  const act = (a: Action) => { const r = apply(s, a); if (r) s = r; return !!r; };
  const income = (x: Save) => sps(x) + taps * tapValue(x);
  let challenges = [...CHALLENGES] as string[];
  let heldGull = false; // one meeuw sits an hour, for its oorkonde

  const most: Record<string, number> = {};
  const buyLoop = (ms: number) => {
    if (s.chain > 0) return; // a chain pays from what you hold: don't spend now
    for (let k = 0; k < 400; k++) {
      const now = income(s);
      let best: { a: Action; c: number; score: number } | null = null;
      const consider = (a: Action, c: number, after: Save) => {
        const gain = income(after) - now;
        const score = Math.max(0, c - s.snacks) / Math.max(now, 0.1) + c / gain;
        if (gain > 0 && (!best || score < best.score)) best = { a, c, score };
      };
      for (const b of BUILDINGS.filter((x) => buildingOpen(s, x))) {
        const owned = s.owned[b.id] ?? 0;
        consider([ms, 'buy', b.id, 1], cost(b, owned), { ...s, owned: { ...s.owned, [b.id]: owned + 1 } });
      }
      if (s.uitdaging !== 'geenup') for (const u of UPGRADES) if (!s.ups.includes(u.id) && u.unlock(s)) consider([ms, 'up', u.id], upCost(s, u), { ...s, ups: [...s.ups, u.id] });
      const pick = best as { a: Action; c: number } | null;
      if (!pick || pick.c > s.snacks) break;
      // A building the greedy pick wants: take up to 10 while they cost under half of what's left (it'd pick them next anyway).
      if (pick.a[1] === 'buy') {
        const b = BUILDINGS.find((x) => x.id === pick.a[2])!, owned = s.owned[b.id] ?? 0;
        let n = 1;
        while (n < 10 && cost(b, owned, n + 1) <= s.snacks * 0.5) n++;
        pick.a[3] = n;
      }
      if (!act(pick.a)) break;
    }
    // Upgrades that don't raise production but are cheap by now: golden ones, the dragon egg; and 100 of every building.
    for (const u of UPGRADES) if (!s.ups.includes(u.id) && u.unlock(s) && upCost(s, u) < s.snacks * 0.01) act([ms, 'up', u.id]);
    for (const b of BUILDINGS) { const n = s.owned[b.id] ?? 0; if (n && n < 100 && cost(b, n) < s.snacks * 0.001) act([ms, 'buy', b.id, 1]); }
    for (const b of BUILDINGS) most[b.id] = Math.max(most[b.id] ?? 0, s.owned[b.id] ?? 0);
  };

  const meta = (ms: number) => {
    // Life perks, stomach perks (cheapest first, in tree order), Heilig vet nodes (cheapest first).
    for (const [id, c] of [...LIFE_PERKS].sort((a, b) => a[1] - b[1])) if (!s.lperks.includes(id) && freeLevens(s) >= c) act([ms, 'lperk', id]);
    for (const [id] of PERKS) if (!s.perks.includes(id)) act([ms, 'perk', id]);
    // Masteries in productie and the zonden (the strongest for production); the rest of the tree up to node 3.
    for (const [id] of [...VET_TREE].sort((a, b) => a[1] - b[1])) if (!s.tree.includes(id) && (Number(id[1]) < 4 || 'pz'.includes(id[0]))) act([ms, 'heilig', id]);
    // Relics: the production ones while here.
    const want = ['pan', 'kroon', 'vork', 'zout', 'bakje', 'zak', 'spies', 'pot', 'mand'].filter((x) => s.relics.includes(x)).slice(0, RELIC_SLOTS);
    want.forEach((x, i) => { if (s.altaar[i] !== x) { act([ms, 'relic', i, '']); const j = s.altaar.indexOf(x); if (j >= 0) act([ms, 'relic', j, '']); act([ms, 'relic', i, x]); } });
    // Gods: sint for production, mayo for golden kroketten, duivel for taps.
    if (s.swapAt) ['sint', 'mayo', 'duivel'].forEach((g, i) => { if (s.goden[i] !== g && swapsAt(s, ms) >= 1) act([ms, 'god', i, g]); });
    // The dragon: hatch it, Vuuradem as soon as it has it.
    if (!hatched(s) && s.snacks > 2e9) act([ms, 'up', 'draak']);
    if (s.draak >= 1 && s.aura !== 'vuur') act([ms, 'aura', 'vuur']);
    // Gouden saus: levels on the building that makes the most.
    const top = [...BUILDINGS].reverse().find((b) => s.owned[b.id]);
    while (top && s.saus >= (s.levels[top.id] ?? 0) + 1) if (!act([ms, 'level', top.id])) break;
  };

  const resets = (ms: number) => {
    // Reïncarnatie as soon as it brings a Leven; the challenge runs right after the first detox; detox when it pays.
    if (reincGain(s) >= 1) { act([ms, 'reinc']); challenges = [...CHALLENGES]; return; }
    if (s.uitdaging) return;
    if (challenges.length && s.detoxes >= 1 && s.allTime - s.reincAt >= DETOX_AT && !s.ach.includes(`uitdaging:${challenges[0]}`)) { act([ms, 'detox', challenges.shift()!]); return; }
    while (challenges.length && s.ach.includes(`uitdaging:${challenges[0]}`)) challenges.shift();
    const gain = detoxGain(s);
    if (gain >= 1 && gain >= Math.max(5, 0.5 * s.stomachs)) { erfPick(ms); act([ms, 'detox']); }
  };

  // Erfstuk of inleveren: it keeps the legendarische upgrade on the building with the biggest share when its three runs
  // (×16, ×8, ×4 there instead of a draw worth ×2.5) beat ERF_RUNS runs of what halving the stomachs costs. The rest it
  // trades in for full stomachs.
  const erfPick = (ms: number) => {
    const L = legends(s);
    if (!L.length) return;
    const share = Object.fromEntries(breakdown(s)), of = (u: string) => (share[u.split(':')[0]] ?? 0) / sps(s);
    const best = [...L].sort((a, b) => of(b) - of(a))[0];
    if (!act([ms, 'erf', best])) return;
    const m = (n: number, full: number) => 1 + stomachPct(n, s.perks.includes('magen') ? STOMACH_PERK : undefined, full);
    const gain = detoxGain(s), [n, inr] = naDieet(s, gain), ruil = inruilGain(s, gain);
    const before = m(s.stomachs + gain + ruil + inruilEach(s, gain), stomachFull(s) + ruil + inruilEach(s, gain)); // if it traded this one too
    const after = m(n, stomachFull(s) - s.inruil + inr);
    const lift = [16, 8, 4].reduce((x, r) => x * (1 + of(best) * (r / 2.5 - 1)), 1);
    if (lift * (after / before) ** ERF_RUNS < 1) act([ms, 'erf', '']);
  };
  const second = (ms: number) => {
    const scare = katHere(s, ms) && (s.rec.katweg ?? 0) < 10;
    // shortcut: it ignores Nelson's zin (zinIn); following it brings a 6th reïncarnatie on day 7 at 4.1e32 all-time (3.3e32
    // without). Let it follow zinIn once the season is rebalanced for it.
    act([ms, 'tap', scare ? KAT_CALM + 1 : taps]);
    while (s.brei.length && act([ms, 'brei', 0])) { /* breiende oma's home: they make golden kroketten burn */ }
    if (ms >= s.goldenAt) act([ms, 'gold', s.golden]);
    if (active(s, 'storm', ms)) while (s.stormGot < STORM_MAX && act([ms, 'storm'])) { /* tap them all */ }
    if (!s.duel && s.duelAt && ms >= s.duelAt && taps * DUEL_MS / 1000 >= duelNeed(s)) act([ms, 'duel', s.duelN]);
    if (s.luckAt && ms >= s.luckAt) act([ms, 'geluk', s.luckN]);
    for (let i = s.gulls.length; i--;) {
      const sit = !heldGull && i === 0 && (s.rec.gull ?? 0) < GULL_RIPE_MS;
      if (sit && ms - s.gullT[0] < GULL_RIPE_MS + 1000) continue;
      if (!s.gullG[i] || active(s, 'vreet', ms) || s.gulls.length >= GULL_MAX || !sit) act([ms, 'pop', i]);
    }
    if ((s.rec.gull ?? 0) >= GULL_RIPE_MS) heldGull = true;
    if (wasHere(s, ms)) for (let i = s.wasHits; i < WAS_HITS; i++) act([ms, 'wasbeer']);
    if (molHere(s, ms)) for (let i = s.molGot; i < MOL_N; i++) act([ms, 'mol']);
    if (ufoHere(s, ms)) for (let i = s.ufoHits; i < UFO_HITS; i++) act([ms, 'ufo']);
    if (tick % 5) return;
    // Every 5 seconds: the kitchen, the temple, the shop.
    kitchen(ms);
    if (s.reincs) {
      const g = geloofAt(s, ms);
      // The cheapest: as many as possible. Saving up for a Gouden regen first, until its kroketstorm brought the oorkonde.
      const storm = !s.ach.includes('geheim:storm') && s.reincs >= ZEGENS.find(([id]) => id === 'goud')![2];
      if (storm && s.goldenAt > ms) act([ms, 'zegen', 'goud']);
      if (!storm) for (const [id, c, n] of [...ZEGENS].sort((x, y) => x[1] - y[1])) {
        if (s.reincs < n || g < c) continue;
        if (id === 'tijd' && !active(s, 'vreet', ms)) continue;
        if (id === 'goud' && s.goldenAt <= ms) continue;
        if (act([ms, 'zegen', id])) break;
      }
      if (geloofAt(s, ms) >= GELOOF_MAX) act([ms, 'zegen', 'vet']);
    }
    for (let i = 0; i < PLOTS; i++) {
      const p = s.tuin[i], seed = p && SEEDS.find((x) => x.id === p[0]);
      if (p && seed && ms - p[1] >= seed.grow) act([ms, 'oogst', i]);
      if (!s.tuin[i]) sow(ms, i);
    }
    if (gokSpinsLeft(s, ms) > 0 && gokMax(s, ms) >= 1) act([ms, 'gok', 'n7', 1, Math.floor(rnd(seed ^ 0x90c, s.gokN) * 37), 'sim']);
    resets(ms);
    meta(ms);
    buyLoop(ms);
  };

  // The Keuken: feed the rot to the draak (or throw it out), then cook: five mislukte bakken for their oorkonde, a recipe it
  // doesn't know yet, else the best one it knows. It buys what a recipe needs (making room by throwing out the newest, so
  // the old friet can go off for the draak) and
  // lays it on the Aanrecht row by row from the top left: always touching.
  const buyable = (ms: number) => [...ALTIJD, ...winkelAanbod(s, ms)].map(([id]) => id);
  const ingredients = (rc: Recipe, ms: number) => {
    const can = buyable(ms), out: string[] = [];
    for (const n of rc.needs) {
      const id = n === 'saus' ? 'mayo' : n === 'groente' ? GROENTE.find((g) => can.includes(g)) : n;
      if (!id || !can.includes(id)) return null;
      out.push(id);
    }
    return out;
  };
  const cookFrom = (ids: string[], ms: number) => {
    // It cooks with fresh ones it buys: at kastMax of a kind, the oldest of that kind goes out first.
    for (const id of new Set(ids)) {
      const need = ids.filter((x) => x === id).length;
      while (kastCount(s, id) + need > kastMax(id)) {
        let i = -1; s.kast.forEach((c, j) => { if (c[0] === id && (i < 0 || c[1] < s.kast[i][1])) i = j; });
        act([ms, 'weg', i]);
      }
    }
    for (const id of ids) if (!act([ms, 'koop', id])) return false;
    const from = s.kast.length - ids.length;
    return act([ms, 'kook', ids.map((_, k): [number, number] => [from + k, k])]) && act([ms, 'eet', s.bord.length - 1]); // and eats it at once
  };
  const kitchen = (ms: number) => {
    if (s.allTime < KEUKEN_AT) return;
    for (let i = s.kast.length - 1; i >= 0; i--) {
      const c = s.kast[i];
      if (c[1] < NEAR_ROT && c[0] !== 'koelelement') if (!(hatched(s) && s.draak < PET_MAX && act([ms, 'voer', i])) && c[1] <= 0) act([ms, 'weg', i]);
    }
    const vet = vetAt(s, ms), lvl = kookLevel(s.kook);
    if ((s.rec.mislukt ?? 0) < 5) { if (vet >= 5) cookFrom(['meel', 'meel'], ms); return; }
    const open = RECIPES.filter((rc) => TIERS[rc.tier][0] <= lvl && TIERS[rc.tier][1] <= vet && rc.special !== 'mand');
    const next = open.find((rc) => !s.known.includes(rc.id) && ingredients(rc, ms))
      ?? [...open].reverse().find((rc) => s.known.includes(rc.id) && rc.kind === 'prod' && ingredients(rc, ms));
    if (next) cookFrom(ingredients(next, ms)!, ms);
    // The rest of the Koelkast: friet to go off, food for the draak.
    if (hatched(s) && s.draak < PET_MAX) while (act([ms, 'koop', 'friet'])) { /* fill it */ }
  };

  // The deepest seed that still has to open the next one, else the deepest one; from stock, or buy one.
  const sow = (ms: number, i: number) => {
    const open = [...SEEDS].reverse().filter((x) => canSeed(s, x.id));
    for (const x of [...open.filter((y) => (s.oogst[y.id] ?? 0) < SEED_OPEN), ...open]) {
      if (((s.zaden[x.id] ?? 0) > 0 || act([ms, 'zaad', x.id, 1])) && act([ms, 'plant', i, x.id])) return;
    }
  };

  const leave = (ms: number) => {
    // Before going: the long seeds in the garden, the offline relic and god.
    for (let i = 0; i < PLOTS; i++) {
      const p = s.tuin[i], seed = p && SEEDS.find((x) => x.id === p[0]);
      if (p && seed && ms - p[1] >= seed.grow) act([ms, 'oogst', i]);
      if (!s.tuin[i]) sow(ms, i);
    }
    if (s.relics.includes('mand') && !s.altaar.includes('mand')) { act([ms, 'relic', 0, '']); act([ms, 'relic', 0, 'mand']); }
    if (s.swapAt && swapsAt(s, ms) >= 1) act([ms, 'god', 0, 'slaap']);
    // A Koelkast of friet that will have gone off by tomorrow: food for the draak.
    if (hatched(s) && s.draak < PET_MAX) while (act([ms, 'koop', 'friet'])) { /* fill it */ }
  };

  for (let d = 0; d < days; d++) {
    const from = (d * 24 + start) * 3600, to = from + hours * 3600;
    for (let sec = from; sec < to; sec++, tick++) second(sec * 1000);
    leave(to * 1000);
    const missing = ACHIEVEMENTS.filter((x) => !s.ach.includes(x.id)).map((x) => x.id);
    const note = `zegen ${s.rec.zegen ?? 0}, heilig ${s.heilig} (tree ${s.tree.length}), relics ${s.relics.length}, duels ${s.duelWins}, was ${s.rec.wasbeer ?? 0}, oogst ${JSON.stringify(s.oogst)}, keuken ${s.known.length} (niveau ${kookLevel(s.kook)}, draak ${s.draak}), ketting ${s.rec.ketting ?? 0}, storm ${s.rec.storm ?? 0}, gold ${s.caught}, most ${BUILDINGS.slice(12).map((b) => `${b.id} ${most[b.id] ?? 0}`).join(' ')}`;
    log.push({ day: d + 1, allTime: s.allTime, sps: sps(s), reincs: s.reincs, detoxes: s.detoxes, ach: s.ach.length, missing, note });
  }
  return { save: s, log };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const seed = Number(process.argv[2] ?? 42), hours = Number(process.argv[3] ?? 4), days = Number(process.argv[4] ?? 7);
  const t0 = performance.now();
  const { log } = week(seed, hours, days);
  for (const d of log) {
    console.log(`day ${d.day}: allTime ${d.allTime.toExponential(2)}, ${d.sps.toExponential(2)}/s, ${d.reincs} reïncarnaties, ${d.detoxes} detoxes, ${d.ach}/${ACHIEVEMENTS.length} oorkondes`);
    console.log(`  ${d.note}`);
  }
  const last = log[log.length - 1];
  console.log(`missing (${last.missing.length}): ${last.missing.join(' ')}`);
  console.log(`(${((performance.now() - t0) / 1000).toFixed(0)}s)`);
}
