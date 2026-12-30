// Dutch uses the long scale: miljard is 1e9, biljoen 1e12.
const NAMES = ['miljoen', 'miljard', 'biljoen', 'biljard', 'triljoen', 'triljard', 'quadriljoen', 'quadriljard', 'quintiljoen', 'quintiljard',
  'sextiljoen', 'sextiljard', 'septiljoen', 'septiljard', 'octiljoen', 'octiljard', 'noniljoen', 'noniljard', 'deciljoen', 'deciljard'];
const SHORT = ['mln', 'mld', 'bln', 'bld', 'trln', 'trld', 'qdln', 'qdld', 'qtln', 'qtld', 'sxln', 'sxld', 'spln', 'spld', 'ocln', 'ocld', 'nnln', 'nnld', 'dcln', 'dcld'];
const nl = (n: number, digits: number, fixed = false) => n.toLocaleString('nl-NL', { maximumFractionDigits: digits, minimumFractionDigits: fixed ? digits : 0 });
const scaleOf = (n: number) => Math.floor(Math.log10(n) / 3) - 2;
const floorTo = (n: number, digits: number) => Math.floor(n * 10 ** digits) / 10 ** digits;

/**
 * 12.345 · 1,23 miljoen · 4,5 biljard; `dec` decimals below 100 (production per second).
 * `short`: prices and scores, 3 significant digits and an abbreviation (4,01 mln · 41,8 mld · 880 mln).
 */
export function fmt(n: number, dec = 0, short = false): string {
  if (n < 1e6) return nl(n < 100 ? n : Math.floor(n), n < 100 ? dec : 0);
  const i = scaleOf(n);
  if (i >= NAMES.length) return n.toExponential(2).replace('.', ',');
  const v = n / 10 ** (3 * i + 6);
  if (short) { const d = v < 10 ? 2 : v < 100 ? 1 : 0; return `${nl(floorTo(v, d), d, true)} ${SHORT[i]}`; }
  return `${nl(floorTo(v, 2), 2)} ${NAMES[i]}`;
}

/** A count in a small badge: 999 · 12k · 4,01 mln. */
export const compact = (n: number) => (n < 1e4 ? String(n) : n < 1e6 ? `${Math.floor(n / 1e3)}k` : fmt(n, 0, true));

/** 45 min · 3 u 5 min */
export const duration = (ms: number) => { const m = Math.max(0, Math.round(ms / 60_000)); return m < 60 ? `${m} min` : m % 60 ? `${Math.floor(m / 60)} u ${m % 60} min` : `${m / 60} u`; };

/** For the counter display: ['1,28', 'miljoen'] or ['12.345', '']. */
export function split(n: number): [string, string] {
  if (n < 1e6) return [nl(Math.floor(n), 0), ''];
  const i = scaleOf(n);
  if (i >= NAMES.length) return [n.toExponential(2).replace('.', ','), ''];
  return [nl(floorTo(n / 10 ** (3 * i + 6), 2), 2, true), NAMES[i]];
}
