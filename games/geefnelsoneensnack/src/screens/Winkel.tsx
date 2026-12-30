import { useState } from 'react';
import type { Action, Save } from '../../shared/index.ts';
import { sounds } from '../audio/SoundEngine';
import { Shop } from '../components/Shop';
import { fmt } from '../format';
import type { BeursApi, Spin } from '../hooks/useGame';
import { GOOD_NAMES } from '../data/names';

type Act = (...a: Action extends [number, ...infer R] ? R : never) => Save | null;

/** The shop with its handlers: the right column on desktop, its own page on a phone. */
const FAIL: Record<'limit' | 'offline' | 'bad' | 'closed', [string, string]> = {
  limit: ['Genoeg gehandeld voor vandaag', 'Morgen gaat de beurs weer voor je open.'],
  offline: ['Geen verbinding', 'De beurs werkt alleen online. Probeer het zo nog eens.'],
  bad: ['Dat ging mis', 'Probeer het nog eens.'],
  closed: ['Nelson heeft hem zat', 'Niemand wil dit nog kopen. Morgen komt er een nieuwe voor in de plaats.'],
};

export function Winkel({ view, wide, act, spin, beurs, flash, tab0 }: { view: Save; wide: boolean; act: Act; spin: (bet: string, stake: number) => Promise<Spin>; beurs: BeursApi; flash: (title: string, body?: string) => void; tab0?: 'auto' | 'up' | 'beurs' }) {
  const [focus, setFocus] = useState<string | null>(null);
  return (
    <Shop view={view} wide={wide} focus={focus} tab0={tab0}
      onBuy={(id, n) => { if (act('buy', id, n)) { sounds.squeak(); setFocus(id); } }}
      onLevel={(id) => { if (act('level', id)) { sounds.horn(); setFocus(id); } }}
      onUpgrade={(id) => act('up', id) && sounds.squeak()}
      onSwitch={(id) => act('schakel', id) && sounds.squeak()}
      market={beurs.market} onRefresh={beurs.refresh}
      onTrade={async (g, side, part) => {
        const r = await beurs.trade(g, side, part);
        if (typeof r === 'string') return flash(...FAIL[r]);
        sounds.squeak();
        const koers = `Koers ${Math.round(r.price * 100)}.`;
        if (side === 'verkoop') flash('Verkocht!', `+${fmt(r.save.snacks - r.before.snacks)} snacks. ${koers}`);
        else flash(`${GOOD_NAMES[g]} gekocht`, `Voor ${fmt(r.before.snacks - r.save.snacks)} snacks. ${koers}`);
      }}
      onSpin={spin} flash={flash} />
  );
}
