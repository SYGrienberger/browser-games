import { Fragment } from 'react';
import { GANG_LEN, GANG_MIN, GANG_MS, GANG_STEP, gangAt, BORD_MAX, BORD_MS, CAP, TIERS, TIMED, bordAt, dishEffects, dishesAt, plateDish, volX, type Action, type Dish, type Buff, type Kind, type Recipe, type Save } from '../../shared/index.ts';
import { GANG_NAME, GERECHT_TEXT, TIER_TEXT, dishText, effectText } from '../data/names';
import { duration } from '../format';
import { sounds } from '../audio/SoundEngine';
import { NELSON_NIEUW } from '../audio/stem';

const KIND_SLOT: Record<string, string> = { prod: 'productie', tik: 'tikken', goud: 'gouden kroketten', meeuw: 'meeuwen', beest: 'beestjes' };
/** A dish's main effect, short enough for a pill: "+35% productie", "meeuwen −50%". */
const short = (k: Kind, x: number) => ({
  prod: `+${Math.round(x * 100)}% productie`, tik: `+${Math.round(x * 100)}% tikken`, goud: `goud ${Math.round(x * 100)}% sneller`,
  meeuw: `meeuwen −${Math.round(Math.min(1, x) * 100)}%`, beest: `beestjes ×${(1 + 2 * Math.min(1, x)).toLocaleString('nl-NL', { maximumFractionDigits: 1 })}`,
} as Record<string, string>)[k] ?? '';
/** Volle maag on a dish that brings production or frituurvet at once: " · volle maag: nog 50%". */
const volText = (s: Save, d: Dish) => {
  const x = Math.min(d.instantSec ? volX(s, 'p') : 1, d.vet ? volX(s, 'v') : 1);
  return d.instantSec || d.vet ? (x < 1 ? ` · volle maag: nog ${Math.round(x * 100)}%` : '') : '';
};
const clock = (ms: number) => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
/** The slot a recipe's dish takes (its first timed effect), when that doesn't depend on the sauce: for its colour. */
export function slotOf(rc: Recipe): Kind | null {
  if (rc.special === 'schotel' || rc.special === 'mand') return 'prod';
  if (rc.special !== 'trek' && rc.special !== 'klik' && rc.special !== 'vol' && TIMED.includes(rc.kind)) return rc.kind;
  return rc.also && TIMED.includes(rc.also) ? rc.also : null;
}
/** A coloured dot for a kind of dish (productie red, tikken blue, goud gold, meeuwen teal, beestjes purple). */
export const KindDot = ({ k }: { k: Kind | null }) => (k ? <span className={`kind-dot kind--${k}`} aria-hidden /> : null);
/** A running dish's name: a save from before kept no recipe, only its kind. */
export const dishName = (b: Buff) => (b.d ? GERECHT_TEXT[b.d] ?? b.d : `Gerecht voor ${KIND_SLOT[b.k.slice(2)]}`);
/** What all running dishes add up to, per kind, where a CAP holds it back: "productie +150% (max)". */
const capped = (s: Save) => (Object.keys(CAP) as Kind[]).filter((k) => {
  const sum = dishesAt(s).reduce((a, b) => a + dishEffects(b).filter(([y]) => y === k).reduce((c, [, v]) => c + v, 0), 0);
  return sum > CAP[k];
});

/**
 * The dishes Nelson has in him: one per kind (productie, tikken, gouden kroketten, meeuwen, beestjes), each with what it
 * does and how long it still runs. `compact`: pills over the stage on Nelson's screen; otherwise rows on the Keuken card.
 */
export function Gerechten({ view, compact = false }: { view: Save; compact?: boolean }) {
  const ds = [...dishesAt(view)].sort((a, b) => a.until - b.until);
  const bord = bordAt(view);
  if (compact) {
    if (!ds.length && !bord.length) return null;
    return (
      <ul className="dish-pills" aria-label="Gerechten die nu werken">
        {bord.length > 0 && <li><a className="bord-chip" href="#keuken" aria-label={`Op je bord: ${bord.length}, tik om te eten`}>Bord: {bord.length} · eten</a></li>}
        {ds.map((b) => (
          <li key={b.k} className={`dish-pill kind--${b.k.slice(2)}`} aria-label={`${dishName(b)}: ${dishEffects(b).map(([k, x]) => effectText(k, x)).join(', ')}, nog ${clock(b.until - view.t)}`}>
            <b>{dishName(b)}</b> {short(...dishEffects(b)[0])}{dishEffects(b).length > 1 ? ' +' : ''} <span className="num">{clock(b.until - view.t)}</span>
          </li>
        ))}
      </ul>
    );
  }
  const over = capped(view);
  return (
    <>
      <ul className="shares dishes" aria-label="Gerechten die nu werken">
        {ds.length ? ds.map((b) => {
          const left = b.until - view.t, total = Math.max(left, TIERS[b.t ?? 0][3]);
          return (
            <li key={b.k} className={`kind--${b.k.slice(2)}`}>
              <span className="shares__name"><KindDot k={b.k.slice(2) as Kind} /><b>{dishName(b)}</b>{b.t !== undefined && <small> · {TIER_TEXT[b.t]}</small>}<br /><small>{dishEffects(b).map(([k, x]) => effectText(k, x)).join(' · ')}</small></span>
              <span className="shares__bar" aria-hidden><span style={{ width: `${(left / total) * 100}%` }} /></span>
              <span className="num">{clock(left)}</span>
            </li>
          );
        }) : <li><span className="shares__name"><small>Er werkt nu geen gerecht. Kook iets!</small></span></li>}
      </ul>
      <p className="lab-src">Eén gerecht per soort, elk met een eigen kleur: {TIMED.map((k, i) => <Fragment key={k}>{i ? ', ' : ' '}<span className="kind-name"><KindDot k={k} />{KIND_SLOT[k]}</span></Fragment>)}. Een nieuw gerecht van dezelfde soort vervangt het oude.{over.length ? ` Samen zit je aan het maximum voor ${over.map((k) => KIND_SLOT[k]).join(' en ')}.` : ''}</p>
    </>
  );
}

type Act = (...a: Action extends [number, ...infer R] ? R : never) => Save | null;

/**
 * Nelson's plate: what you cooked waits here until you let him eat it (BORD_MAX at most, each BORD_MS). Each shows what it
 * does, how long it keeps, and which running dish of its kind it would replace.
 */
export function Bord({ view, act, flash }: { view: Save; act: Act; flash: (title: string, body?: string) => void }) {
  const bord = bordAt(view);
  const eat = (i: number) => {
    const { m, d } = plateDish(bord[i], view.lijf === 'draak'), was = view.buffs.find((b) => b.k === 'gang' && b.until > view.t)?.x ?? 1, r = act('eet', i);
    if (!r) return;
    const gang = r.buffs.find((b) => b.k === 'gang' && b.until > r.t)?.x ?? 1;
    if (gang > was) { sounds.horn(); return flash(`${GANG_NAME(gangAt(r).length)}!`, `${GERECHT_TEXT[m.r.id]} erbij: alles ×${gang.toLocaleString('nl-NL')}, ${duration(GANG_LEN)} lang.`); }
    if ((d.instantSec || d.vet) && volText(view, d)) sounds.line('vol', NELSON_NIEUW.vol, true); else sounds.line('kook', undefined, true);
    flash(`${GERECHT_TEXT[m.r.id]}: smullen!`, dishText(d).join(' · '));
  };
  // Gangenmenu: the kinds eaten in the last GANG_MS, and how long until the first of them no longer counts.
  const gang = gangAt(view), first = Math.min(...view.gangen.filter(([, at]) => view.t - at < GANG_MS).map(([, at]) => at)), next = 1 + GANG_STEP * gang.length;
  return (
    <>
      <p className="lab-src">
        <b>Gangenmenu</b>: eet {GANG_MIN} soorten (kleuren) binnen {duration(GANG_MS)}, dan alles ×{(1 + GANG_STEP * (GANG_MIN - 1)).toLocaleString('nl-NL')}; met vier ×{(1 + GANG_STEP * 3).toLocaleString('nl-NL')}, met alle vijf ×{(1 + GANG_STEP * 4).toLocaleString('nl-NL')}.
        {gang.length > 0 && <><br />Gehad: {gang.map((k) => <KindDot key={k} k={k as Kind} />)}{gang.length} van 5, nog {duration(first + GANG_MS - view.t)}{gang.length < 5 ? `: een andere kleur erbij maakt ${gang.length + 1 >= GANG_MIN ? `alles ×${next.toLocaleString('nl-NL')}` : 'je bijna een menu'}.` : '.'}</>}
      </p>
      <ul className="shares dishes" aria-label="Je bord">
        {bord.length ? bord.map((p, i) => {
          const { m, d } = plateDish(p, view.lijf === 'draak'), slot = d.buffs[0]?.[0], swaps = slot && dishesAt(view).find((b) => b.k === `k_${slot}`), left = p.at + BORD_MS - view.t;
          return (
            <li key={`${p.at}-${i}`} className={`bord-row${slot ? ` kind--${slot}` : ''}`}>
              <span className="shares__name">
                <KindDot k={slot ?? null} /><b>{GERECHT_TEXT[m.r.id]}</b><small> · {TIER_TEXT[m.r.tier]} · nog {duration(left)} goed</small><br />
                <small>{dishText(d).join(' · ')}{swaps ? ` · vervangt ${dishName(swaps)}` : ''}{volText(view, d)}</small>
              </span>
              <button className="small-btn" onClick={() => eat(i)} aria-label={`Laat Nelson ${GERECHT_TEXT[m.r.id]} eten`}>Eten</button>
            </li>
          );
        }) : <li><span className="shares__name"><small>Je bord is leeg. Wat je kookt komt hier, en blijft {duration(BORD_MS)} goed.</small></span></li>}
      </ul>
      {bord.length >= BORD_MAX && <p className="lab-src">Je bord is vol ({BORD_MAX}): eet eerst iets op voor je weer kookt.</p>}
    </>
  );
}
