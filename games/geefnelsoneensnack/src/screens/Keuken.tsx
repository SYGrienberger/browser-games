import { Fragment, useRef, useState } from 'react';
import {
  ALTIJD, AURAS, AURA_VET, DRAAK_FOOD, INGR, KAST_W, KEUKEN_AT, KOOK_LEVELS, MOL_N, MOL_SEC, NEAR_ROT, PET_MAX, PLOTS,
  PLOT_EVERY, zaadPrijs, RECIPES, type Recipe, SEEDS, kastMax, kastCount, SEED_OPEN, MUT_ODDS, TIERS, TUIN_AT, VET_MAX, WINKEL_MS, ZAAD_BACK, canSeed, connected, dishOf, hatched,
  KOEL_X, ROT_X, BORD_MAX, BORD_MS, bordAt, geheimHints, PLEKKEN, PLEK_TAPS, WINKEL_MAX, plekDrops, dishesAt, kookNiveau, matchRecipe, sides, type Cell, molHere, plotsOpen, sps, vetAt, winkelAanbod, type Action, type Kind, type Save,
} from '../../shared/index.ts';
import { AURA_TEXT, GEHEIM_HINT, GERECHT_TEXT, PLEK_TEXT, INGR_FROM, INGR_TEXT, SEED_TEXT, TIER_TEXT, dishText } from '../data/names';
import { sounds } from '../audio/SoundEngine';
import { NELSON_NIEUW } from '../audio/stem';
import { duration, fmt } from '../format';
import { Icon } from '../ui/Icon';
import { Mol } from '../ui/Critters';
import { Ingr } from '../ui/Ingredients';
import { closest, hinted, itemsFor, makeable, placesFor, shown } from '../data/koken';
import { Plant } from '../ui/Plants';
import { Front } from '../ui/parts';
import { Bord, Gerechten, KindDot, dishName, slotOf } from '../components/Gerechten';

type Act = (...a: Action extends [number, ...infer R] ? R : never) => Save | null;
type Flash = (title: string, body?: string) => void;

/** Seconds of production as time: 30 sec · 4 min · 1 u. */
const tijd = (sec: number) => (sec < 60 ? `${Math.round(sec)} sec` : duration(sec * 1000));
const ingr = (id: string) => INGR_TEXT[id] ?? id;
const KIND_NAME: Record<Kind, string> = { prod: 'productie', tik: 'tikken', goud: 'gouden kroketten', meeuw: 'meeuwen', beest: 'beestjes', tuin: 'moestuin', instant: 'productie in één keer', vet: 'frituurvet' };

/** What a harvest put in the Koelkast, as text: "+3 meel". */
const gained = (before: Save, after: Save) => {
  const n: Record<string, number> = {};
  for (const [id] of after.kast.slice(before.kast.length)) n[id] = (n[id] ?? 0) + 1;
  return Object.entries(n).map(([id, k]) => `+${k} ${ingr(id).toLowerCase()}`).join(', ');
};

/** A dragged ingredient: which Koelkast item, where the finger is, and the Aanrecht place under it. */
type Drag = { item: number; x: number; y: number; over: number | null };
const placeAt = (x: number, y: number) => {
  const p = (document.elementFromPoint(x, y) as HTMLElement | null)?.closest<HTMLElement>('[data-place]')?.dataset.place;
  return p === undefined ? null : Number(p);
};

/**
 * Koelkast and Aanrecht: the Koelkast lists what you have; drag ingredients onto the Aanrecht (or tap one, then a place)
 * so they touch, and cook them. A recipe you know shows what it will do first; anything else is a gamble. On a phone a
 * drag starts after holding a moment, so a swipe still scrolls.
 */
function Koelkast({ view, act, flash }: { view: Save; act: Act; flash: Flash }) {
  const [laid, setLaid] = useState<Record<number, [item: number, id: string]>>({});
  const [pick, setPick] = useState<number | null>(null);
  const [drag, setDrag] = useState<Drag | null>(null);
  const dragged = useRef(false);
  const bench = useRef<HTMLDivElement>(null);
  const lvl = kookNiveau(view), vet = vetAt(view);
  // What's on the Aanrecht, as long as those items are still where they were (cooking, throwing out or feeding shifts the list).
  const on = Object.entries(laid).map(([p, [i, id]]) => [Number(p), i] as const).filter(([p, i]) => view.kast[i]?.[0] === laid[p][1]);
  const places = on.map(([p]) => p), items = on.map(([, i]) => i);
  const picked = pick !== null && view.kast[pick] && !items.includes(pick) ? pick : null;
  const put = (item: number, p: number) => setLaid((l) => ({
    ...Object.fromEntries(Object.entries(l).filter(([q, [i]]) => i !== item && Number(q) !== p)), [p]: [item, view.kast[item][0]],
  }));
  const take = (p: number) => setLaid((l) => Object.fromEntries(Object.entries(l).filter(([q]) => Number(q) !== p)));
  // Where a tapped ingredient goes: against what's already there, or in the middle of an empty Aanrecht.
  const free = () => (places.length ? places.flatMap(sides).find((q) => !places.includes(q)) ?? null : Math.floor((KAST_W * KAST_W) / 2));
  const tapItem = (i: number) => {
    if (dragged.current) { dragged.current = false; return; }
    if (items.includes(i)) take(places[items.indexOf(i)]);
    else setPick(picked === i ? null : i);
  };
  const tapPlace = (p: number) => {
    if (picked !== null) { put(picked, p); setPick(null); } else if (laid[p]) take(p);
  };
  const grab = (e: React.PointerEvent, i: number) => {
    if (e.button > 0 || items.includes(i)) return;
    const x0 = e.clientX, y0 = e.clientY, touch = e.pointerType === 'touch', pane = e.currentTarget.closest<HTMLElement>('.screen__body');
    let live = false, x = x0, y = y0, frame = 0;
    const show = () => setDrag({ item: i, x, y, over: placeAt(x, y) });
    // The Aanrecht stays on screen (sticky on a phone, beside the list on desktop). When it doesn't fit (a phone on its side),
    // the page scrolls along near the top or bottom, so it's in reach from anywhere in the list.
    const roll = () => {
      const r = pane?.getBoundingClientRect(), b = bench.current?.getBoundingClientRect(), seen = !!r && !!b && b.top >= r.top && b.bottom <= r.bottom;
      const v = !r || seen ? 0 : y < r.top + 70 ? -(r.top + 70 - y) / 4 : y > r.bottom - 70 ? (y - r.bottom + 70) / 4 : 0;
      if (v && pane) { pane.scrollTop += v; show(); }
      frame = requestAnimationFrame(roll);
    };
    const begin = () => { live = true; show(); frame = requestAnimationFrame(roll); };
    const timer = touch ? window.setTimeout(begin, 250) : 0;
    const move = (ev: PointerEvent) => {
      x = ev.clientX; y = ev.clientY;
      if (live) show();
      else if (Math.hypot(x - x0, y - y0) > 8) { if (touch) end(); else begin(); }
    };
    const still = (ev: TouchEvent) => { if (live) ev.preventDefault(); }; // holding an ingredient: don't scroll the page
    const up = (ev: PointerEvent) => {
      if (live) {
        const p = placeAt(ev.clientX, ev.clientY);
        if (p !== null) { put(i, p); setPick(null); }
        dragged.current = true;
        setTimeout(() => { dragged.current = false; }); // swallow only the click that ends this drag
      }
      end();
    };
    const end = () => {
      clearTimeout(timer);
      cancelAnimationFrame(frame);
      setDrag(null);
      removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', end);
      removeEventListener('touchmove', still);
    };
    addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', end);
    addEventListener('touchmove', still, { passive: false });
  };

  const ids = items.map((i) => view.kast[i][0]), m = items.length >= 2 ? matchRecipe(ids) : null, known = !!m && view.known.includes(m.r.id);
  const fresh = items.length ? items.reduce((a, i) => a + view.kast[i][1], 0) / items.length : 0;
  const touching = places.length > 0 && connected(places);
  // A known dish shows what it does, and which running dish of its kind it would replace.
  const dish = m ? dishOf(m, fresh, view.aura === 'vuur', view.aura === 'schrok', view.lijf === 'draak') : null;
  const swaps = dish?.buffs.length ? dishesAt(view).find((b) => b.k === `k_${dish.buffs[0][0]}`) : undefined;
  const ready = makeable(view, lvl);
  // Lay a known recipe on the Aanrecht with what's in the Koelkast (the Frituurmand as a plus, paneermeel in the middle).
  const layOut = (rc: Recipe) => {
    let its = itemsFor(view, rc);
    if (!its) return;
    if (rc.special === 'mand') { const k = its.findIndex((i) => view.kast[i][0] === 'paneermeel'); its = [its[k], ...its.filter((_, j) => j !== k)]; }
    const ps = placesFor(rc);
    setLaid(Object.fromEntries(its.map((i, k) => [ps[k], [i, view.kast[i][0]]])));
    setPick(null);
  };
  // Warmer or colder: how close a group you don't know is to a recipe, without saying which.
  const near = !m && items.length >= 2 ? closest(ids, view.known) : null;
  const hint = m ? (TIERS[m.r.tier][0] > lvl ? `Dit wordt iets, maar zo'n zwaar recept kook je pas vanaf Koksniveau ${TIERS[m.r.tier][0]}.` : 'Dit ruikt heerlijk! Een recept dat je nog niet kent: koken maar.')
    : near ? `Je ruikt iets lekkers... er mist nog ${near.missing === 1 ? 'één ingrediënt' : 'wat'}.${near.level > lvl ? ` Dat recept kook je pas vanaf Koksniveau ${near.level}.` : ''}`
      : "Dit wordt niks: zo'n recept bestaat niet. Haal er iets af of leg er iets anders bij.";
  const cook = () => {
    const before = view, r = act('kook', on.map(([p, i]): [number, number] => [i, p]));
    if (!r) {
      if (items.some((i) => view.kast[i][1] <= 0)) sounds.line('bedorven', undefined, true);
      return flash('Lukt nu niet', m && bordAt(view).length >= BORD_MAX ? `Je bord is vol (${BORD_MAX} gerechten). Laat Nelson eerst iets opeten.`
        : m && TIERS[m.r.tier][0] > lvl ? `Daarvoor moet je Koksniveau ${TIERS[m.r.tier][0]} zijn.`
        : m?.r.plek && m.r.plek !== view.plek ? `Dit is een streekgerecht: dat kook je alleen ${PLEK_TEXT[m.r.plek][1]}.`
        : m?.r.special === 'mand' ? 'Een frituurmand leg je als plus: paneermeel in het midden.'
          : items.some((i) => view.kast[i][1] <= 0) ? 'Er is iets bedorven bij. Dat kook je niet meer.' : 'Te weinig frituurvet.');
    }
    setLaid({});
    if ((r.rec.mislukt ?? 0) > (before.rec.mislukt ?? 0)) sounds.line('mislukt', undefined, true);
    if ((r.rec.mislukt ?? 0) > (before.rec.mislukt ?? 0)) return flash('Mislukt...', 'Dat was geen snack. Nelson at het toch op.');
    const id = r.known.find((x) => !before.known.includes(x)) ?? m!.r.id;
    if (m?.r.plek) sounds.line('streek', NELSON_NIEUW.streek, true);
    else sounds.line(kookNiveau(r) > kookNiveau(before) ? 'kookniveau' : before.known.includes(id) ? 'kook' : 'nieuw_recept', undefined, true);
    flash(before.known.includes(id) ? `${GERECHT_TEXT[id]} staat op je bord` : `Nieuw recept: ${GERECHT_TEXT[id]}!`, `Laat Nelson het eten wanneer jij wilt: het blijft ${duration(BORD_MS)} goed.`);
  };
  // Throwing out or feeding shifts the Koelkast: start the Aanrecht over.
  const remove = (kind: 'weg' | 'voer', i: number) => { const r = act(kind, i); setPick(null); setLaid({}); return r; };

  const keeps = (id: string) => isFinite(INGR[id]?.ms ?? 0);
  const state = (c: Cell) => (!keeps(c[0]) ? 'bederft niet' : c[1] <= 0 ? 'bedorven' : `${Math.round(c[1] * 100)}% vers`);
  const look = (c: Cell) => (keeps(c[0]) && c[1] <= 0 ? ' is-rot' : keeps(c[0]) && c[1] < NEAR_ROT ? ' is-old' : '');
  // Oldest first (what has to go soonest on top), what never spoils last.
  // One row per ingredient. A tap or drag takes the oldest one you can still cook (or, if all are bedorven, the oldest).
  const age = (i: number) => (keeps(view.kast[i][0]) ? view.kast[i][1] : 2);
  const groups = Object.entries(view.kast.reduce<Record<string, number[]>>((g, c, i) => ({ ...g, [c[0]]: [...(g[c[0]] ?? []), i] }), {})).map(([id, idx]) => {
    const free = idx.filter((i) => !items.includes(i)).sort((a, b) => age(a) - age(b));
    const next = free.find((i) => view.kast[i][1] > 0) ?? free[0];
    return { id, idx, next, laid: idx.length - free.length, rot: idx.filter((i) => keeps(id) && view.kast[i][1] <= 0).length };
  }).sort((a, b) => age(a.next ?? a.idx[0]) - age(b.next ?? b.idx[0]));
  const rotten = view.kast.map((c, i) => i).filter((i) => keeps(view.kast[i][0]) && view.kast[i][1] <= 0);
  const throwRotten = () => { for (const i of [...rotten].reverse()) act('weg', i); setLaid({}); setPick(null); };
  const koel = view.kast.filter((c) => c[0] === 'koelelement').length, rot = view.kast.some((c) => keeps(c[0]) && c[1] < NEAR_ROT);
  const one = picked !== null ? view.kast[picked] : null, spot = free();
  return (
    <div className="werkbank">
      {ready.length > 0 && (
        <div className="werkbank__maak">
          <h3 className="section-title section-title--dark">Dit kun je nu maken</h3>
          <div className="chips">
            {ready.map((rc) => (
              <button key={rc.id} className="chip" onClick={() => layOut(rc)} aria-label={`Leg ${GERECHT_TEXT[rc.id]} klaar op het aanrecht, ${TIERS[rc.tier][1]} vet`}>
                <KindDot k={slotOf(rc)} />                {GERECHT_TEXT[rc.id]} <span className="num">{TIERS[rc.tier][1]} vet</span>
              </button>
            ))}
          </div>
        </div>
      )}
      <div className="werkbank__aanrecht" ref={bench}>
        <h3 className="section-title section-title--dark">Aanrecht</h3>
        <div className="kast kast--aanrecht" style={{ gridTemplateColumns: `repeat(${KAST_W}, minmax(0, 1fr))` }} role="group" aria-label="Je aanrecht">
          {Array.from({ length: KAST_W * KAST_W }, (_, p) => {
            const i = on.find(([q]) => q === p)?.[1], c = i === undefined ? null : view.kast[i];
            return (
              <button key={p} data-place={p} className={`kast__cell${c ? look(c) : ' is-empty'}${drag?.over === p || (picked !== null && !c) ? ' is-over' : ''}`}
                onClick={() => tapPlace(p)} aria-label={c ? `${ingr(c[0])} op het aanrecht, ${state(c)}: tik om terug te leggen` : picked !== null ? `Leg ${ingr(view.kast[picked][0])} hier` : 'Leeg plekje'}>
                {c && <><Ingr id={c[0]} size={26} /><b>{ingr(c[0])}</b>{keeps(c[0]) && <span className="kast__bar" aria-hidden><span style={{ width: `${c[1] * 100}%` }} /></span>}</>}
              </button>
            );
          })}
        </div>
        {items.length >= 2 ? (
          <div className="kast-pick" aria-live="polite">
            {!touching ? <p>Deze liggen niet tegen elkaar. Een gerecht moet één groepje zijn.</p>
              : known ? <p><b>{GERECHT_TEXT[m!.r.id]}</b> · {TIERS[m!.r.tier][1]} vet: {dishText(dish!).join(' · ')}{swaps && <><br />Eet je het, dan <b>vervangt het {dishName(swaps)}</b> (nog {duration(swaps.until - view.t)}).</>}</p>
                : <p className={near || m ? '' : 'kast-pick__bad'}>{hint}</p>}
            <div className="chips">
              <button className="small-btn" disabled={!touching} onClick={cook}>Koken</button>
              <button className="link" onClick={() => setLaid({})}>Alles terug</button>
            </div>
          </div>
        ) : (
          <p className="lab-src">{items.length ? 'Leg er iets tegenaan.' : 'Sleep ingrediënten uit je koelkast naar het aanrecht, tegen elkaar aan. Of tik er een.'} Frituurvet: <span className="num">{Math.floor(vet)}/{VET_MAX}</span>.</p>
        )}
      </div>
      <div className="werkbank__kast">
        <h3 className="section-title section-title--dark">Koelkast · <span className="num">{view.kast.length}</span></h3>
        {(rot || koel > 0) && (
          <p className="lab-src">
            {rot && `Er ligt iets bijna bedorvens in: alles bederft ${fmt(ROT_X, 1)}× zo snel. `}
            {koel > 0 && `${koel === 1 ? 'Een koelelement' : `${koel} koelelementen`}: alles bederft ${Math.round((1 - KOEL_X ** koel) * 100)}% trager.`}
          </p>
        )}
        {view.kast.length ? (
          <>
            <ul className="kast-list" aria-label="Je koelkast">
              {groups.map(({ id, idx, next, laid: on, rot }) => {
                const c = view.kast[next ?? idx[0]], isPicked = picked !== null && idx.includes(picked), all = next === undefined;
                const tap = () => (all ? take(places[items.indexOf(idx[idx.length - 1])]) : tapItem(next));
                const extra = [on ? `${on} op het aanrecht` : '', rot && !(rot === 1 && idx.length === 1) ? `${rot} bedorven` : ''].filter(Boolean).join(' · ');
                return (
                  <li key={id}>
                    <button className={`kast-item${all ? '' : look(c)}${isPicked ? ' is-picked' : ''}${all ? ' is-laid' : ''}`} onPointerDown={(e) => !all && grab(e, next)} onClick={tap}
                      aria-pressed={isPicked} aria-label={`${ingr(id)}, ${idx.length} van ${kastMax(id)}, ${all ? 'alles op het aanrecht: tik om er een terug te leggen' : `de oudste ${state(c)}`}${extra ? `, ${extra}` : ''}`}>
                      <Ingr id={id} size={30} />
                      <b>{ingr(id)} <span className="num kast-item__n">×{idx.length}{idx.length >= kastMax(id) ? ' (vol)' : ''}</span></b>
                      {keeps(id) && !all ? <span className="kast__bar" aria-hidden><span style={{ width: `${c[1] * 100}%` }} /></span> : <span />}
                      <small>{all ? 'op het aanrecht' : idx.length > 1 && keeps(id) ? `oudste ${state(c)}` : state(c)}{extra ? <><br />{extra}</> : ''}</small>
                    </button>
                  </li>
                );
              })}
            </ul>
            {rotten.length > 1 && <button className="link link--start" onClick={throwRotten}>Al het bedorven spul weggooien ({rotten.length})</button>}
          </>
        ) : <p>Je koelkast is leeg. Koop iets in de Winkel, of wacht op wat je onderweg krijgt.</p>}
        {one && (
          <div className="kast-pick">
            <p className="kast-pick__head"><Ingr id={one[0]} size={32} /><span><b>{ingr(one[0])}</b>: {keeps(one[0]) ? (one[1] <= 0 ? 'bedorven.' : `${Math.round(one[1] * 100)}% vers.`) : 'bederft niet.'} {INGR_FROM[one[0]] ? `Gratis ${INGR_FROM[one[0]]}. ` : ''}Tik een plekje op het aanrecht, of:</span></p>
            <div className="chips">
              {spot !== null && <button className="small-btn" onClick={() => { put(picked!, spot); setPick(null); }}>Op het aanrecht</button>}
              {hatched(view) && view.draak < PET_MAX && one[1] < NEAR_ROT && keeps(one[0]) && (
                <button className="small-btn" onClick={() => { const r = remove('voer', picked!); if (r) { sounds.line(r.draak > view.draak ? 'draak_groei' : 'draak_eet', undefined, true); flash('Smakelijk!', r.draak > view.draak ? `Je draak is nu niveau ${r.draak}.` : 'Je draak smult ervan.'); } }}>Voer aan draak</button>
              )}
              <button className="link" onClick={() => remove('weg', picked!)}>Weggooien</button>
            </div>
          </div>
        )}
      </div>
      {drag && <div className="kast-ghost" style={{ left: drag.x, top: drag.y }} aria-hidden><Ingr id={view.kast[drag.item][0]} size={28} />{ingr(view.kast[drag.item][0])}</div>}
    </div>
  );
}

/** Winkel: the basics, and the rotating offers of this half hour. Prices are production time. */
function Winkel({ view, act }: { view: Save; act: Act }) {
  if (view.lijf === 'draak') return <p>Draak-Nelson komt de winkel niet in: die is bang voor hem. Dit leven kook je met wat je zelf vindt.</p>;
  const prod = sps(view), offers = winkelAanbod(view), next = WINKEL_MS - (view.t % WINKEL_MS);
  // What's left of a limited offer this slot (the basics have no limit)
  const left = (id: string) => (ALTIJD.some(([x]) => x === id) ? Infinity : WINKEL_MAX - (view.koopSlot === Math.floor(view.t / WINKEL_MS) ? view.gekocht[id] ?? 0 : 0));
  const row = ([id, sec]: [string, number]) => (
    <button key={id} className="chip" disabled={sec * prod > view.snacks || kastCount(view, id) >= kastMax(id) || left(id) <= 0} onClick={() => act('koop', id)} aria-label={`Koop ${ingr(id)} voor ${tijd(sec)} productie`}>
      <Ingr id={id} size={22} />{ingr(id)} <span className="num">{left(id) <= 0 ? 'op' : isFinite(left(id)) ? `${tijd(sec)} · nog ${left(id)}` : tijd(sec)}</span>
    </button>
  );
  return (
    <>
      <p>Prijzen in productie: wat je zoveel tijd verdient.</p>
      <div className="chips">{ALTIJD.map(row)}</div>
      {offers.length > 0 ? (
        <>
          <h3 className="section-title section-title--dark">Aanbieding · {WINKEL_MAX} per stuk · nieuw over {duration(next)}</h3>
          <div className="chips">{offers.map(row)}</div>
        </>
      ) : <p className="lab-src">Vanaf Koksniveau 2 wisselt er elk half uur een aanbieding.</p>}
    </>
  );
}

/** Receptenboek: the recipes you know, with what they need; the ones you don't as ??? with a hint (more with Koksniveau). */
function Boek({ view }: { view: Save }) {
  const lvl = kookNiveau(view), left = RECIPES.length - view.known.length, locked = TIERS.find(([l]) => l > lvl), hints = hinted(geheimHints(view));
  return (
    <>
      <p>
        {left ? <>Nog <b className="num">{left}</b> {left === 1 ? 'recept' : 'recepten'} om te vinden. </> : 'Je kent alle recepten! '}
        Leg ingrediënten tegen elkaar op het aanrecht, in welke vorm maakt niet uit. Bij elk recept dat je nog niet kent zie je al wat erin moet; hoe hoger je Koksniveau, hoe meer. Een saus erbij of een extra (uitje, pepertje, peterselie, kaas, goudknol, ruimtestof) geeft meer.
        {locked ? ` Zwaardere recepten vanaf Koksniveau ${locked[0]}.` : ''}
      </p>
      {TIER_TEXT.map((name, t) => {
        const all = RECIPES.filter((x) => x.tier === t), open = TIERS[t][0] <= lvl;
        const known = all.filter((x) => view.known.includes(x.id)), unknown = all.filter((x) => !view.known.includes(x.id));
        return (known.length > 0 || open) && (
          <div key={t}>
            <h3 className="section-title section-title--dark">{name} · {TIERS[t][1]} vet{unknown.length ? ` · nog ${unknown.length} te vinden` : ''}</h3>
            <div className="choices">
              {known.map((x) => <div key={x.id} className="perk"><b><KindDot k={slotOf(x)} />{GERECHT_TEXT[x.id]}</b><small>{x.needs.map(ingr).join(' + ').toLowerCase()} · {KIND_NAME[x.kind]}{x.saus ? ' · saus naar keuze' : ''}{x.plek ? ` · alleen ${PLEK_TEXT[x.plek][1]}` : ''}</small></div>)}
              {open && unknown.filter((x) => !x.geheim).map((x) => (
                <div key={x.id} className="perk perk--locked">
                  <b>???</b><small>{x.needs.length} ingrediënten, waaronder {x.needs.slice(0, shown(x, lvl)).map(ingr).join(' en ').toLowerCase()}{x.plek ? ` · streekgerecht, alleen ${PLEK_TEXT[x.plek][1]}` : ''}</small>
                </div>
              ))}
              {open && unknown.filter((x) => x.geheim).map((x) => (
                <div key={x.id} className="perk perk--locked">
                  <b>??? · geheim recept</b><small>{hints.includes(x.id) ? <>Oma fluistert: “{GEHEIM_HINT[x.id]}”</> : `${x.needs.length} ingrediënten. Niemand weet welke… behalve misschien een breiende oma.`}</small>
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </>
  );
}

/**
 * Moestuin: a stock of seeds (buy them, or get some back from a harvest), plots to plant them in, and what you pick goes
 * into the Koelkast. Pick a seed from your stock, then tap an empty plot.
 */
function Tuin({ view, act, flash }: { view: Save; act: Act; flash: Flash }) {
  const [pick, setPick] = useState('');
  if (view.allTime < TUIN_AT) return <p>Je moestuin gaat open bij {fmt(TUIN_AT)} snacks ooit.</p>;
  const prod = sps(view), open = plotsOpen(view), stock = (id: string) => view.zaden[id] ?? 0;
  const chosen = stock(pick) > 0 ? pick : SEEDS.find((x) => stock(x.id) > 0)?.id ?? '';
  const ready = (i: number) => { const p = view.tuin[i], seed = p && SEEDS.find((x) => x.id === p[0]); return !!p && !!seed && view.t - p[1] >= seed.grow; };
  const ripeAt = view.tuin.map((_, i) => i).filter((i) => i < open && ready(i));
  const harvest = (i: number) => {
    const p = view.tuin[i], seed = p && SEEDS.find((x) => x.id === p[0])!, before = view;
    const r = act('oogst', i);
    const kruis = r && r.mutaties.length > before.mutaties.length ? r.mutaties[r.mutaties.length - 1] : '';
    if (r && kruis) flash('Kruising!', `Je ${SEED_TEXT[seed!.id][0].toLowerCase()} kruiste met de buren: een zaadje ${SEED_TEXT[kruis][0].toLowerCase()}. Die kun je nu ook kopen.`);
    else if (r && seed && ready(i)) flash('Geoogst!', seed.id === 'goudknol' ? 'Kijk, een gouden kroket!' : [`+${fmt(r.snacks - before.snacks)} snacks`, gained(before, r)].filter(Boolean).join(', '));
  };
  const nextPlot = open < PLOTS ? PLOT_EVERY - (Object.values(view.oogst).reduce((a, n) => a + n, 0) % PLOT_EVERY) : 0;
  return (
    <>
      <p>Koop zaadjes, plant ze en oogst. Wat je oogst gaat in je koelkast: tarwe geeft meel, pieper piepers, tomaat tomaten. Een oogst geeft vaak een zaadje terug ({Math.round(ZAAD_BACK * 100)}%). Oogst je {SEED_OPEN} keer hetzelfde, dan gaat het volgende zaadje open. Staan twee rijpe planten naast elkaar (niet schuin), dan kruisen ze soms als je er een oogst: {Math.round(MUT_ODDS * 100)}% kans op een zaadje van een nieuwe plant.</p>
      {molHere(view) && (
        <div className="moles" role="group" aria-label="Mollen in je moestuin: mep ze weg">
          <b>Mollen! Mep ze weg, anders groeien je planten langzamer.</b>
          <div>
            {Array.from({ length: MOL_N - view.molGot }, (_, i) => (
              <button key={view.molGot + i} className="mole" aria-label="Mep deze mol" style={{ animationDelay: `${(i * 0.21).toFixed(2)}s` }}
                onClick={() => { const r = act('mol'); if (r && r.molGot === 0) flash('Alle mollen weg!', `Je moestuin is veilig. +${fmt(MOL_N * MOL_SEC * prod)} snacks.`); }}>
                <Mol />
              </button>
            ))}
          </div>
        </div>
      )}
      <ul className="seeds" aria-label="Zaadjes">
        {SEEDS.map((x) => {
          const opened = canSeed(view, x.id), price = zaadPrijs(view, x) * prod, korting = 1 - zaadPrijs(view, x) / x.cost, n = stock(x.id), need = x.needs && SEED_TEXT[x.needs][0];
          if (!opened && x.needs && !canSeed(view, x.needs)) return null; // only one step ahead is hinted at
          if (!opened && x.ouders) {
            const [a, b] = x.ouders.map((id) => SEED_TEXT[id][0].toLowerCase());
            if (!canSeed(view, x.ouders[0])) return null;
            return <li key={x.id} className="is-locked"><span className="seeds__name"><b>???</b><small>Een kruising: oogst een rijpe {a} die naast een rijpe {canSeed(view, x.ouders[1]) && (view.oogst[x.ouders[1]] ?? 0) > 0 ? b : '???'} staat</small></span></li>;
          }
          if (!opened) return <li key={x.id} className="is-locked"><span className="seeds__name"><b>???</b><small>Oogst {SEED_OPEN}× {need?.toLowerCase()} om dit zaadje te ontgrendelen</small></span></li>;
          return (
            <li key={x.id} className={chosen === x.id ? 'is-picked' : undefined}>
              <button className="seeds__pick" aria-pressed={chosen === x.id} disabled={n < 1} onClick={() => setPick(x.id)} aria-label={`Kies ${SEED_TEXT[x.id][0]} om te planten`}>
                <Plant seed={x.id} p={1} size={34} />
              </button>
              <span className="seeds__name"><b>{SEED_TEXT[x.id][0]} <span className="num">×{n}</span></b><small>{SEED_TEXT[x.id][1]} · rijp na {duration(x.grow)}{korting > 0 ? ` · ${Math.round(korting * 100)}% korting` : ''}</small></span>
              <span className="seeds__buy">
                {[1, 10].map((k) => (
                  <button key={k} className="small-btn" disabled={price * k > view.snacks} onClick={() => act('zaad', x.id, k)}
                    aria-label={`Koop ${k} ${SEED_TEXT[x.id][0]} voor ${fmt(price * k)} snacks`}>×{k} <span className="num">{fmt(price * k, 0, true)}</span></button>
                ))}
              </span>
            </li>
          );
        })}
      </ul>
      {ripeAt.length > 1 && <button className="btn btn--black" onClick={() => ripeAt.forEach(harvest)}>Alles oogsten ({ripeAt.length})</button>}
      <div className="plots">
        {Array.from({ length: PLOTS }, (_, i) => {
          if (i >= open) return <div key={i} className="plot is-locked"><small>{i === open ? `Nog ${nextPlot} oogsten voor een nieuw veldje` : 'Nog dicht'}</small></div>;
          const p = view.tuin[i], seed = p && SEEDS.find((x) => x.id === p[0])!, left = p && seed ? seed.grow - (view.t - p[1]) : 0;
          if (!p || !seed) {
            return (
              <div key={i} className="plot">
                <small>Leeg veldje</small>
                <button className="chip" disabled={!chosen} onClick={() => act('plant', i, chosen)}
                  aria-label={chosen ? `Plant ${SEED_TEXT[chosen][0]}` : 'Koop eerst een zaadje'}>{chosen ? 'Planten' : 'Geen zaadjes'}</button>
              </div>
            );
          }
          return (
            <div key={i} className={`plot${left <= 0 ? ' is-ripe' : ''}`}>
              <Plant seed={seed.id} p={1 - Math.max(0, left) / seed.grow} />
              <b><Icon name="tuin" size={18} /> {SEED_TEXT[seed.id][0]}</b>
              <small>{left <= 0 ? 'Rijp!' : `Rijp over ${duration(left)}`}</small>
              <button className={left <= 0 ? 'small-btn' : 'link'} onClick={() => harvest(i)}>{left <= 0 ? 'Oogsten' : 'Weghalen'}</button>
            </div>
          );
        })}
      </div>
    </>
  );
}


/** Where Nelson is: free to change; each plek drops its own ingredients, sells them and has its streekgerechten. */
function Plek({ view, act, flash }: { view: Save; act: Act; flash: Flash }) {
  const go = (id: string) => { if (act('plek', id)) { sounds.squeak(); sounds.line(`plek:${id}`, NELSON_NIEUW[`plek:${id}`], true); flash(`Nelson is nu ${PLEK_TEXT[id][1]}`, id ? `Elke ${PLEK_TAPS} tikken iets van hier, en in de winkel liggen ze altijd. Maar: ${PLEK_TEXT[id][2]}.` : 'Gewoon thuis, zonder gedoe.'); } };
  return (
    <>
      <p>Neem Nelson mee: elke plek geeft z'n eigen ingrediënten (elke {PLEK_TAPS} tikken één, en vanaf Koksniveau 2 liggen ze altijd in de winkel) en heeft drie streekgerechten die je alleen daar kookt. Elke plek heeft ook een nadeel. Wisselen is gratis.</p>
      <div className="choices">
        {['', ...PLEKKEN.map((p) => p.id)].map((id) => {
          const need = PLEKKEN.find((p) => p.id === id)?.reincs ?? 0;
          return view.reincs < need ? (
            <div key={id} className="perk perk--locked"><b>{PLEK_TEXT[id][0]}</b><small>na {need} reïncarnaties</small></div>
          ) : (
            <button key={id || 'thuis'} className="perk" aria-pressed={view.plek === id} disabled={view.plek === id} onClick={() => go(id)}>
              <b>{PLEK_TEXT[id][0]}</b>
              <small>{view.plek === id ? 'Nelson is hier · ' : ''}{id ? `${plekDrops(id).map(ingr).join(', ').toLowerCase()} · ${PLEK_TEXT[id][2]}` : PLEK_TEXT[id][2]}</small>
            </button>
          );
        })}
      </div>
    </>
  );
}

/** The Frituurdraak, the sous-chef: grows on bedorven food, an aura that changes your dishes. */
function Draak({ view, act, flash }: { view: Save; act: Act; flash: Flash }) {
  if (!hatched(view)) return <p>Koop het Drakenei bij Upgrades (vanaf Koksniveau 3). Er komt een draak uit die je helpt in de keuken.</p>;
  const need = DRAAK_FOOD[view.draak];
  return (
    <>
      <p>{need ? `Je draak eet bedorven en bijna bedorven spul uit je koelkast. Nog ${need - view.draakEten} hapjes tot niveau ${view.draak + 1}.` : 'Je draak is volgroeid.'} Kies een aura: de eerste is gratis, wisselen kost {AURA_VET} frituurvet.</p>
      <div className="choices">
        {AURAS.map(([id, lvl]) => (
          <button key={id} className="perk" aria-pressed={view.aura === id} disabled={lvl > view.draak || view.aura === id}
            onClick={() => (act('aura', id) ? (sounds.line('draak_aura', undefined, true), flash(AURA_TEXT[id][0], AURA_TEXT[id][1])) : flash('Lukt nu niet', `Wisselen kost ${AURA_VET} frituurvet.`))}>
            <b>{AURA_TEXT[id][0]}</b><small>{lvl > view.draak ? `vanaf niveau ${lvl}` : view.aura === id ? 'actief' : AURA_TEXT[id][1]}</small>
          </button>
        ))}
      </div>
    </>
  );
}

/** The kitchen: the Koelkast with what you can cook, the Winkel, the receptenboek, the draak and the moestuin. */
export function Keuken({ view, act, flash }: { view: Save; act: Act; flash: Flash }) {
  if (view.allTime < KEUKEN_AT) {
    return (
      <div className="screen">
        <Front title="KEUKEN" />
        <div className="screen__body screen__body--narrow tiles"><section className="card"><h2>Keuken</h2><p>De keuken gaat open bij {fmt(KEUKEN_AT)} snacks ooit.</p></section></div>
      </div>
    );
  }
  const lvl = kookNiveau(view), next = KOOK_LEVELS[lvl], from = KOOK_LEVELS[lvl - 1], vet = vetAt(view);
  const parts: [open: boolean, id: string, el: React.JSX.Element][] = [
    [true, 'kast', (
      <section className="card card--werk" aria-labelledby="k-kast">
        <h2 id="k-kast">Koelkast <small className="num">· Koksniveau {lvl}</small></h2>
        <ul className="shares">
          <li>
            <span className="shares__name">Frituurvet</span>
            <span className="shares__bar" aria-hidden><span style={{ width: `${(vet / VET_MAX) * 100}%` }} /></span>
            <span className="num">{Math.floor(vet)}/{VET_MAX}</span>
          </li>
          {next !== undefined && (
            <li>
              <span className="shares__name">Niveau {lvl + 1}</span>
              <span className="shares__bar" aria-hidden><span style={{ width: `${((view.kook - from) / (next - from)) * 100}%` }} /></span>
              <span className="num">{view.kook}/{next}</span>
            </li>
          )}
        </ul>
        <h3 className="section-title section-title--dark">Nelson heeft op</h3>
        <Gerechten view={view} />
        <h3 className="section-title section-title--dark">Je bord · <span className="num">{bordAt(view).length}/{BORD_MAX}</span></h3>
        <Bord view={view} act={act} flash={flash} />
        <Koelkast view={view} act={act} flash={flash} />
      </section>
    )],
    [true, 'plek', (
      <section className="card" aria-labelledby="k-plek">
        <h2 id="k-plek">Waar is Nelson? <small>· {PLEK_TEXT[view.plek][0]}</small></h2>
        <Plek view={view} act={act} flash={flash} />
      </section>
    )],
    [true, 'winkel', (
      <section className="card" aria-labelledby="k-winkel">
        <h2 id="k-winkel">Winkel</h2>
        <Winkel view={view} act={act} />
      </section>
    )],
    [view.allTime >= TUIN_AT, 'tuin', (
      <section className="card" aria-labelledby="k-tuin">
        <h2 id="k-tuin">Moestuin</h2>
        <Tuin view={view} act={act} flash={flash} />
      </section>
    )],
    [true, 'boek', (
      <section className="card" aria-labelledby="k-boek">
        <h2 id="k-boek">Receptenboek</h2>
        <Boek view={view} />
      </section>
    )],
    [hatched(view), 'draak', (
      <section className="card" aria-labelledby="k-draak">
        <h2 id="k-draak">Frituurdraak{hatched(view) && <small className="num"> · niveau {view.draak} van {PET_MAX}</small>}</h2>
        <Draak view={view} act={act} flash={flash} />
      </section>
    )],
  ];
  return (
    <div className="screen">
      <Front title="KEUKEN" />
      <div className="screen__body screen__body--narrow tiles">
        {[...parts.filter(([open]) => open), ...parts.filter(([open]) => !open)].map(([, id, el]) => <Fragment key={id}>{el}</Fragment>)}
      </div>
    </div>
  );
}
