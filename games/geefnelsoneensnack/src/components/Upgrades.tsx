import { useState } from 'react';
import { SAUS_AT, SWITCHES, SWITCH_SEC, UPGRADES, switchOn, upCost, sps, tapValue, type Save, type Upgrade } from '../../shared/index.ts';
import { RARITY_TEXT, SWITCH_TEXT, upgradeText } from '../data/names';
import { SNACKS } from '../data/snacks';
import { fmt } from '../format';
import { Door } from '../ui/parts';
import { Icon } from '../ui/Icon';

/** What buying it does right now: "+12,5% productie" or "+40 per tik". */
function effect(view: Save, u: Upgrade) {
  const after = { ...view, ups: [...view.ups, u.id] }, base = sps(view);
  if (u.id.startsWith('tap:')) return `Nu: +${fmt(tapValue(after) - tapValue(view), 1)} per tik`;
  const gain = base > 0 ? sps(after) / base - 1 : 0;
  return gain > 0 ? `Nu: +${fmt(gain * 100, gain < 0.1 ? 1 : 0)}% productie` : '';
}

/** Schakelaars (from gouden saus on): one at a time, an hour of production to switch on, off for free. */
function Schakelaars({ view, onSwitch }: { view: Save; onSwitch: (id: string) => void }) {
  if (view.allTime < SAUS_AT) return null;
  const price = sps(view) * SWITCH_SEC;
  return (
    <>
      <h3 className="section-title">Schakelaars <small>· één tegelijk</small></h3>
      <div className="choices">
        {SWITCHES.map((id) => {
          const on = switchOn(view, id), [name, desc] = SWITCH_TEXT[id];
          return (
            <button key={id} className="perk" aria-pressed={on} disabled={!on && price > view.snacks} onClick={() => onSwitch(id)}>
              <b>{name}{on ? ' · aan' : ''}</b>
              <small>{desc} · {on ? 'uitzetten is gratis' : `aan voor ${fmt(price, 0, true)} (een uur productie)`}</small>
            </button>
          );
        })}
      </div>
    </>
  );
}

/**
 * One featured upgrade to buy, the ones you can buy now and the ones to save for, and the snack menu.
 * `compact` (desktop): one row of tiles, the card only for a tile you clicked, no menu.
 */
export function Upgrades({ view, compact, onUpgrade, onSwitch }: { view: Save; compact?: boolean; onUpgrade: (id: string) => void; onSwitch: (id: string) => void }) {
  const open = UPGRADES.filter((u) => !view.ups.includes(u.id) && u.unlock(view)).sort((a, b) => upCost(view, a) - upCost(view, b));
  const now = open.filter((u) => upCost(view, u) <= view.snacks), later = open.filter((u) => upCost(view, u) > view.snacks);
  const [pick, setPick] = useState<string | null>(null);
  const sel = open.find((u) => u.id === pick) ?? (compact ? undefined : now[0] ?? later[0]);
  const hidden = UPGRADES.length - view.ups.length - open.length;
  const menu = SNACKS.map((s, i) => ({ s, on: !i || view.ups.includes(`menu:${s.id}`), cost: UPGRADES.find((u) => u.id === `menu:${s.id}`)?.cost ?? 0 }));
  const firstOff = menu.findIndex((m) => !m.on);

  const tile = (id: string, on: boolean) => {
    const u = open.find((x) => x.id === id)!, t = upgradeText(u, view), r = t.rarity && t.rarity !== 'gewoon' ? t.rarity : '';
    return (
      <button key={id} className={`door${on ? ' door--on' : ''}${r ? ` door--${r}` : ''}`} aria-pressed={sel?.id === id} aria-label={`${r ? `${RARITY_TEXT[r]}: ` : ''}${t.name}, ${fmt(upCost(view, u))} snacks`} onClick={() => setPick(id)}>
        <Icon name={t.icon} size={26} />{t.badge && <span className="door__badge">{t.badge}</span>}
      </button>
    );
  };
  const t = sel && upgradeText(sel, view), price = sel ? upCost(view, sel) : 0, rare = t?.rarity && t.rarity !== 'gewoon' ? t.rarity : '';
  const card = sel && t && (
    <div className="featured">
      <div className="featured__head">
        <Door icon={t.icon} badge={t.badge} rarity={rare} />
        <div>{rare && <p className={`rarity rarity--${rare}`}>{RARITY_TEXT[rare]}</p>}<h2>{t.name}</h2><p>{t.desc}</p>{effect(view, sel) && <p className="featured__now">{effect(view, sel)}</p>}</div>
      </div>
      <button className="btn btn--black" disabled={price > view.snacks} onClick={() => { onUpgrade(sel.id); setPick(null); }}>
        {price > view.snacks ? `Nog ${fmt(Math.ceil(price - view.snacks), 0, true)} sparen` : `Kopen voor ${fmt(price, 0, true)}`}
      </button>
    </div>
  );
  if (compact) {
    return (
      <>
        <h2 className="section-title section-title--split">Upgrades <small>{now.length} te koop</small></h2>
        <div className="tile-grid">{now.map((u) => tile(u.id, true))}{later.map((u) => tile(u.id, false))}</div>
        {card}
        <Schakelaars view={view} onSwitch={onSwitch} />
      </>
    );
  }
  return (
    <>
      {card || <p className="section-title">Niks te koop. Laat Nelson eerst wat meer eten.</p>}
      {now.length > 0 && <><h3 className="section-title">Nu te koop</h3><div className="tile-grid">{now.map((u) => tile(u.id, true))}</div></>}
      {(later.length > 0 || hidden > 0) && (
        <>
          <h3 className="section-title">Binnenkort <small>· sparen</small></h3>
          <div className="tile-grid">
            {later.map((u) => tile(u.id, false))}
            {hidden > 0 && <span className="door door--locked" role="img" aria-label="Nog onbekende upgrade"><Icon name="locked" size={24} stroke={1.9} /></span>}
          </div>
        </>
      )}
      <h3 className="section-title section-title--split">Op het menu <small className="num">{menu.filter((m) => m.on).length} van {menu.length}</small></h3>
      <div className="menu-list grooves">
        {menu.map(({ s, on, cost }, i) => (
          <span key={s.id} className={on ? 'is-on' : i === firstOff ? 'is-next' : ''}>
            {on || i <= firstOff + 1 ? s.name : '???'}
            {on ? <span role="img" aria-label="op het menu" className="tick"><Icon name="check" size={16} stroke={3} /></span> : <span className="num">{fmt(cost, 0, true)}</span>}
          </span>
        ))}
      </div>
      <Schakelaars view={view} onSwitch={onSwitch} />
    </>
  );
}
