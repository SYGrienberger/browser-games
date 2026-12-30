import { useEffect, useState } from 'react';
import { BEURS_RENTE, BEURS_SPREAD, GOODS, KOERS_MS, MARKET_STEPS, beursBonus, beursCap, beursLevel, beursSps, deadGoods, type Market, type Save } from '../../shared/index.ts';
import { GOOD_NAMES } from '../data/names';
import { duration, fmt } from '../format';
import { Segmented } from '../ui/parts';

const PER_HOUR = 3600_000 / KOERS_MS, CHART_H = 6; // the small chart: the last 6 hours, a point a price step
const PARTS: [number, string][] = [[0.25, '25%'], [0.5, '50%'], [1, 'Alles']];
const RANGES: [number, string][] = [[1, '1 uur'], [6, '6 uur'], [24, '24 uur']];
const LO = 0.3, HI = 2; // the price range the charts show (about 0.5-1.5, a hype or crash beyond: clipped)
const clip = (p: number) => Math.min(HI, Math.max(LO, p));
/** Beursnieuws and the notifications use these: at or above HIGH a good is dear, at or below LOW cheap. */
export const HIGH = 1.35, LOW = 0.65;
/** Snacks as time of your production: what a position is worth whatever your production is now. */
const span = (snacks: number, prod: number) => { const sec = prod > 0 ? snacks / prod : 0; return sec < 60 ? `${Math.round(sec)} sec` : duration(sec * 1000); };

/** The last `hours` of a good's prices (the last is now). */
const last = (prices: number[], hours: number) => prices.slice(-(hours * PER_HOUR + 1));

/** The price of a good over the last CHART_H hours, against 100 (the dashed line). */
function Chart({ prices }: { prices: number[] }) {
  const ps = last(prices, CHART_H), n = ps.length - 1, w = 52, h = 28, y = (p: number) => h - ((clip(p) - LO) / (HI - LO)) * h;
  const pts = ps.map((p, i) => `${((i / n) * w).toFixed(1)},${y(p).toFixed(1)}`);
  return (
    <svg className="beurs__chart" width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden>
      <line x1="0" x2={w} y1={y(1)} y2={y(1)} />
      <polyline points={pts.join(' ')} />
    </svg>
  );
}

/** The big chart of one good: the price over the last `hours`, 80/100/120 lines, and what you paid if you have some. */
function BigChart({ good, prices, hours, paid }: { good: string; prices: number[]; hours: number; paid: number }) {
  const ps = last(prices, hours), n = ps.length - 1, w = 300, h = 120, left = 26;
  const x = (i: number) => left + (i / n) * (w - left - 6), y = (p: number) => 6 + (1 - (clip(p) - LO) / (HI - LO)) * (h - 22);
  const lo = Math.min(...ps), hi = Math.max(...ps);
  return (
    <figure className="beurs__big">
      <svg viewBox={`0 0 ${w} ${h}`} role="img" aria-label={`${GOOD_NAMES[good]}: de laatste ${hours} uur tussen ${Math.round(lo * 100)} en ${Math.round(hi * 100)}, nu ${Math.round(ps[n] * 100)}`}>
        {[LOW, 1, HIGH].map((p) => (
          <g key={p} className={p === 1 ? 'is-mid' : undefined}>
            <line x1={left} x2={w - 6} y1={y(p)} y2={y(p)} />
            <text x={left - 4} y={y(p) + 3}>{Math.round(p * 100)}</text>
          </g>
        ))}
        {paid > 0 && <line className="beurs__paid" x1={left} x2={w - 6} y1={y(paid)} y2={y(paid)} />}
        <polyline points={ps.map((p, i) => `${x(i).toFixed(1)},${y(p).toFixed(1)}`).join(' ')} />
        <circle cx={x(n)} cy={y(ps[n])} r="3.5" />
        <text className="beurs__x" x={left} y={h - 2}>−{hours} u</text>
        <text className="beurs__x" x={w - 6} y={h - 2} textAnchor="end">nu</text>
      </svg>
      <figcaption>Laagste {Math.round(lo * 100)} · hoogste {Math.round(hi * 100)}{paid > 0 && <> · <span className="beurs__paid-key">jij kocht op {Math.round(paid * 100)}</span></>}</figcaption>
    </figure>
  );
}

/** The good that is failliet at t (until midnight), or ''. */
export const flopNow = (m: Market | null, t: number) => (m?.flop && t >= m.flop.at && t < m.flop.end ? m.flop.good : '');

/** One line of beursnieuws: a hype or crash (or the rumour of one), else the most extreme price now, else the biggest mover of the last hour. */
function news(m: Market, t: number) {
  const fl = m.flop, nm = fl && GOOD_NAMES[fl.good].toLowerCase();
  if (fl && t < fl.end) {
    const until = new Date(fl.end).toLocaleTimeString('nl-NL', { hour: '2-digit', minute: '2-digit' });
    return t < fl.at ? `Gerucht: Nelson kijkt scheef naar de ${nm}. Hij begint hem zat te worden...`
      : `${GOOD_NAMES[fl.good]} is failliet! Verkopen kan tot ${until}, daarna is hij niets meer waard.`;
  }
  const ev = m.event, name = ev && GOOD_NAMES[ev.good].toLowerCase();
  if (ev && t < ev.end) {
    const soon = t < ev.start;
    if (ev.kind === 'hype') return soon ? `Gerucht: binnenkort een tekort aan ${name}!` : `Tekort aan ${name}! De prijs schiet door het dak.`;
    return soon ? `Gerucht: er komt een berg ${name} aan.` : `Berg ${name} op de markt: de prijs keldert. Inslaan?`;
  }
  const ps = GOODS.map((g, i) => ({ g, p: m.prices[i][MARKET_STEPS], d: m.prices[i][MARKET_STEPS] / m.prices[i][MARKET_STEPS - PER_HOUR] - 1 })).filter((x) => x.g !== flopNow(m, t));
  const top = ps.reduce((a, b) => (b.p > a.p ? b : a)), low = ps.reduce((a, b) => (b.p < a.p ? b : a));
  if (top.p >= HIGH) return `Tekort aan ${GOOD_NAMES[top.g].toLowerCase()}! De prijs schiet omhoog.`;
  if (low.p <= LOW) return `${GOOD_NAMES[low.g]} spotgoedkoop. Inslaan?`;
  const mover = ps.reduce((a, b) => (Math.abs(b.d) > Math.abs(a.d) ? b : a));
  return `${GOOD_NAMES[mover.g]}: ${mover.d >= 0 ? '+' : '−'}${fmt(Math.abs(mover.d) * 100, 0)}% in een uur.`;
}

/**
 * Frituurvetbeurs: buy a good when it's cheap, sell when it's dear, all or part of it. Prices are shown as 100 = normal.
 * The market comes from the worker; while this is on screen it asks for the new one when a price step has passed.
 */
export function Beurs({ view, market, onTrade, onRefresh }: {
  view: Save; market: Market | null; onRefresh: () => void;
  onTrade: (good: string, side: 'koop' | 'verkoop', part: number) => Promise<void>;
}) {
  const [part, setPart] = useState(1);
  const [open, setOpen] = useState<string | null>(null);
  const [hours, setHours] = useState(6);
  const [busy, setBusy] = useState(false);
  const step = Math.floor(view.t / KOERS_MS), level = beursLevel(view);
  useEffect(() => { if (level && (!market || market.step < step)) onRefresh(); }, [level, step]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!level) {
    return <p className="section-title">De Frituurvetbeurs gaat open als je snackbar niveau 1 heeft. Geef hem gouden saus bij Automatiek.</p>;
  }
  if (!market) return <p className="section-title">Koersen ophalen...</p>;
  const dead = deadGoods(view, view.t), flop = flopNow(market, view.t);
  // In units (seconds of production at price 1); goods that went bankrupt are written off at the next trade, so they don't count.
  const held = Object.entries(view.beurs).filter(([g]) => !dead.includes(g)).reduce((a, [, [u]]) => a + u, 0);
  const cap = beursCap(view), prod = beursSps(view), bonus = beursBonus(view), room = Math.max(0, cap - held);
  const go = (g: string, side: 'koop' | 'verkoop') => { setBusy(true); void onTrade(g, side, part).finally(() => setBusy(false)); };
  return (
    <>
      <p className="section-title">Koop goedkoop, verkoop duur: 100 is normaal. Elk uur productie dat je inlegt geeft +{fmt(BEURS_RENTE * 100)}% productie. <a className="link" href="#uitleg">Hoe het werkt</a></p>
      <p className="section-title">{bonus > 0 && <><b>Beursbonus: +{fmt(bonus * 100, 1)}% productie</b> · </>}Nog in te leggen: {duration(room * 1000)} productie</p>
      <p className="beurs__news"><b>BEURSNIEUWS</b> {news(market, view.t)}</p>
      <div className="shop__bar shop__bar--gok">
        <span className="section-title">Kopen en verkopen:</span>
        <Segmented label="Hoeveel kopen of verkopen" options={PARTS} value={part} onChange={setPart} />
      </div>
      <ul className="beurs">
        {GOODS.map((g, i) => {
          if (flop === g && !view.beurs[g]?.[0]) return null; // failliet: gone from the list, unless you still have some to sell
          const prices = market.prices[i], p = prices[MARKET_STEPS], was = prices[MARKET_STEPS - PER_HOUR], [units, paid, pu] = dead.includes(g) ? [0, 0, 0] : view.beurs[g] ?? [0, 0, 0];
          const worth = units * p * prod * (1 - BEURS_SPREAD), change = p / was - 1;
          const buy = part * Math.min(view.snacks, room * p * prod * (1 + BEURS_SPREAD)), at = units ? pu / units : 0; // at: the price you bought at, on average
          return (
            <li key={g} className={open === g ? 'is-open' : undefined}>
              <button className="row__text beurs__name" aria-expanded={open === g} onClick={() => setOpen(open === g ? null : g)}>
                <span className="row__name">{GOOD_NAMES[g]} <span className="num">{Math.round(p * 100)}</span>{flop === g && <b className="beurs__fail"> FAILLIET</b>}</span>
                <span className="row__sub">
                  {view.beurs[g] && dead.includes(g) ? 'Failliet: je bezit niets meer van hem' : units > 0 ? `${worth >= paid ? '+' : '−'}${fmt(Math.abs(worth / paid - 1) * 100, 0)}% · jij: ${span(worth, prod)} productie`
                    : `${change >= 0 ? '+' : '−'}${fmt(Math.abs(change) * 100, 0)}% in een uur`}
                </span>
              </button>
              <Chart prices={prices} />
              <button className="small-btn" disabled={buy < 1 || busy || flop === g} onClick={() => go(g, 'koop')}
                aria-label={`Koop ${GOOD_NAMES[g]} voor ${fmt(buy)} snacks`}>Koop</button>
              <button className="small-btn" disabled={!units || busy} onClick={() => go(g, 'verkoop')}
                aria-label={`Verkoop ${part < 1 ? `${part * 100}% van` : 'al'} je ${GOOD_NAMES[g]} voor ${fmt(worth * part)} snacks`}>Verkoop</button>
              {open === g && (
                <div className="beurs__open">
                  <Segmented label="Periode" options={RANGES} value={hours} onChange={setHours} />
                  <BigChart good={g} prices={prices} hours={hours} paid={at} />
                  {units > 0 && <p className="beurs__mine">Je hebt {fmt(worth, 0, true)} snacks aan {GOOD_NAMES[g].toLowerCase()}: {span(worth, prod)} productie.</p>}
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </>
  );
}
