import type { ReactNode } from 'react';
import { fmt } from '../format';
import { Display } from '../ui/parts';

interface Props {
  snacks: number;
  perSecond: number;
  perTap: number;
  world: number | null;
  vreet: boolean;
  compact?: boolean;   // desktop, on screens other than the snackbar
  nav?: ReactNode;     // desktop: the menu sits in the front
}

/** The snackbar front: your snacks on the LED display, production, and (desktop) the menu. */
export function Top({ snacks, perSecond, perTap, world, vreet, compact, nav }: Props) {
  const rate = perSecond < 1000 ? fmt(perSecond, 1) : fmt(perSecond);
  if (nav) {
    return (
      <header className={`front${vreet ? ' is-vreet' : ''}${compact ? ' front--compact' : ''}`}>
        <div className="front__inner">
          <span className="front__brand">GEEF NELSON{compact ? ' ' : <br />}EEN SNACK</span>
          <Display value={snacks} />
          <div className="top__stats top__stats--desk">
            <span className="top__rate"><span className="num">{rate}</span> <small>per seconde</small></span>
            {!compact && <span className="top__extra">{vreet ? 'Vreetbui · alles ×7' : `+${fmt(perTap)} per tik`}{world !== null && ` · Wereld ${fmt(world, 0, true)}`}</span>}
          </div>
          {nav}
        </div>
      </header>
    );
  }
  return (
    <header className={`front${vreet ? ' is-vreet' : ''}`}>
      <div className="front__inner">
        <div className="top__meta">
          <span className="top__brand">GEEF NELSON EEN SNACK</span>
          {world !== null && <span>Wereld: {fmt(world)}</span>}
        </div>
        <Display value={snacks} />
        <div className="top__stats">
          <span><span className="num">{rate}</span> per seconde</span>
          <span className="top__chip">{vreet ? '×7' : `+${fmt(perTap)} per tik`}</span>
        </div>
      </div>
    </header>
  );
}
