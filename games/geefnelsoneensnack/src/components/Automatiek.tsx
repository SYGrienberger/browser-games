import { memo, useState } from 'react';
import { RARITIES, rarity, BEYOND_FROM, BEYOND_LEVENS, BEYOND_REINC, buildingOpen, BUILDINGS, LEVEL_BONUS, SYNERGIES, SYN_PCT, TEAM_PCT, TIER_AT, breakdown, cost, sps, type Building, type Save } from '../../shared/index.ts';
import { BUILDING_NAMES, ROMAN } from '../data/names';
import { duration, fmt } from '../format';
import { Door, Price } from '../ui/parts';
import { Icon } from '../ui/Icon';
import { Sprite } from '../ui/Sprites';

interface Props {
  view: Save;
  amount: number;
  focus: string | null;   // last building bought: shown with its story
  wide: boolean;
  onBuy: (id: string, n: number) => void;
  onLevel: (id: string) => void;
}

const ROOM_MAX = 60; // drawings per room; the count in the row tells the rest
const TIP_W = 340, TIP_H = 380; // TIP_H: the tallest tooltip (all upgrade lines), so it stays on screen

/** A building's room: one drawing per building you own, lined up like Cookie Clicker's rows. */
const Room = memo(function Room({ id, owned }: { id: string; owned: number }) {
  const n = Math.min(owned, ROOM_MAX);
  return (
    <>
      {Array.from({ length: n }, (_, i) => {
        const jitter = ((i * 37) % 11) - 5; // the same every render, so they don't jump around
        return <span key={i} className="room__item" style={{ left: `${i * 26 + 6}px`, top: `${8 + jitter}px`, zIndex: 20 + jitter }}><Sprite id={id} size={36} /></span>;
      })}
    </>
  );
});

/** What one building type does for you now, and the upgrades on it. */
function info(view: Save, b: Building, total: number, mine: number) {
  const owned = view.owned[b.id] ?? 0, ups = new Set(view.ups);
  const each = owned ? mine / owned : sps({ ...view, owned: { ...view.owned, [b.id]: 1 } }) - total;
  const tiers = TIER_AT.filter((n) => ups.has(`${b.id}:${n}`)), next = TIER_AT.find((n) => !ups.has(`${b.id}:${n}`));
  const syn = SYNERGIES.filter(([lo, hi]) => hi === b.id && ups.has(`syn:${lo}:${hi}`)).map(([lo]): [string, number] => [lo, SYN_PCT * (view.owned[lo] ?? 0)]);
  const helps = SYNERGIES.filter(([lo, hi]) => lo === b.id && ups.has(`syn:${lo}:${hi}`)).map(([, hi]) => hi);
  const kind = (n: number) => RARITIES[rarity(view, `${b.id}:${n}`) ?? 0]; // [name, ×, ...] of each tier upgrade this run
  return { owned, each, mine, share: total > 0 ? mine / total : 0, tiers, kind, next, lvl: view.levels[b.id] ?? 0, syn, helps };
}
type Info = ReturnType<typeof info>;

/** Upgrades on a building, always on its row: tier badges, level, synergies. */
function Badges({ x }: { x: Info }) {
  if (!x.tiers.length && !x.lvl && !x.syn.length) return null;
  return (
    <span className="badges">
      {x.tiers.map((n) => <span key={n} className={`badge-up badge-up--${x.kind(n)[0]}`} title={`${ROMAN[n]}: ×${x.kind(n)[1]}`}>{ROMAN[n]}</span>)}
      {x.lvl > 0 && <span className="badge-up badge-up--saus">niv. {x.lvl}</span>}
      {x.syn.length > 0 && <span className="badge-up badge-up--syn">+{fmt(x.syn.reduce((p, [, v]) => p + v, 0) * 100, 0)}%</span>}
    </span>
  );
}

/** Cookie Clicker's building tooltip: price, a quote, what one and all of them make, and the upgrades on it. */
function Tip({ b, x, price }: { b: Building; x: Info; price: number }) {
  const t = BUILDING_NAMES[b.id];
  return (
    <>
      <div className="tip__head">
        <Sprite id={b.id} size={48} />
        <span className="grow"><b>{t.name}</b><small>in bezit: {x.owned}</small></span>
        <span className="tip__price num">{fmt(Math.ceil(price), 0, true)}</span>
      </div>
      <q>{t.flavor}</q>
      <ul>
        <li>elke {t.name.toLowerCase()} maakt <b>{fmt(x.each, 1)}</b> per seconde</li>
        {x.owned > 0 && <li>{x.owned} {(x.owned === 1 ? t.name : t.many).toLowerCase()} {x.owned === 1 ? 'maakt' : 'maken'} <b>{fmt(x.mine, 1)}</b> per seconde (<b>{fmt(x.share * 100, 1)}%</b> van je productie)</li>}
        <li>upgrades: {x.tiers.length ? <><b>{x.tiers.map((n) => ROMAN[n]).join(' ')}</b> (×{fmt(x.tiers.reduce((p, n) => p * x.kind(n)[1], 1))})</> : 'nog geen'}
          {x.next !== undefined && <> · {ROMAN[x.next]} bij {x.next} in bezit</>}</li>
        {x.lvl > 0 && <li>gouden saus: niveau <b>{x.lvl}</b> (+{fmt(x.lvl * LEVEL_BONUS * 100, 0)}%)</li>}
        {x.syn.map(([lo, v]) => <li key={lo}>samenwerking met {BUILDING_NAMES[lo].many.toLowerCase()}: <b>+{fmt(v * 100, 0)}%</b></li>)}
        {x.helps.map((hi) => <li key={hi}>elke {t.name.toLowerCase()} maakt je {BUILDING_NAMES[hi].many.toLowerCase()} <b>+{fmt(SYN_PCT * 100, 1)}%</b> sterker (zit in de getallen hierboven)</li>)}
        <li>teamwerk: elke {t.name.toLowerCase()} geeft ook <b>+{fmt(TEAM_PCT * 100, 2)}%</b> op al je productie</li>
      </ul>
    </>
  );
}

/**
 * The buildings you've discovered plus one mystery door, each in its own room with a drawing per building you own.
 * Hover a room (desktop) or tap its floor (phone) for its tooltip. With gouden saus in "saus geven" mode a tap levels a building.
 */
export function Automatiek({ view, amount, focus, wide, onBuy, onLevel }: Props) {
  const [saus, setSaus] = useState(false);
  const [hover, setHover] = useState<{ id: string; top: number; right: number } | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  const seen = BUILDINGS.filter((b, i) => !i || view.owned[b.id] || (buildingOpen(view, b) && view.allTime >= b.base / 2));
  const next = BUILDINGS[seen.length], total = sps(view), parts = new Map(breakdown(view));
  const items = seen.map((b) => {
    const x = info(view, b, total, parts.get(b.id) ?? 0), t = BUILDING_NAMES[b.id], price = cost(b, x.owned, amount);
    const sub = x.owned ? `per stuk ${fmt(x.each, 1)}/s · samen ${fmt(x.mine, 1)}/s (${fmt(x.share * 100, 0)}%)` : t.flavor;
    if (saus) {
      const can = x.owned > 0 && view.saus >= x.lvl + 1;
      return { b, t, x, price, can, sub: x.owned ? `niv. ${x.lvl} → ${x.lvl + 1} · +${fmt(LEVEL_BONUS * 100)}% voor ${t.many.toLowerCase()}` : 'Koop er eerst een',
        tag: <span className={`price${can ? '' : ' price--off'}`}>{x.lvl + 1} saus</span>, go: () => onLevel(b.id),
        label: can ? `Geef ${t.name} niveau ${x.lvl + 1} voor ${x.lvl + 1} gouden saus` : `${t.name}, niveau ${x.lvl + 1} kost ${x.lvl + 1} gouden saus, te weinig` };
    }
    const can = price <= view.snacks;
    return { b, t, x, price, can, sub, tag: <Price value={price} on={can} />, go: () => onBuy(b.id, amount),
      label: can ? `Koop ${amount} ${t.name} voor ${fmt(Math.ceil(price))} snacks` : `${t.name}, ${amount} kosten ${fmt(price)} snacks, te duur` };
  });
  const sausBar = view.sausAt > 0 && (
    <div className="saus-bar">
      <span className="tick"><Icon name="saus" size={22} /></span>
      <span className="grow"><b>Gouden saus: {view.saus}</b><small>Volgende over {duration(view.sausAt - view.t)}</small></span>
      <button className="chip chip--dark" aria-pressed={saus} onClick={() => setSaus(!saus)}>Saus geven</button>
    </div>
  );
  // The tooltip sits left of the shop column, fixed so the scrolling column doesn't clip it.
  const show = (id: string, el: HTMLElement) => {
    const r = el.getBoundingClientRect();
    setHover({ id, top: Math.max(8, Math.min(r.top, innerHeight - TIP_H)), right: innerWidth - r.left + 12 });
  };
  const tipped = hover && items.find((i) => i.b.id === hover.id);

  return (
    <>
      {sausBar}
      {items.map(({ b, t, x, price, can, label, sub, tag, go }) => {
        const inline = !wide && open === b.id;
        return (
          <div key={b.id} className={`room${focus === b.id && x.owned ? ' row-focus' : ''}`}
            onMouseEnter={wide ? (e) => show(b.id, e.currentTarget) : undefined} onMouseLeave={wide ? () => setHover(null) : undefined}
            onFocus={wide ? (e) => show(b.id, e.currentTarget) : undefined} onBlur={wide ? () => setHover(null) : undefined}>
            <button className="row" disabled={!can} aria-label={label} onClick={go}>
              <Door icon={t.icon} on={can} />
              <span className="row__text">
                <span className="row__name">{t.name}{x.owned > 0 && <span className="num room__count"> ×{x.owned}</span>}</span>
                <span className="row__sub">{sub}</span>
                <Badges x={x} />
              </span>
              {tag}
            </button>
            {x.owned > 0 && (
              <button className={`room__floor room--${b.id}`} aria-expanded={wide ? undefined : inline} tabIndex={wide ? -1 : 0}
                aria-label={`${t.many}: ${x.owned} in bezit. ${wide ? '' : inline ? 'Info verbergen' : 'Info tonen'}`} onClick={() => !wide && setOpen(inline ? null : b.id)}>
                <Room id={b.id} owned={x.owned} />
              </button>
            )}
            {inline && <div className="tip tip--inline"><Tip b={b} x={x} price={price} /></div>}
          </div>
        );
      })}
      {next && (
        <div className="row row--locked">
          <Door icon="locked" />
          <span className="row__text"><span className="row__name">???</span><span className="row__sub">{buildingOpen(view, next) ? 'Nog niet ontdekt' : view.reincs < BEYOND_REINC ? `Na je ${BEYOND_REINC}e reïncarnatie` : `Vanaf ${BEYOND_LEVENS[BUILDINGS.indexOf(next) - BEYOND_FROM]} levens`}</span></span>
        </div>
      )}
      {wide && tipped && hover && (
        <div className="tip tip--float" role="tooltip" style={{ top: hover.top, right: hover.right, width: TIP_W }}>
          <Tip b={tipped.b} x={tipped.x} price={tipped.price} />
        </div>
      )}
    </>
  );
}
