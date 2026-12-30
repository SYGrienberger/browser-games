// Balance check: a greedy player taps N times a second, grabs every golden snack, takes on every challenger it can beat
// and always buys what pays back soonest.
// Run `node shared/sim.ts` to print the pacing; game.test.ts asserts the targets.
import { KEUKEN_AT, vetAt, BUILDINGS, DUEL_MS, GULL_MAX, MOL_N, UFO_HITS, WAS_HITS, molHere, ufoHere, wasHere, TAP_EXTRA, TAP_FULL, UPGRADES, upCost, active, apply, zinIn, cost, duelNeed, newSave, sps, tapValue, type Action, type Save } from './game.ts';

/** Plays from `start` until `hours` pass or `stop` says so; `sec` is when it stopped. */
export function simulate(taps: number, hours: number, start = newSave(0, 42), stop = (_: Save) => false) {
  let s = start;
  const t0 = start.t / 1000;
  const buys: [sec: number, id: string][] = [];
  const reached = new Map<number, number>(); // allTime power of 10 -> second
  const income = (x: Save) => sps(x) + (Math.min(taps, TAP_FULL) + Math.max(0, taps - TAP_FULL) * TAP_EXTRA) * tapValue(x);
  const act = (a: Action) => { const r = apply(s, a); if (!r) throw new Error(`rejected ${JSON.stringify(a)}`); s = r; };

  let sec = 0;
  while (++sec <= hours * 3600 && !stop(s)) {
    const ms = (t0 + sec) * 1000;
    const zin = zinIn(s, ms); // it feeds him what he has zin in
    act(taps ? (zin ? [ms, 'tap', taps, zin] : [ms, 'tap', taps]) : [ms, 'hb']);
    if (ms >= s.goldenAt) act([ms, 'gold', s.golden]);
    if (!s.duel && s.duelAt && ms >= s.duelAt && taps * DUEL_MS / 1000 >= duelNeed(s)) act([ms, 'duel', s.duelN]);
    // Idle: let them all land, then chase them off. Tapping: they lower every tap, so chase them off at once, but keep a
    // golden one for a Vreetbui (a combo).
    for (let i = s.gulls.length; i--;) {
      if (taps ? !s.gullG[i] || active(s, 'vreet') || s.gulls.length >= GULL_MAX : s.gulls.length >= GULL_MAX) act([ms, 'pop', i]);
    }
    // Beestjes: chase the wasbeer, hit every mole, shoot the ufo (the kat stays: the bot taps calmly).
    if (wasHere(s, ms)) for (let i = s.wasHits; i < WAS_HITS; i++) act([ms, 'wasbeer']);
    if (molHere(s, ms)) for (let i = s.molGot; i < MOL_N; i++) act([ms, 'mol']);
    if (ufoHere(s, ms)) for (let i = s.ufoHits; i < UFO_HITS; i++) act([ms, 'ufo']);
    // Keuken: a Frikandel whenever there's vet for it (clear the Koelkast, buy gehakt and meel, cook).
    if (s.allTime >= KEUKEN_AT && vetAt(s, ms) >= 10) {
      const tryAct = (a: Action) => { const r = apply(s, a); if (r) s = r; return !!r; };
      while (s.kast.length && tryAct([ms, 'weg', 0])) { /* empty it */ }
      if (tryAct([ms, 'koop', 'gehakt']) && tryAct([ms, 'koop', 'meel'])) { if (tryAct([ms, 'kook', [[0, 0], [1, 1]]])) tryAct([ms, 'eet', s.bord.length - 1]); } // and eats it at once
    }
    for (;;) {
      const now = income(s);
      let best: { a: Action; c: number; score: number } | null = null;
      const consider = (a: Action, c: number, after: Save) => {
        const gain = income(after) - now;
        const score = Math.max(0, c - s.snacks) / Math.max(now, 0.1) + c / gain;
        if (gain > 0 && (!best || score < best.score)) best = { a, c, score };
      };
      for (const b of BUILDINGS) {
        const owned = s.owned[b.id] ?? 0;
        consider([ms, 'buy', b.id, 1], cost(b, owned), { ...s, owned: { ...s.owned, [b.id]: owned + 1 } });
      }
      for (const u of UPGRADES) if (!s.ups.includes(u.id) && u.unlock(s)) consider([ms, 'up', u.id], upCost(s, u), { ...s, ups: [...s.ups, u.id] });
      const pick = best as { a: Action; c: number } | null;
      if (!pick || pick.c > s.snacks) break;
      act(pick.a);
      buys.push([sec, pick.a[2] as string]);
    }
    const p = Math.floor(Math.log10(Math.max(1, s.allTime)));
    for (let i = 1; i <= p; i++) if (!reached.has(i)) reached.set(i, sec);
  }
  return { save: s, buys, reached, sec: sec - 1 };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const taps = Number(process.argv[2] ?? 5), hours = Number(process.argv[3] ?? 4);
  const { save, buys, reached } = simulate(taps, hours);
  const t = (sec: number) => `${Math.floor(sec / 60)}m${String(sec % 60).padStart(2, '0')}`;
  console.log(`${taps} taps/s, ${hours}h: ${buys.length} purchases, ${save.golden} golden snacks passed, ${sps(save).toExponential(2)}/s`);
  for (const [p, sec] of reached) console.log(`  allTime 1e${p} at ${t(sec)}`);
  const first = new Map<string, number>();
  for (const [sec, id] of buys) if (!first.has(id)) first.set(id, sec);
  for (const [id, sec] of first) if (!id.includes(':')) console.log(`  first ${id} at ${t(sec)}`);
  const gaps = buys.filter(([sec]) => sec <= 3600).map(([sec], i, a) => sec - (a[i - 1]?.[0] ?? 0));
  console.log(`  longest wait between purchases in hour 1: ${Math.max(...gaps)}s`);
}
