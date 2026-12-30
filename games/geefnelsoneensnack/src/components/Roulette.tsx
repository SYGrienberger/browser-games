import { useEffect, useRef, useState } from 'react';
import { GOK_AT, GOK_MAX_SEC, GOK_SLOTS, GOK_SPINS, gokLeft, gokMax, gokPays, gokSpinsLeft, type Save } from '../../shared/index.ts';
import { sounds } from '../audio/SoundEngine';
import { duration, fmt } from '../format';
import type { Spin } from '../hooks/useGame';
import { Segmented } from '../ui/parts';

const PARTS: [number, string][] = [[0.1, '10%'], [0.25, '25%'], [0.5, '50%'], [1, 'Alles']];
const BETS: [id: string, name: string, pays: string][] = [
  ['frikandel', 'Frikandel', 'oneven · ×2'], ['kroket', 'Kroket', 'even · ×2'],
  ['d1', '1 t/m 12', '×3'], ['d2', '13 t/m 24', '×3'], ['d3', '25 t/m 36', '×3'], ['n', 'Eén getal', '×36'],
];
const SPIN_MS = 900;
const kind = (n: number) => (n === 0 ? 'nelson' : n % 2 ? 'frikandel' : 'kroket');
const KIND_TEXT: Record<string, string> = { nelson: 'NELSON', frikandel: 'FRIKANDEL', kroket: 'KROKET' };

const FAIL: Record<Exclude<Spin, object>, [string, string]> = {
  limit: ['Genoeg gedraaid voor vandaag', `Je kunt ${GOK_SPINS} keer per dag draaien. Morgen weer!`],
  offline: ['Geen verbinding', 'De roulette draait alleen online. Probeer het zo nog eens.'],
  bad: ['Dat ging mis', 'Probeer het nog eens.'],
};

/**
 * Snackroulette: pick a bet and how much of your max stake, spin. The worker draws the number while the wheel rolls;
 * it rolls for at least SPIN_MS (not with reduced motion), and the toast waits for it.
 */
export function Roulette({ view, onSpin, flash }: { view: Save; onSpin: (bet: string, stake: number) => Promise<Spin>; flash: (title: string, body?: string) => void }) {
  const [part, setPart] = useState(0.25);
  const [bet, setBet] = useState('frikandel');
  const [num, setNum] = useState(17);
  const [rolling, setRolling] = useState<number | null>(null);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => clearInterval(timer.current), []);
  if (view.allTime < GOK_AT) return <p className="section-title">De Snackroulette gaat open bij {fmt(GOK_AT)} snacks ooit.</p>;

  const max = gokMax(view), stake = Math.floor(max * part), left = gokLeft(view), spins = gokSpinsLeft(view), id = bet === 'n' ? `n${num}` : bet;
  const spin = async () => {
    sounds.squeak();
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, end = Date.now() + (calm ? 0 : SPIN_MS);
    clearInterval(timer.current);
    setRolling(calm ? -1 : Math.floor(Math.random() * GOK_SLOTS));
    if (!calm) timer.current = window.setInterval(() => setRolling(Math.floor(Math.random() * GOK_SLOTS)), 70);
    const r = await onSpin(id, stake);
    await new Promise((ok) => setTimeout(ok, Math.max(0, end - Date.now())));
    clearInterval(timer.current);
    setRolling(null);
    if (typeof r === 'string') return flash(...FAIL[r]);
    const n = r.save.gokLast, won = r.stake * gokPays(r.bet, n);
    if (won) { sounds.horn(); flash('Gewonnen!', `+${fmt(won - r.stake)} snacks. Het rad stopte op ${n}.`); }
    else flash(n === 0 ? 'Nelson pakt de pot!' : 'Verloren...', `−${fmt(r.stake)} snacks. Het rad stopte op ${n}.`);
  };
  const shown = rolling ?? view.gokLast;

  return (
    <>
      <p className="section-title">Zet in en draai. Op 0 pakt Nelson de hele pot. Per keer zet je max {duration(GOK_MAX_SEC * 1000)} productie in.</p>
      <div className="gok">
        <div className={`gok__wheel${shown >= 0 ? ` gok--${kind(shown)}` : ''}${rolling !== null ? ' is-rolling' : ''}`} aria-live="polite" aria-busy={rolling !== null}>
          <span className="num">{shown >= 0 ? shown : '?'}</span>
          <small>{shown >= 0 ? KIND_TEXT[kind(shown)] : rolling !== null ? 'DE BAL ROLT' : 'NOG NIET GEDRAAID'}</small>
        </div>
        <div className="gok__net">
          <span>Je saldo aan de tafel</span>
          <b className="num">{view.gokNet >= 0 ? '+' : '−'}{fmt(Math.abs(view.gokNet), 0, true)}</b>
          <small>Vandaag nog {duration(Math.max(0, left) * 1000)} productie in te zetten, {spins} keer draaien</small>
        </div>
      </div>
      <div className="choices gok-bets" role="group" aria-label="Waar zet je op in">
        {BETS.map(([b, name, pays]) => (
          <button key={b} className="perk" aria-pressed={bet === b} onClick={() => setBet(b)}><b>{name}</b><small>{pays}</small></button>
        ))}
      </div>
      {bet === 'n' && (
        <label className="gok__num">Getal
          <select className="field" value={num} onChange={(e) => setNum(Number(e.target.value))}>
            {Array.from({ length: 36 }, (_, i) => <option key={i + 1} value={i + 1}>{i + 1}</option>)}
          </select>
        </label>
      )}
      <div className="shop__bar shop__bar--gok">
        <Segmented label="Hoeveel inzetten" options={PARTS} value={part} onChange={setPart} />
        <span className="num">{fmt(stake, 0, true)}</span>
      </div>
      <button className="btn btn--black" disabled={stake < 1 || spins < 1 || rolling !== null} onClick={() => void spin()}>
        {left <= 0 || spins < 1 ? 'Genoeg gegokt voor vandaag' : stake < 1 ? 'Te weinig snacks' : `Draaien voor ${fmt(stake, 0, true)}`}
      </button>
    </>
  );
}
