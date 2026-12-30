import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AWAY_MS, GOK_SLOTS, GOODS, KOERS_MS, LOG_MAX, MARKET_STEPS, advance, apply, beursLevel, localMarket, marketAt, migrate, newSave, zinNext,
  type Action, type BeursBody, type BeursReply, type BoardReply, type CheckpointBody, type GokBody, type GokReply, type JoinReply, type Market,
  type Save, type TopRow,
} from '../../shared/index.ts';

const KEY = 'nelson:game', SAVE_MS = 5000, HEARTBEAT_MS = 60_000, FRAME_MS = 100, SYNC_MS = 5 * 60_000, SYNC_AT = 250;
const MIN_GAP_MS = 5500; // the server refuses checkpoints closer together than 5s
const RETRY_MS = 15_000; // after a failed sync: try again after this, doubling up to SYNC_MS
type Rest<T> = T extends [number, ...infer R] ? R : never;
type Act = Rest<Action>; // an action without its timestamp
interface Account { id: string; token: string; seq: number }
interface Stored { save: Save; log: Action[]; acct: Account | null } // log: actions the server hasn't confirmed yet
export type Spin = { save: Save; bet: string; stake: number } | 'limit' | 'offline' | 'bad';
export type Trade = { save: Save; before: Save; price: number } | 'limit' | 'offline' | 'bad' | 'closed';
/** What the beurs screen needs from the game. */
export interface BeursApi { market: Market | null; trade: (good: string, side: 'koop' | 'verkoop', part: number) => Promise<Trade>; refresh: () => void }
export interface Board { fame: NonNullable<BoardReply['fame']>; top: TopRow[]; rank: number | null; ever: { top: TopRow[]; rank: number | null } | null; koning: { top: TopRow[]; rank: number | null } | null; world: number; week: BoardReply['week']; champ: BoardReply['champ']; at: number } // at: when it arrived

function load(): Stored {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Stored | null;
    if (s?.save?.v === 1 && Array.isArray(s.log)) return { ...s, save: migrate(s.save) };
  } catch { /* storage blocked or corrupt: start over */ }
  return { save: newSave(Date.now(), Math.floor(Math.random() * 2 ** 32)), log: [], acct: null };
}

/**
 * The player's save and its sync with the leaderboard. Every change is an apply() of an action stamped in server time
 * and appended to the log; every SYNC_MS (and when the tab hides) the log goes to the server, which replays it.
 * `view` is the save advanced to now, re-rendered every FRAME_MS. onAway(earned) fires when you come back after AWAY_MS.
 */
export function useGame(api: string | undefined, profile: { name: string; av: string }, onAway: (earned: number, awayMs: number) => void) {
  const g = useRef<Stored & { before: Save | null; sealed: number; skew: number; busy: boolean; lastSync: number; fails: number; retry?: number }>(null!);
  g.current ??= { ...load(), before: null, sealed: 0, skew: 0, busy: false, lastSync: 0, fails: 0 };
  const [save, setSave] = useState(g.current.save);
  const [board, setBoard] = useState<Board | null>(null);
  const [offline, setOffline] = useState(false); // the last sync failed
  const [market, setMarket] = useState<Market | null>(null); // the beurs, from the worker (made here without one)
  const [now, setNow] = useState(Date.now);
  const latest = useRef({ profile, onAway });
  latest.current = { profile, onAway };

  const fns = useMemo(() => {
    const G = () => g.current;
    const store = () => { const { save, log, acct } = G(); try { localStorage.setItem(KEY, JSON.stringify({ save, log, acct })); } catch { /* storage blocked */ } };
    const commit = (s: Save) => { G().save = s; setSave(s); };
    // Server time, never before the save: a clock set back pauses production instead of getting every action rejected.
    const clock = () => Math.max(Date.now() + G().skew, G().save.t);
    const push = (a: Action) => {
      const r = apply(G().save, a);
      if (!r) return null;
      G().before = G().save;
      G().log.push(a);
      commit(r);
      if (G().log.length >= SYNC_AT) void sync();
      return r;
    };
    const act = (...a: Act) => push([clock(), ...a] as Action);
    // Taps within a second become one action, so a checkpoint replays ~1 action per second of tapping, not 20.
    // `snack`: what the bakje feeds him, so a tap with what Nelson has zin in counts double.
    const tap = (snack?: string) => {
      const s = G(), t = clock(), last = s.log.at(-1);
      // Not across a golden effect or an Eetwedstrijd ending, into a Groenteverse visit or a new zin: merged taps count at
      // the first one's time. Nor with another snack.
      const ends = last ? [...s.save.buffs.map((b) => b.until), s.save.duel?.until ?? Infinity, s.save.groenAt || Infinity, zinNext(last[0])] : [];
      if (last?.[1] === 'tap' && last[3] === snack && s.before && s.log.length > s.sealed && t - last[0] < 1000 && !ends.some((u) => u <= t)) {
        const merged: Action = snack === undefined ? [last[0], 'tap', last[2] + 1] : [last[0], 'tap', last[2] + 1, snack];
        const r = apply(s.before, merged);
        if (r) { s.log[s.log.length - 1] = merged; commit(r); }
        return r;
      }
      return snack === undefined ? act('tap', 1) : act('tap', 1, snack);
    };

    const post = async <T,>(path: string, body: unknown): Promise<[number, T | null]> => {
      const r = await fetch(api + path, { method: 'POST', body: JSON.stringify(body), headers: { 'Content-Type': 'text/plain' } }); // text/plain: no CORS preflight
      return [r.status, r.ok ? await r.json() as T : null];
    };
    const body = (n: number, rank = false): CheckpointBody => {
      const s = G(), { name, av } = latest.current.profile;
      return { id: s.acct!.id, token: s.acct!.token, seq: s.acct!.seq, name, av, log: s.log.slice(0, n), rank, market: beursLevel(s.save) > 0 };
    };
    /**
     * Continues from the server's save plus whatever happened after the n actions it got (all of them, or after its
     * last good one when it didn't take them all). A save edited by hand snaps back here.
     */
    const receive = (r: BoardReply, acct: Account, n: number) => {
      const s = G(), rest = r.ok ? s.log.slice(n) : s.log.filter((a) => a[0] > r.save.t);
      s.acct = { ...acct, seq: r.seq };
      s.skew = r.now - Date.now();
      s.lastSync = Date.now();
      let x = migrate(r.save); // an older worker (mid-deploy) sends a save without the newest fields
      s.log = [];
      s.before = null;
      for (const a of rest) { const y = apply(x, a); if (y) { s.before = x; x = y; s.log.push(a); } }
      commit(x);
      if (r.market) setMarket(r.market);
      setBoard((b) => ({ fame: r.fame ?? b?.fame ?? [], top: r.top, ever: r.ever ? { ...r.ever, rank: r.ever.rank ?? b?.ever?.rank ?? null } : b?.ever ?? null, koning: r.koning ? { ...r.koning, rank: r.koning.rank ?? b?.koning?.rank ?? null } : b?.koning ?? null, world: r.world, champ: r.champ, rank: r.rank ?? b?.rank ?? null, week: { ...r.week, rank: r.week.rank ?? b?.week.rank ?? null }, at: Date.now() }));
      store();
    };
    const sync = async (rank = false) => {
      const s = G();
      if (!api || s.busy) return;
      const later = (ms: number) => { clearTimeout(s.retry); s.retry = window.setTimeout(() => void sync(rank), ms); };
      const wait = s.lastSync + MIN_GAP_MS - Date.now();
      if (wait > 0) return later(wait); // e.g. a name typed right after joining, or back on the tab right after the beacon
      // A failed sync is retried soon (15s, 30s, ... up to SYNC_MS) instead of at the next SYNC_MS tick, so the board comes back by itself.
      const failed = () => { s.fails++; setOffline(true); later(Math.min(SYNC_MS, RETRY_MS * 2 ** (s.fails - 1))); };
      s.busy = true;
      try {
        if (!s.acct) {
          const [, r] = await post<JoinReply>('/api/join', latest.current.profile);
          // shortcut: progress made before the first join (API unreachable on the first visit) is dropped; replay it into the join if that bites
          if (r) { s.log = []; receive({ ...r, ok: false }, { id: r.id, token: r.token, seq: r.seq }, 0); }
          return;
        }
        const n = Math.min(s.log.length, LOG_MAX), acct = s.acct;
        s.sealed = n; // the server is replaying these: don't merge taps into them
        const [status, r] = await post<BoardReply>('/api/checkpoint', body(n, rank)).finally(() => { s.sealed = 0; });
        if (status === 401) s.acct = null; // account gone (a wiped preview, say): join again next time
        else if (r) { receive(r, acct, n); s.fails = 0; setOffline(false); }
        else if (status === 429) later(MIN_GAP_MS); // too soon after another checkpoint (another tab, the beacon): just wait
        else failed();
      } catch { failed(); } finally { s.busy = false; }
    };
    const beacon = () => {
      store();
      if (api && G().acct && G().log.length && Date.now() - G().lastSync >= MIN_GAP_MS && navigator.sendBeacon(api + '/api/checkpoint', JSON.stringify(body(LOG_MAX)))) {
        G().lastSync = Date.now(); // the server counts it: the sync when you come back waits its turn instead of being refused
      }
    };
    /** A Snackroulette spin: the worker draws the number (without a leaderboard there's no worker: drawn here). */
    const spin = async (bet: string, stake: number): Promise<Spin> => {
      const s = G(), done = (r: Save | null, b = bet, st = stake) => (r ? { save: r, bet: b, stake: st } : 'bad' as const);
      if (!api) return done(act('gok', bet, stake, Math.floor(Math.random() * GOK_SLOTS), ''));
      if (!s.acct) return 'offline';
      try {
        const [status, r] = await post<GokReply>('/api/gok', { id: s.acct.id, token: s.acct.token, k: s.save.gokN, bet, stake } satisfies GokBody);
        if (!r) return status === 429 ? 'limit' : 'offline';
        // An earlier draw for this spin that never made it into the save comes back as it was: that's the one that counts.
        return done(act('gok', r.bet, r.stake, r.n, r.sig), r.bet, r.stake);
      } catch { return 'offline'; }
    };
    /** The beurs now: from the worker when its step is newer than the one we have (without one: made here). */
    const refreshMarket = async () => {
      const step = Math.floor((Date.now() + G().skew) / KOERS_MS);
      if (!api) return setMarket((m) => (m?.step === step ? m : marketAt(localMarket, Date.now())));
      try { const [, r] = await post<Market>('/api/markt', {}); if (r) setMarket(r); } catch { /* offline: keep what we have */ }
    };
    /** A beurs trade at the price the worker quotes now (without one: the local market's). */
    const trade = async (good: string, side: 'koop' | 'verkoop', part: number): Promise<Trade> => {
      const s = G(), before = s.save;
      const done = (r: Save | null, price: number): Trade => (r ? { save: r, before, price } : 'bad');
      if (!api) {
        const m = marketAt(localMarket, Date.now()), price = m.prices[GOODS.indexOf(good as (typeof GOODS)[number])][MARKET_STEPS];
        setMarket(m);
        const at = Math.max(clock(), s.save.quoteAt + 1);
        return done(push([at, 'beurs', good, side, part, price, at, '']), price);
      }
      if (!s.acct) return 'offline';
      try {
        const [status, r] = await post<BeursReply>('/api/beurs', { id: s.acct.id, token: s.acct.token, good, side, part } satisfies BeursBody);
        if (!r) return status === 429 ? 'limit' : status === 409 ? 'closed' : 'offline';
        setMarket(r.market);
        // The quote binds: if it doesn't go in here (nothing to sell any more, say), the worker puts it in at the next checkpoint.
        return done(push([Math.max(clock(), r.at), 'beurs', r.good, r.side, r.part, r.price, r.at, r.sig]), r.price);
      } catch { return 'offline'; }
    };
    const exportCode = () => G().acct && `${G().acct!.id}.${G().acct!.token}`;
    /** Switches to the account behind a code from another device; false when the server doesn't know it. */
    const importCode = async (code: string) => {
      const m = code.trim().match(/^([0-9a-f]{10})\.([0-9a-f]{32})$/);
      if (!api || !m || G().busy) return false;
      const acct = { id: m[1], token: m[2], seq: -1 }; // a seq that never matches: the server answers with its save
      try {
        const [, r] = await post<BoardReply>('/api/checkpoint', { ...latest.current.profile, ...acct, log: [], rank: true } satisfies CheckpointBody);
        if (!r) return false;
        G().log = [];
        receive({ ...r, ok: false }, acct, 0);
        return true;
      } catch { return false; }
    };
    return { act, tap, spin, trade, refreshMarket, sync, store, beacon, exportCode, importCode, clock };
  }, [api]);

  useEffect(() => {
    const { act, sync, store, beacon, clock } = fns;
    const back = () => {
      if (document.visibilityState !== 'visible') return beacon();
      const s = g.current.save;
      if (clock() - s.seen > AWAY_MS) {
        const before = advance(s, s.seen + AWAY_MS).snacks;
        const r = act('hb');
        if (r) latest.current.onAway(r.snacks - before, r.t - s.seen);
      }
      void sync();
    };
    back();
    const frame = setInterval(() => setNow(Date.now()), FRAME_MS);
    const persist = setInterval(store, SAVE_MS);
    const beat = setInterval(() => document.visibilityState === 'visible' && act('hb'), HEARTBEAT_MS);
    const up = setInterval(() => document.visibilityState === 'visible' && sync(), SYNC_MS);
    document.addEventListener('visibilitychange', back);
    addEventListener('pagehide', beacon);
    return () => {
      [frame, persist, beat, up].forEach(clearInterval);
      document.removeEventListener('visibilitychange', back);
      removeEventListener('pagehide', beacon);
    };
  }, [fns]);

  return { save, view: advance(save, now + g.current.skew), board, offline, market, ...fns };
}
