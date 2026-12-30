import { useState } from 'react';
import { GOK_AT, SAUS_AT, UPGRADES, upCost, type Market, type Save } from '../../shared/index.ts';
import { Segmented } from '../ui/parts';
import { Automatiek } from './Automatiek';
import { Beurs } from './Beurs';
import { Roulette } from './Roulette';
import type { Spin } from '../hooks/useGame';
import { Upgrades } from './Upgrades';

interface Props {
  view: Save;
  wide: boolean;
  focus: string | null;
  onBuy: (id: string, n: number) => void;
  onUpgrade: (id: string) => void;
  onSwitch: (id: string) => void;
  onLevel: (id: string) => void;
  onTrade: (good: string, side: 'koop' | 'verkoop', part: number) => Promise<void>;
  market: Market | null;
  onRefresh: () => void;
  onSpin: (bet: string, stake: number) => Promise<Spin>;
  flash: (title: string, body?: string) => void;
  tab0?: 'auto' | 'up' | 'beurs'; // the tab a phone opens on (a beurs notification opens the Beurs)
}

/** Upgrades unlocked and affordable right now: the badge on the Upgrades tab and on Winkel in the phone menu. */
export const upgradesToBuy = (view: Save) => UPGRADES.filter((u) => !view.ups.includes(u.id) && u.unlock(view) && upCost(view, u) <= view.snacks).length;

const AMOUNTS: [number, string][] = [[1, '×1'], [10, '×10'], [100, '×100']];

/** Phone: its own page (Winkel) with Automatiek / Upgrades / Beurs tabs. Desktop: the right column next to Nelson. */
export function Shop({ view, wide, focus, onBuy, onUpgrade, onSwitch, onLevel, onTrade, market, onRefresh, onSpin, flash, tab0 }: Props) {
  const [amount, setAmount] = useState(1);
  const [tab, setTab] = useState<'auto' | 'up' | 'beurs'>(tab0 ?? 'auto');
  const beurs = view.allTime >= Math.min(SAUS_AT, GOK_AT); // from the Snackroulette, or gouden saus (so you can see what level 1 opens)
  const count = upgradesToBuy(view);
  const amounts = <Segmented label="Hoeveel kopen" options={AMOUNTS} value={amount} onChange={setAmount} />;

  if (wide) {
    return (
      <section className="desk-shop" aria-label="Winkel">
        <Upgrades view={view} compact onUpgrade={onUpgrade} onSwitch={onSwitch} />
        <div className="shop__bar shop__bar--desk">
          <h2>AUTOMATIEK</h2>{amounts}
        </div>
        <Automatiek view={view} amount={amount} focus={focus} wide onBuy={onBuy} onLevel={onLevel} />
        {beurs && <><h2 className="section-title">FRITUURVETBEURS</h2><Beurs view={view} market={market} onRefresh={onRefresh} onTrade={onTrade} /></>}
        {beurs && <><h2 className="section-title">SNACKROULETTE</h2><Roulette view={view} onSpin={onSpin} flash={flash} /></>}
      </section>
    );
  }
  return (
    <section className="shop" aria-label="Winkel">
      <div className="shop__bar">
        <Segmented label="Winkel" value={tab} onChange={setTab}
          options={[['auto', 'Automatiek'], ['up', <>Upgrades{count > 0 && <span className="badge num">{count}</span>}</>], ...(beurs ? [['beurs', 'Beurs'] as ['beurs', string]] : [])]} />
        {tab === 'auto' && amounts}
      </div>
      <div className="shop__list scroll">
        {tab === 'auto' ? <Automatiek view={view} amount={amount} focus={focus} wide={false} onBuy={onBuy} onLevel={onLevel} />
          : tab === 'beurs' && beurs ? <><Beurs view={view} market={market} onRefresh={onRefresh} onTrade={onTrade} /><h2 className="section-title">SNACKROULETTE</h2><Roulette view={view} onSpin={onSpin} flash={flash} /></> : <Upgrades view={view} onUpgrade={onUpgrade} onSwitch={onSwitch} />}
      </div>
    </section>
  );
}
