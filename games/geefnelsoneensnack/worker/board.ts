import { DurableObject } from 'cloudflare:workers';
import {
  AVATARS, DEMAND_DECAY, flopOf, marketFlop, FLOP_FROM_DAY, DAY_MS, beursCap, beursUnits, demandFactor, GOK_SLOTS, GOK_SPINS, GOODS, HYPE_SLOT, KOERS_MS, LOG_MAX, MARKET_STEPS, QUOTE_MS, TOP, TOP_MIN, apply, deadlineOf, feestFor, gokBet,
  bestMedal, MEDAL_TOP, marketAt, marketNews, migrate, newSave, nextSeason, advance, seasonEnd, seasonOf, SEIZOEN_MIN, sps, weekOf,
  type Action, type BeursBody, type BeursReply, type BoardReply, type CheckpointBody, type GokBody, type GokReply, type JoinReply, type Market,
  type MarketRandom, type Save, type TopRow,
} from '../shared/index.ts';
import type { Env } from './index';

const SKEW_MS = 10_000;          // how far ahead of the server clock an action may be stamped
const MIN_GAP_MS = 5_000;        // between checkpoints of one player
const JOINS_PER_HOUR = 10;       // per IP
const QUOTES_PER_DAY = 200;      // beurs trades per player
const WINDOW = 48;               // steps of randomness a price needs (marketPrice's slow drift)

const hex = (b: ArrayBuffer | Uint8Array) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
const randomHex = (bytes: number) => hex(crypto.getRandomValues(new Uint8Array(bytes)));
const hash = async (token: string) => hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(token)));
const cleanName = (n: unknown) => String(n ?? '').replace(/[^\p{L}\p{N} _-]/gu, '').trim().slice(0, 16) || 'Anoniem';
const cleanAv = (a: unknown) => (AVATARS.includes(a as string) ? (a as string) : AVATARS[0]);
/** A roulette number, 0 to GOK_SLOTS - 1, from crypto randomness (rejection sampling: no modulo bias). */
const drawGok = () => {
  const top = Math.floor(2 ** 32 / GOK_SLOTS) * GOK_SLOTS;
  for (;;) { const x = crypto.getRandomValues(new Uint32Array(1))[0]; if (x < top) return x % GOK_SLOTS; }
};

interface Row { token: string; seq: number; save: string; all_time: number; ever: number; week: number; week_gold: number; week_base: number; week_score: number; quotes: string; [k: string]: SqlStorageValue }
type Quote = { sig: string; a: Action };
type Ranked = { id: string; name: string; av: string; score: number; sps: number; save: string };
const toRow = (r: Ranked): TopRow => { const s = migrate(JSON.parse(r.save) as Save); return [r.id, r.name, r.av, r.score, r.sps, s.stomachs, s.reincs, bestMedal(s), s.levens]; };

/**
 * The leaderboard: one row per player with their last verified save. A checkpoint replays the player's actions
 * through the shared rules (apply) from that save, so the board only holds progress the rules allow.
 * Budget per checkpoint: 2 requests (Worker + this DO) and ~4 rows written (player row, its two index entries, world total).
 * The season and All-Time-Highs tops are kept in memory: this object is the only writer, so they stay exact.
 * Season score = the save's all-time snacks (all_time); All-Time-Highs = your record, the most you ate in one season
 * (ever), which a checkpoint raises when this season or one it rolls over beats it, and a season's end leaves alone.
 * Feestweek: golden snacks caught this week (week_gold; `week` holds the Friday deadline it counts from), summed in memory, set every save's `feest` after its replay,
 * so the rules stay a pure function of the save; it rides on the player row, so it costs no extra row writes.
 * Vrijdagfinale (de weekkoning): each player's snacks eaten since the last Friday deadline ride on their row (week_score,
 * and week_base: the deadline it counts from), so they cost no extra row writes; the week's top is kept in memory. The
 * first request after a deadline crowns that week's #1 (2 meta rows, once a week); their saves get `kampioen` until the
 * next deadline.
 * Seizoenen (a month each): the first request after a season's deadline snapshots every player's all-time score into `seasons` (one row)
 * and zeroes the board columns (one UPDATE over all rows, once per season); a checkpoint then rolls each save over at the
 * deadline, ranked against that snapshot: the actions before it count for the old season, the rest for the new one.
 * Snackroulette: /api/gok draws the number and signs it with a key that never leaves this object (1 row, written once);
 * a checkpoint rejects a spin whose signature doesn't match. Per spin: 2 requests, no rows written.
 * Frituurvetbeurs: one market for everyone, its randomness an HMAC of the step under that same key, so nobody can see a
 * price coming and nothing is stored. /api/markt sends it, and a checkpoint that asks; /api/beurs quotes and signs a
 * trade, which binds: a checkpoint QUOTE_MS after it gets it put in if the client left it out. Per trade: 2 requests, no rows.
 */
export class Board extends DurableObject<Env> {
  private sql = this.ctx.storage.sql;
  private top: TopRow[] = [];
  private fame: { season: number; top: TopRow[] }[] = []; // Hall of Fame, newest first
  private ever: TopRow[] = [];  // All-Time-Highs: everyone's best season
  private week = { wk: -1, gold: 0 }; // the week (its starting Friday deadline) the golden snack count is for, and that count
  private world = 0;
  private champ = { at: 0, id: null as string | null };
  private koning = { at: 0, top: [] as TopRow[] }; // this week's board (since deadline `at`): snacks eaten this week
  private champName = ''; // in memory: after a season wipe the champion isn't in `top` to read it from
  private lastCheckpoint = new Map<string, number>();
  // shortcut: in-memory, so an eviction resets the per-IP join limit; move to a table if joins get abused
  private joins = new Map<string, number[]>();
  private gokKey!: CryptoKey;
  // Roulette draws handed out today, per player: asking again for the same spin gets the same answer.
  // shortcut: in-memory, so an eviction (or midnight UTC) lets a player who held back a losing spin draw it again; store
  // the draws in a table if that gets abused
  private draws = new Map<string, { day: number; spins: number; ks: Map<number, GokReply> }>();
  // Beurs trades quoted today and the last quote's time, per player. The quotes not yet in a save are on the player's
  // row (quotes), so they bind across an eviction. shortcut: the day's count is in memory, so an eviction resets it
  private quoted = new Map<string, { day: number; n: number; last: number }>();
  private steps = new Map<number, Float64Array>();
  private slots = new Map<number, Float64Array>();
  private prices: Market | null = null; // this step's prices, worked out once
  // Vraag per good (see DEMAND_X): trades add to it, each step it fades and sets that step's factor.
  // shortcut: saved once per step, so trades since the last step are lost if this object restarts
  private demand = new Float64Array(GOODS.length);
  private settled = 0;                                  // the last step with a factor
  private factors = new Map<number, Float64Array>();

  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    this.sql.exec(`CREATE TABLE IF NOT EXISTS players (id TEXT PRIMARY KEY, token TEXT NOT NULL, name TEXT NOT NULL, av TEXT NOT NULL,
      seq INTEGER NOT NULL, save TEXT NOT NULL, all_time REAL NOT NULL, sps REAL NOT NULL)`);
    this.sql.exec('CREATE INDEX IF NOT EXISTS players_all_time ON players (all_time DESC)');
    for (const col of ["quotes TEXT NOT NULL DEFAULT '[]'", 'week INTEGER NOT NULL DEFAULT 0', 'week_base REAL NOT NULL DEFAULT 0', 'week_score REAL NOT NULL DEFAULT 0', 'week_gold REAL NOT NULL DEFAULT 0']) {
      try { this.sql.exec(`ALTER TABLE players ADD COLUMN ${col}`); } catch { /* already there */ }
    }
    let fresh = false; // ever: the best season score; existing players start from this season's
    try { this.sql.exec('ALTER TABLE players ADD COLUMN ever REAL NOT NULL DEFAULT 0'); fresh = true; } catch { /* already there */ }
    if (fresh) {
      // The leaderboard week became the season: this week's golden snacks carry over into it (one write per player, once).
      const now = Date.now();
      this.sql.exec('UPDATE players SET ever = all_time, week = CASE WHEN week = ? THEN ? ELSE -1 END', weekOf(now), seasonOf(now));
    }
    this.sql.exec('DROP INDEX IF EXISTS players_week'); // was (week, week_score): week_score changed every checkpoint
    this.sql.exec('CREATE INDEX IF NOT EXISTS players_season ON players (week)');
    this.sql.exec('CREATE INDEX IF NOT EXISTS players_ever ON players (ever DESC)');
    this.sql.exec('CREATE TABLE IF NOT EXISTS meta (k TEXT PRIMARY KEY, v REAL NOT NULL)');
    this.sql.exec('CREATE TABLE IF NOT EXISTS seasons (n INTEGER PRIMARY KEY, scores TEXT NOT NULL)'); // all-time scores at the end of season n, high to low
    try { this.sql.exec("ALTER TABLE seasons ADD COLUMN top TEXT NOT NULL DEFAULT '[]'"); } catch { /* already there */ } // and its top MEDAL_TOP rows
    this.sql.exec('CREATE TABLE IF NOT EXISTS market (k TEXT PRIMARY KEY, v TEXT NOT NULL)'); // demand: 'state' and the factors of the last steps
    this.sql.exec('CREATE TABLE IF NOT EXISTS secrets (k TEXT PRIMARY KEY, v TEXT NOT NULL)');
    ctx.blockConcurrencyWhile(async () => {
      let key = this.sql.exec<{ v: string }>("SELECT v FROM secrets WHERE k = 'gok'").toArray()[0]?.v;
      if (!key) { key = randomHex(32); this.sql.exec("INSERT INTO secrets (k, v) VALUES ('gok', ?)", key); }
      this.gokKey = await crypto.subtle.importKey('raw', new TextEncoder().encode(key), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
      const w = this.sql.exec<{ v: number }>("SELECT v FROM meta WHERE k = 'world'").toArray()[0];
      this.world = w?.v ?? 0;
      const meta = (k: string) => this.sql.exec<{ v: number }>('SELECT v FROM meta WHERE k = ?', k).toArray()[0]?.v;
      const at = meta('champ_at'), id = meta('champ');
      // First start: nobody is champion until the first deadline after this deploy.
      if (at === undefined) this.saveChamp({ at: deadlineOf(Date.now()), id: null });
      else this.champ = { at, id: id ? id.toString(16).padStart(10, '0') : null };
      if (this.champ.id) this.champName = this.sql.exec<{ name: string }>('SELECT name FROM players WHERE id = ?', this.champ.id).toArray()[0]?.name ?? '';
      const saved = (k: string) => this.sql.exec<{ v: string }>('SELECT v FROM market WHERE k = ?', k).toArray()[0]?.v;
      try {
        const st = JSON.parse(saved('state') ?? 'null') as { demand: number[]; settled: number } | null, hist = JSON.parse(saved('hist') ?? '{}') as Record<string, number[]>;
        if (st) { this.demand = Float64Array.from(st.demand); this.settled = st.settled; }
        for (const [n, f] of Object.entries(hist)) this.factors.set(Number(n), Float64Array.from(f));
      } catch { /* unreadable: start without demand */ }
      this.fame = this.sql.exec<{ n: number; top: string }>('SELECT n, top FROM seasons ORDER BY n DESC').toArray().map((r) => ({ season: r.n, top: JSON.parse(r.top) as TopRow[] }));
      this.top = this.sql.exec<Ranked>('SELECT id, name, av, all_time AS score, sps, save FROM players WHERE all_time >= ? ORDER BY all_time DESC LIMIT ?', TOP_MIN, TOP).toArray().map(toRow);
      this.ever = this.sql.exec<Ranked>('SELECT id, name, av, ever AS score, sps, save FROM players WHERE ever >= ? ORDER BY ever DESC LIMIT ?', TOP_MIN, TOP).toArray().map(toRow);
      this.weekly();
    });
  }

  private saveChamp(c: { at: number; id: string | null }) {
    this.champ = c;
    this.sql.exec("INSERT OR REPLACE INTO meta (k, v) VALUES ('champ_at', ?), ('champ', ?)", c.at, c.id ? parseInt(c.id, 16) : 0);
  }

  /**
   * Crowns who ate the most in the week before the last Friday deadline, once that deadline has passed.
   * shortcut: uses each player's count as of their last checkpoint, and a checkpoint sent just before the deadline but
   * arriving after it counts for the new week; snapshot at the deadline with a timer if that ever matters
   */
  private crown() {
    const d = deadlineOf(Date.now());
    if (this.champ.at >= d) return;
    const best = this.sql.exec<{ id: string; name: string }>('SELECT id, name FROM players WHERE week_base = ? AND week_score >= ? ORDER BY week_score DESC LIMIT 1', d - 7 * DAY_MS, TOP_MIN).toArray()[0];
    this.saveChamp({ at: d, id: best?.id ?? null });
    this.champName = best?.name ?? '';
  }

  /** This week's board, started over when a Friday deadline has passed. */
  private weekly() {
    const d = deadlineOf(Date.now());
    if (this.koning.at !== d) {
      this.koning = { at: d, top: this.sql.exec<Ranked>('SELECT id, name, av, week_score AS score, sps, save FROM players WHERE week_base = ? AND week_score >= ? ORDER BY week_score DESC LIMIT ?', d, TOP_MIN, TOP).toArray().map(toRow) };
    }
    return d;
  }

  /**
   * Once a season has ended: snapshots the scores it ended with and starts the boards over. Saves roll over when their
   * player next checkpoints. shortcut: the snapshot is each player's score at their last checkpoint, so progress since then
   * isn't ranked; checkpoints come every few minutes, so snapshot at the deadline with a timer if that ever matters
   */
  private rollSeason() {
    const c = seasonOf(Date.now());
    if (c < 1 || this.sql.exec('SELECT 1 FROM seasons WHERE n = ?', c - 1).toArray().length) return;
    const scores = this.sql.exec<{ all_time: number }>('SELECT all_time FROM players WHERE all_time >= ? ORDER BY all_time DESC', SEIZOEN_MIN).toArray().map((r) => r.all_time);
    const best = this.sql.exec<Ranked>('SELECT id, name, av, all_time AS score, sps, save FROM players WHERE all_time >= ? ORDER BY all_time DESC LIMIT ?', SEIZOEN_MIN, MEDAL_TOP).toArray().map((r, i): TopRow => { const t = toRow(r); t[7] = i + 1; return t; });
    this.sql.exec('INSERT INTO seasons (n, scores, top) VALUES (?, ?, ?)', c - 1, JSON.stringify(scores), JSON.stringify(best));
    this.fame = [{ season: c - 1, top: best }, ...this.fame];
    this.sql.exec('UPDATE players SET all_time = 0, sps = 0');
    this.top = [];
  }

  /** The save rolled over to each season that has ended since it began, at that season's deadline. */
  private rolled(save: Save, upTo: number): Save {
    while (save.seizoen < seasonOf(upTo)) {
      const end = seasonEnd(save.seizoen), last = save.t < end ? advance(save, end) : save;
      const row = this.sql.exec<{ scores: string }>('SELECT scores FROM seasons WHERE n = ?', save.seizoen).toArray()[0];
      const scores: number[] = row ? JSON.parse(row.scores) : [];
      const rank = scores.filter((x) => x > last.allTime).length + 1;
      // No snapshot (nobody checked in after that deadline): unranked, which is the bonus and no medal.
      save = nextSeason(last, end, crypto.getRandomValues(new Uint32Array(1))[0], row ? rank : null);
    }
    return save;
  }

  async join(name: unknown, av: unknown, ip: string): Promise<JoinReply | null> {
    const now = Date.now(), recent = (this.joins.get(ip) ?? []).filter((t) => now - t < 3600_000);
    if (recent.length >= JOINS_PER_HOUR) return null;
    this.joins.set(ip, [...recent, now]);
    this.crown();
    this.rollSeason();
    const id = randomHex(5), token = randomHex(16), save = this.stamp(newSave(now, crypto.getRandomValues(new Uint32Array(1))[0]), id);
    const n = cleanName(name), a = cleanAv(av);
    this.sql.exec('INSERT INTO players (id, token, name, av, seq, save, all_time, sps, week) VALUES (?, ?, ?, ?, 0, ?, 0, 0, ?)', id, await hash(token), n, a, JSON.stringify(save), deadlineOf(now));
    return { id, token, ...this.reply(id, true, 0, save, 0, 0, false) };
  }

  private async hmac(text: string) {
    return new Uint8Array(await crypto.subtle.sign('HMAC', this.gokKey, new TextEncoder().encode(text)));
  }
  private async sign(id: string, k: number, bet: string, stake: number, n: number) {
    return hex(await this.hmac(`${id}|${k}|${bet}|${stake}|${n}`)).slice(0, 32);
  }
  private async signQuote(id: string, a: unknown[]) {
    return hex(await this.hmac(`beurs|${id}|${a[2]}|${a[3]}|${a[4]}|${a[5]}|${a[6]}`)).slice(0, 32);
  }

  /** The randomness of HYPE_SLOT n, worked out once: six numbers in [0, 1). */
  private async slot(n: number) {
    if (this.slots.has(n)) return;
    const b = await this.hmac(`hype|${n}`);
    this.slots.set(n, Float64Array.from({ length: 6 }, (_, k) => new DataView(b.buffer).getUint32(4 * k) / 2 ** 32));
  }
  /** The good Nelson is tired of on `day` (UTC day number), and when. */
  private async flopOn(day: number) {
    await this.slot(day * 4);
    await this.slot((day - 1) * 4);
    return flopOf(this.slots.get(day * 4), this.slots.get((day - 1) * 4), day);
  }
  /** The save with the flops of the days that have ended since the last one it has, so its next beurs action writes them off. */
  private async withFlops(save: Save): Promise<Save> {
    const today = Math.floor(Date.now() / DAY_MS), flops = [...save.flops];
    for (let d = Math.max(save.flopDay + 1, today - 400); d < today; d++) {
      const f = await this.flopOn(d);
      if (f) flops.push(`${GOODS[f.good]}:${d}`);
    }
    return save.flopDay >= today - 1 ? save : { ...save, flops, flopDay: today - 1 };
  }

  /** Fades the demand step by step up to `step` and sets each step's factor; saves it (2 rows) when a step has passed. */
  private settle(step: number) {
    if (!this.settled) this.settled = step - 1;
    if (step <= this.settled) return;
    for (let n = Math.max(this.settled + 1, step - MARKET_STEPS); n <= step; n++) {
      for (let i = 0; i < this.demand.length; i++) this.demand[i] *= DEMAND_DECAY;
      this.factors.set(n, Float64Array.from(this.demand, demandFactor).map((x) => Math.round(x * 1e4) / 1e4));
    }
    this.settled = step;
    const hist: Record<number, number[]> = {};
    for (const n of [...this.factors.keys()]) { if (n < step - MARKET_STEPS) this.factors.delete(n); else hist[n] = [...this.factors.get(n)!]; }
    this.sql.exec("INSERT OR REPLACE INTO market (k, v) VALUES ('state', ?), ('hist', ?)", JSON.stringify({ demand: [...this.demand], settled: step }), JSON.stringify(hist));
  }

  /** The market now: its randomness is worked out (and kept) for the steps and slots it needs. */
  async market(): Promise<Market> {
    const now = Date.now(), step = Math.floor(now / KOERS_MS), from = step - MARKET_STEPS - WINDOW;
    this.settle(step);
    const rand: MarketRandom = { step: (n) => this.steps.get(n)!, slot: (n) => this.slots.get(n)!, demand: (n) => this.factors.get(n) };
    if (this.prices?.step === step) return { ...this.prices, event: marketNews(rand, now), flop: marketFlop(rand, now) }; // a rumour can start mid-step
    for (let n = from; n <= step; n++) {
      if (!this.steps.has(n)) { const b = await this.hmac(`koers|${n}`); this.steps.set(n, Float64Array.from({ length: GOODS.length }, (_, i) => (b[2 * i] * 256 + b[2 * i + 1]) / 65536 - 0.5)); }
      await this.slot(Math.floor((n * KOERS_MS) / HYPE_SLOT));
    }
    for (const n of this.steps.keys()) if (n < from) this.steps.delete(n);
    const today = Math.floor(now / DAY_MS);
    for (let d = today - 2; d <= today; d++) await this.slot(d * 4); // the days a flop is worked out from
    for (const n of this.slots.keys()) if (n * HYPE_SLOT < Math.min(from * KOERS_MS - HYPE_SLOT, (today - 3) * DAY_MS)) this.slots.delete(n);
    return (this.prices = marketAt(rand, now));
  }

  /** Quotes a beurs trade at the price now. 'limit': QUOTES_PER_DAY today already. */
  async beurs(b: BeursBody): Promise<BeursReply | 'auth' | 'limit' | 'bad' | 'closed'> {
    const i = GOODS.indexOf(b?.good as (typeof GOODS)[number]);
    if (typeof b?.id !== 'string' || typeof b.token !== 'string' || i < 0 || (b.side !== 'koop' && b.side !== 'verkoop')
      || typeof b.part !== 'number' || !(b.part > 0 && b.part <= 1)) return 'bad';
    const row = this.sql.exec<{ token: string; quotes: string }>('SELECT token, quotes FROM players WHERE id = ?', b.id).toArray()[0];
    if (!row || row.token !== await hash(b.token)) return 'auth';
    const now = Date.now(), day = Math.floor(now / DAY_MS), open = JSON.parse(row.quotes) as Quote[];
    let q = this.quoted.get(b.id);
    if (!q) this.quoted.set(b.id, q = { day, n: 0, last: Math.max(0, ...open.map((x) => x.a[0])) });
    if (q.day !== day) Object.assign(q, { day, n: 0 });
    if (q.n >= QUOTES_PER_DAY) return 'limit';
    const fl = await this.flopOn(day); // nobody buys what Nelson is tired of
    if (b.side === 'koop' && fl && GOODS[fl.good] === b.good && now >= fl.at) return 'closed';
    const market = await this.market(), price = market.prices[i][MARKET_STEPS], at = q.last = Math.max(now, q.last + 1);
    const a = [at, 'beurs', b.good, b.side, b.part, price, at, ''] as unknown[];
    a[7] = await this.signQuote(b.id, a);
    q.n++;
    // Read again (a checkpoint may have used some during the awaits above), with no await before the write.
    const fresh = JSON.parse(this.sql.exec<{ quotes: string }>('SELECT quotes FROM players WHERE id = ?', b.id).one().quotes) as Quote[];
    this.sql.exec('UPDATE players SET quotes = ? WHERE id = ?', JSON.stringify([...fresh, { sig: a[7], a }]), b.id); // 1 row: the quote binds even if this object restarts
    return { good: b.good, side: b.side, part: b.part, price, at, sig: a[7] as string, market };
  }

  /** Draws spin k of the Snackroulette. 'limit': GOK_SPINS spins today already. */
  async gok(b: GokBody): Promise<GokReply | 'auth' | 'limit' | 'bad'> {
    if (typeof b?.id !== 'string' || typeof b.token !== 'string' || !Number.isInteger(b.k) || b.k < 0 || !gokBet(b.bet)
      || typeof b.stake !== 'number' || !(b.stake >= 1 && b.stake < Infinity)) return 'bad';
    const row = this.sql.exec<{ token: string }>('SELECT token FROM players WHERE id = ?', b.id).toArray()[0];
    if (!row || row.token !== await hash(b.token)) return 'auth';
    const day = Math.floor(Date.now() / DAY_MS);
    if (this.draws.size > 10_000) for (const [id, d] of this.draws) if (d.day !== day) this.draws.delete(id);
    let d = this.draws.get(b.id);
    if (!d || d.day !== day) this.draws.set(b.id, d = { day, spins: 0, ks: new Map() });
    const had = d.ks.get(b.k);
    if (had) return had;
    if (d.spins >= GOK_SPINS) return 'limit';
    const n = drawGok(), r = { bet: b.bet, stake: b.stake, n, sig: await this.sign(b.id, b.k, b.bet, b.stake, n) };
    d.spins++;
    d.ks.set(b.k, r);
    return r;
  }

  /** 'auth': unknown player or wrong token; 'busy': too soon after the last one. */
  async checkpoint(b: CheckpointBody): Promise<BoardReply | 'auth' | 'busy' | 'bad'> {
    if (typeof b?.id !== 'string' || typeof b.token !== 'string' || !Number.isInteger(b.seq) || !Array.isArray(b.log) || b.log.length > LOG_MAX) return 'bad';
    const row = this.sql.exec<Row>('SELECT token, seq, save, all_time, ever, week, week_gold, week_base, week_score, quotes FROM players WHERE id = ?', b.id).toArray()[0];
    if (!row || row.token !== await hash(b.token)) return 'auth';
    const now = Date.now();
    if (now - (this.lastCheckpoint.get(b.id) ?? 0) < MIN_GAP_MS) return 'busy';
    this.lastCheckpoint.set(b.id, now);
    this.crown();
    this.rollSeason();
    const wkAt = this.weekly(), week0 = row.week_base === wkAt ? row.week_score : 0; // snacks eaten this week before this checkpoint

    let save = await this.withFlops(migrate(JSON.parse(row.save) as Save));
    // Another device or tab moved on (or the client is importing its code): nothing applies, it continues from ours.
    if (b.seq !== row.seq) return this.reply(b.id, false, row.seq, this.stamp(save, b.id), row.ever, week0, !!b.rank);
    const caught = save.caught;
    let gained = 0, from = save.allTime, best = row.ever; // snacks eaten this checkpoint, for the world total: a rollover starts the count again
    let ok = true;
    // Beurs quotes the client left out go in anyway, at their own time: a quote binds. That's every one older than
    // QUOTE_MS, and every one older than a quote that is in the log (which would otherwise shut it out).
    const log = [...b.log as unknown[]], mine = new Set<unknown>();
    let open = JSON.parse(row.quotes) as Quote[];
    const quoted = log.filter((a): a is unknown[] => Array.isArray(a) && a[1] === 'beurs');
    const inLog = new Set(quoted.map((a) => a[7])), lastAt = Math.max(0, ...quoted.map((a) => Number(a[6]) || 0));
    for (const { sig, a } of open) {
      if ((a[0] >= now - QUOTE_MS && a[0] >= lastAt) || inLog.has(sig) || a[0] <= save.quoteAt) continue;
      const at = log.findIndex((x) => Array.isArray(x) && (x[0] as number) > a[0]), prev = log[(at < 0 ? log.length : at) - 1] as unknown[] | undefined;
      const put = [...a]; put[0] = Math.max(a[0], (prev?.[0] as number | undefined) ?? 0, save.t);
      mine.add(put);
      log.splice(at < 0 ? log.length : at, 0, put);
    }
    for (const a of log) {
      // A roulette spin needs this object's signature on its number: a client can't pick its own. A beurs trade needs
      // its quote's, within QUOTE_MS of it (apply sees to once).
      const signed = !Array.isArray(a) || (a[1] !== 'gok' && a[1] !== 'beurs') || mine.has(a)
        || (a[1] === 'gok' ? a[5] === await this.sign(b.id, save.gokN, a[2], a[3], a[4])
          : (a[0] as number) <= (a[6] as number) + QUOTE_MS && a[7] === await this.signQuote(b.id, a));
      if (Array.isArray(a) && typeof a[0] === 'number' && save.seizoen < seasonOf(a[0])) { // this action is in a later season
        const was = save, ended = advance(was, seasonEnd(was.seizoen)).allTime; save = this.rolled(save, a[0]); gained += ended - from; from = 0; best = Math.max(best, ended);
      }
      const next = Array.isArray(a) && signed && (a[0] as number) <= now + SKEW_MS ? apply(save, a as Action) : null;
      if (!next) { if (mine.has(a)) continue; ok = false; break; } // a quote put in that no longer fits (no snacks): it lapses
      if ((a as unknown[])[1] === 'beurs') { // a trade that went through moves the market: its size as a part of the trader's limit, buying up, selling down
        const i = GOODS.indexOf((a as unknown[])[2] as (typeof GOODS)[number]), cap = beursCap(next);
        if (i >= 0 && cap > 0) this.demand[i] += (beursUnits(next) - beursUnits(save)) / cap;
      }
      save = next;
    }
    if (save.seizoen < seasonOf(now)) { const was = save, ended = advance(was, seasonEnd(was.seizoen)).allTime; save = this.rolled(save, now); gained += ended - from; from = 0; best = Math.max(best, ended); }
    gained += save.allTime - from;
    const put = new Set([...mine].map((a) => (a as unknown[])[7]));
    // Read again (a quote may have come in during the awaits above), with no await before the write below.
    open = (JSON.parse(this.sql.exec<{ quotes: string }>('SELECT quotes FROM players WHERE id = ?', b.id).one().quotes) as Quote[])
      .filter(({ sig, a }) => a[0] > save.quoteAt && !put.has(sig) && a[0] > now - DAY_MS); // in the save, put in, or lapsed
    const wk = this.feestWeek(); // a new week starts the golden snack count over
    const gold0 = row.week === wk ? row.week_gold : 0, gold = gold0 + Math.max(0, save.caught - caught);
    this.week.gold += gold - gold0;
    const d = this.draws.get(b.id);
    if (d) for (const k of d.ks.keys()) if (k < save.gokN) d.ks.delete(k); // spun: done with
    save = this.stamp(save, b.id);
    const name = cleanName(b.name), av = cleanAv(b.av), rate = sps(save), seq = row.seq + 1, ever = Math.max(best, save.allTime);
    if (b.id === this.champ.id) this.champName = name;
    this.world += gained;
    const week = week0 + gained;
    this.sql.exec('UPDATE players SET name = ?, av = ?, seq = ?, save = ?, all_time = ?, ever = ?, sps = ?, week = ?, week_gold = ?, week_base = ?, week_score = ?, quotes = ? WHERE id = ?',
      name, av, seq, JSON.stringify(save), save.allTime, ever, rate, wk, gold, wkAt, week, JSON.stringify(open), b.id);
    this.sql.exec("INSERT OR REPLACE INTO meta (k, v) VALUES ('world', ?)", this.world);
    this.rankIn([b.id, name, av, save.allTime, rate, save.stomachs, save.reincs, bestMedal(save), save.levens], ever, week);
    return this.reply(b.id, ok, seq, save, ever, week, !!b.rank, b.market ? await this.market() : undefined);
  }

  // Scores never go down (within a season, for the season's), so whoever falls off the end really is below the top TOP.
  // Players under TOP_MIN snacks stay off a board (they still get their own rank).
  private rankIn(row: TopRow, ever: number, week: number) {
    const merge = (top: TopRow[], r: TopRow) => r[3] < TOP_MIN ? top : [...top.filter((x) => x[0] !== r[0]), r].sort((a, b) => b[3] - a[3]).slice(0, TOP);
    this.top = merge(this.top, row);
    this.ever = merge(this.ever, [row[0], row[1], row[2], ever, row[4], row[5], row[6], row[7]]);
    this.koning.top = merge(this.koning.top, [row[0], row[1], row[2], week, row[4], row[5], row[6], row[7]]);
  }

  /** The Feestweek now (its starting Friday deadline); its golden snack count is reloaded from the table when a new one has started. */
  private feestWeek() {
    const wk = deadlineOf(Date.now());
    if (this.week.wk !== wk) this.week = { wk, gold: this.sql.exec<{ n: number | null }>('SELECT SUM(week_gold) AS n FROM players WHERE week = ?', wk).one().n ?? 0 };
    return wk;
  }

  /** The save with what the server decides in it: this week's Feestweek goals, koning or not (a new object only when they changed). */
  private stamp(save: Save, id: string): Save {
    this.feestWeek();
    const feest = feestFor(this.week.gold), kampioen = this.champ.id === id ? 1 : 0;
    return save.feest === feest && save.kampioen === kampioen ? save : { ...save, feest, kampioen };
  }

  private reply(id: string, ok: boolean, seq: number, save: Save, ever: number, week: number, rank: boolean, market?: Market): BoardReply {
    this.feestWeek();
    const wkAt = this.weekly();
    const place = (top: TopRow[], count: () => number) => { const i = top.findIndex((x) => x[0] === id); return i >= 0 ? i + 1 : count() + 1; };
    const mine = rank ? place(this.top, () => this.sql.exec<{ n: number }>('SELECT COUNT(*) AS n FROM players WHERE all_time > ?', save.allTime).one().n) : null;
    return {
      ok, now: Date.now(), seq, save, market, top: this.top, rank: mine, fame: rank ? this.fame : undefined, world: this.world, champ: { id: this.champ.id, name: this.champName, next: deadlineOf(Date.now()) + 7 * DAY_MS },
      ever: { top: this.ever, rank: rank ? place(this.ever, () => this.sql.exec<{ n: number }>('SELECT COUNT(*) AS n FROM players WHERE ever > ?', ever).one().n) : null },
      week: { top: this.top, rank: mine, ends: seasonEnd(seasonOf(Date.now())), gold: this.week.gold },
      // shortcut: no index on week_score (it changes every checkpoint, and an index entry would be a row write each time), so
      // this count scans the table; it only runs when the Ranglijst asks. Add an index if the table grows past ~100k players.
      koning: { top: this.koning.top, rank: rank ? place(this.koning.top, () => this.sql.exec<{ n: number }>('SELECT COUNT(*) AS n FROM players WHERE week_base = ? AND week_score > ?', wkAt, week).one().n) : null },
    };
  }
}
