import type { ReactNode } from 'react';
import { AVATARS } from '../../shared/index.ts';
import { fmt, split } from '../format';
import { Icon, type IconName } from './Icon';

// Small building blocks of the snackbar look. Screens compose these; styling lives in index.css under the same class names.

/** LED counter: the number big, its scale word ("miljoen") after it. */
export function Display({ value, unit = 'snacks' }: { value: number; unit?: string }) {
  const [big, scale] = split(value);
  return (
    <div className="display grooves" role="group" aria-label={`${fmt(value)} ${unit}`}>
      <span className="display__big" aria-hidden>{big}</span>
      <span className="display__unit" aria-hidden>{scale ? `${scale} ${unit}` : unit}</span>
    </div>
  );
}

/** Square automat door with an icon; `on` = affordable, `gold` = upgrade edge, `badge` = "×2". */
export function Door({ icon, on, gold, badge, rarity, size = 28 }: { icon: IconName; on?: boolean; gold?: boolean; badge?: string; rarity?: string; size?: number }) {
  return (
    <span className={`door${on ? ' door--on' : ''}${gold ? ' door--gold' : ''}${rarity ? ` door--${rarity}` : ''}${icon === 'locked' ? ' door--locked' : ''}`}>
      <Icon name={icon} size={size} stroke={1.75} />
      {badge && <span className="door__badge">{badge}</span>}
    </span>
  );
}

export const Price = ({ value, on }: { value: number; on: boolean }) => <span className={`price${on ? '' : ' price--off'}`}>{fmt(Math.ceil(value), 0, true)}</span>;

/** Segmented buttons; each option is [value, label]. */
export function Segmented<T extends string | number>({ label, options, value, onChange }: { label: string; options: [T, ReactNode][]; value: T; onChange: (v: T) => void }) {
  return (
    <div className="seg" role="group" aria-label={label}>
      {options.map(([v, text]) => <button key={String(v)} aria-pressed={v === value} onClick={() => onChange(v)}>{text}</button>)}
    </div>
  );
}

export function Switch({ label, on, onChange }: { label: string; on: boolean; onChange: (on: boolean) => void }) {
  return (
    <div className="setting">
      <span>{label}</span>
      <button className="switch" role="switch" aria-checked={on} aria-label={label} onClick={() => onChange(!on)}><span /></button>
    </div>
  );
}

const hash = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 0);
/** First letter of the name on the player's color (unknown colors, like old emoji avatars, get one from the id). */
export function Avatar({ name, av, id = name, size }: { name: string; av: string; id?: string; size?: number }) {
  const color = AVATARS.includes(av) ? av : AVATARS[hash(id) % AVATARS.length];
  return <span className="avatar" aria-hidden style={{ background: `var(--av-${color})`, ...(size && { width: size, height: size }) }}>{(name.trim()[0] ?? '?').toUpperCase()}</span>;
}

/** The red snackbar front used as a screen header. */
export function Front({ title, aside, children, vreet }: { title?: string; aside?: ReactNode; children?: ReactNode; vreet?: boolean }) {
  return (
    <header className={`front${vreet ? ' is-vreet' : ''}`}>
      <div className="front__inner">
        {title && <div className="top__meta"><h1 className="front__title">{title}</h1>{aside}</div>}
        {children}
      </div>
    </header>
  );
}
