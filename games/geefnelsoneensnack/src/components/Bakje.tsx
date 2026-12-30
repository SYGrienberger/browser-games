import { useEffect, useRef } from 'react';
import type { Snack } from '../data/snacks';

/** Je bakje: the snacks on your menu; the chosen one is what a tap feeds Nelson. `zin`: the one he wants now (taps count double). */
export function Bakje({ snacks, current, zin, zinX, left, onPick }: { snacks: Snack[]; current: Snack; zin: string | null; zinX: number; left: number; onPick: (s: Snack) => void }) {
  const mark = useRef<HTMLSpanElement>(null), zx = zinX.toLocaleString('nl-NL', { maximumFractionDigits: 1 });
  // On a phone the bakje scrolls sideways: bring the snack he wants into view when it changes.
  useEffect(() => {
    const chip = mark.current?.parentElement?.querySelector<HTMLElement>('.chip.is-zin'), row = chip?.parentElement;
    if (!chip || !row) return;
    const a = chip.offsetLeft - row.scrollLeft, b = a + chip.offsetWidth;
    if (a < 0 || b > row.clientWidth) row.scrollTo({ left: chip.offsetLeft - (row.clientWidth - chip.offsetWidth) / 2, behavior: 'smooth' });
  }, [zin]);
  return (
    <>
      <span className="bakje__label" ref={mark}>Je bakje</span>
      {snacks.map((s) => (
        <button key={s.id} className={`chip${s.id === zin ? ' is-zin' : ''}`} aria-pressed={s === current} onClick={() => onPick(s)}
          aria-label={s.id === zin ? `${s.name}: hier heeft Nelson zin in, tikken ×${zx}` : undefined}>
          {s.name.toLowerCase()}{s.id === zin && <span className="badge">zin! ×{zx}</span>}
        </button>
      ))}
      {left > 0 && <span className="bakje__more">+{left} op<br />het menu</span>}
    </>
  );
}
