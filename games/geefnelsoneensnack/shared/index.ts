import type { Action, Market, Save } from './game.ts';

export * from './game.ts';
export * from './keuken.ts';

export const AVATARS: readonly string[] = ['rood', 'blauw', 'groen', 'paars', 'roze', 'petrol', 'oranje', 'bruin']; // the color behind your letter
export const LOG_MAX = 500; // actions per checkpoint (taps within a second are one action): keeps a replay to a few ms
export const TOP = 50;
export const TOP_MIN = 1000; // all-time snacks before you show up on the boards: keeps out accounts that tapped twice and left

/** POST /api/join { name, av } → JoinReply; POST /api/checkpoint CheckpointBody → BoardReply. All send text/plain to skip CORS preflights. */
export interface CheckpointBody { id: string; token: string; seq: number; name: string; av: string; log: Action[]; rank?: boolean; market?: boolean } // market: send the beurs along
// reincs is missing from rows of a worker from before the reïncarnatie: read it as 0. levens is missing from rows written
// before the board showed Levens (a stored board, or a worker from before): show none.
export type TopRow = [id: string, name: string, av: string, allTime: number, sps: number, stomachs: number, reincs?: number, medal?: number, levens?: number]; // medal: the best season medal (1-5), 0 or left out for none
export interface BoardReply {
  ok: boolean;          // false: the server kept only part of the log (or none: seq didn't match); continue from `save`
  now: number;          // server clock, so the client can stamp actions in server time
  seq: number;
  save: Save;
  top: TopRow[];        // this season's board: allTime in its rows is snacks eaten this season
  rank: number | null;  // only when asked for
  ever?: { top: TopRow[]; rank: number | null }; // All-Time-Highs: allTime in its rows is the most that player ate in one season; rank only when asked for
  // ends: when the season ends; gold: golden snacks everyone caught this week, since the last Friday deadline (Feestweek).
  // shortcut: top and rank repeat the season's board for sites from before the weekly season; drop them once those are gone
  week: { top: TopRow[]; rank: number | null; ends: number; gold: number };
  koning?: { top: TopRow[]; rank: number | null }; // this week's board: allTime in its rows is snacks eaten since the last Friday deadline; rank only when asked for
  fame?: { season: number; top: TopRow[] }[]; // Hall of Fame: the top MEDAL_TOP of every season that has ended, newest first; only when asked for (rank)
  world: number;        // all players' all-time snacks together
  champ: { id: string | null; name?: string; next: number }; // Vrijdagfinale: this week's champion (who ate the most the week before Friday's deadline; name, since a season wipe drops them from top) and the next deadline
  market?: Market;      // when asked for
}
export interface JoinReply extends BoardReply { id: string; token: string }
/**
 * POST /api/gok GokBody → GokReply: the worker draws the roulette number for spin k (the save's gokN) and signs the bet.
 * A second request for the same k that day gets the first answer back, whatever its bet: no drawing again until you win.
 * 429: GOK_SPINS spins today already.
 */
export interface GokBody { id: string; token: string; k: number; bet: string; stake: number }
export interface GokReply { bet: string; stake: number; n: number; sig: string }
/**
 * POST /api/beurs BeursBody → BeursReply: the worker quotes the price of `good` now and signs the trade. The quote binds:
 * a checkpoint that comes QUOTE_MS after it without the trade gets it put in by the worker. 429: too many trades today.
 * POST /api/markt → Market: the beurs as it is now (the same for everyone).
 */
export interface BeursBody { id: string; token: string; good: string; side: 'koop' | 'verkoop'; part: number }
export interface BeursReply { good: string; side: 'koop' | 'verkoop'; part: number; price: number; at: number; sig: string; market: Market }
