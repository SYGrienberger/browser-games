import { useRef, useState } from 'react';
import { LIJF_REINC, LIJVEN, CHALLENGES, DETOX_AT, UPGRADES, LIFE_PERKS, PERKS, REINC_AT, REINC_FULL, STOMACH_PERK, UITDAGING_DOEL, breakdown, detoxGain, eaten, erfKeus, freeLevens, freeStomachs, heiligGain, inruilEach, legends, naDieet, erfActief, erfTier, runOf, RARITIES, ERF_MAX, reincGain, reincNeed, sps, stomachAt, stomachFull, stomachPct, type Save } from '../../shared/index.ts';
import { LIJF_TEXT, BUILDING_NAMES, RARITY_TEXT, CHALLENGE_TEXT, LIFE_PERK_TEXT, PERK_TEXT, upgradeText } from '../data/names';
import { age, kilos, weighs } from '../data/leven';
import { Segmented } from '../ui/parts';
import { fmt } from '../format';
import { Icon } from '../ui/Icon';

const HOLD_MS = 2000;
const magen = (n: number) => `${fmt(n)} ${n === 1 ? 'maag' : 'magen'}`;
const levens = (n: number) => `${n} ${n === 1 ? 'leven' : 'levens'}`;

/** Prestige: hold the button to reset the run for extra stomachs; stomachs buy perks. Below it the second reset, the reïncarnatie, for Levens. */
export function Detox({ view, onDetox, onPerk, onReinc, onLperk, onRefund, onVast, onErf, onBack }: { view: Save; onDetox: (challenge?: string) => void; onPerk: (id: string) => void; onVast: (slot: number, id: string) => void; onErf: (id: string) => void; onReinc: (lijf: string) => void; onLperk: (id: string) => void; onRefund: (kind: 'perk' | 'lperk', id: string) => void; onBack: () => void }) {
  const [holding, setHolding] = useState<'detox' | 'reinc' | null>(null);
  const timer = useRef<number>(undefined);
  const gain = detoxGain(view), [after, inrAfter] = naDieet(view, gain), [allIn, inrAll] = naDieet({ ...view, erf: '' }, gain);
  const legs = legends(view), erf = erfKeus(view), each = inruilEach(view, gain), delta = after - view.stomachs;
  const free = Math.max(0, freeStomachs(view)); // keeping a legendarische upgrade can leave fewer stomachs than the perks cost: they stay
  const [mode, setMode] = useState<string>('gewoon');
  const [lijf, setLijf] = useState(''); // what Nelson is reborn as (from the LIJF_REINC-th reïncarnatie)
  const can = mode === 'gewoon' ? gain > 0 : view.allTime >= DETOX_AT;
  const start = (what: 'detox' | 'reinc') => {
    setHolding(what);
    timer.current = window.setTimeout(() => { setHolding(null); if (what === 'reinc') onReinc(view.reincs >= LIJF_REINC ? lijf : ''); else onDetox(mode === 'gewoon' ? undefined : mode); }, HOLD_MS);
  };
  const stop = () => { setHolding(null); clearTimeout(timer.current); };
  const slots = [1, 2, 3].filter((k) => view.perks.includes(`vast${k}`)).length;
  const upName = (id: string) => { const u = UPGRADES.find((x) => x.id === id); return u ? upgradeText(u, view).name : id; };
  const per = view.perks.includes('magen') ? STOMACH_PERK : undefined, fullAfter = stomachFull(view) - view.inruil + inrAfter;
  const magenX = (n: number, inr: number) => 1 + stomachPct(n, per, stomachFull(view) - view.inruil + inr);
  // What trading in one adds to production, and what keeping one costs, against trading them all in
  const ruilPct = magenX(allIn, inrAll) / magenX(allIn - each, inrAll - each) - 1;
  const keepPct = 1 - magenX(...naDieet({ ...view, erf: legs[0] ?? '' }, gain).slice(0, 2) as [number, number]) / magenX(allIn - each, inrAll - each);
  const actief = erfActief(view), canKeep = erfActief(view, runOf(view) + 1).length < ERF_MAX;
  const keepLeft = naDieet({ ...view, erf: legs[0] ?? '' }, gain)[0];
  const share = Object.fromEntries(breakdown(view)), total = sps(view) || 1;
  const bonus = LIJVEN.find((l) => l.id === view.lijf)?.bonus ?? 0;
  const rg = reincGain(view), life = eaten(view), w = weighs(life), freeL = freeLevens(view);
  const hold = (what: 'detox' | 'reinc', label: string) => (
    <button className={`btn btn--red hold${holding === what ? ' is-holding' : ''}`} aria-describedby="dx-hint"
      onPointerDown={() => start(what)} onPointerUp={stop} onPointerLeave={stop} onPointerCancel={stop} onContextMenu={(e) => e.preventDefault()}
      onKeyDown={(e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); start(what); } }}
      onKeyUp={(e) => { if (e.key === ' ' || e.key === 'Enter') stop(); }}>
      <span className="hold__fill" aria-hidden /><span>{label}</span>
    </button>
  );

  return (
    <div className="screen shutter">
      <div className="screen__body screen__body--narrow">
        <div className="detox-top">
          <button className="icon-btn" aria-label="Terug" onClick={onBack}><Icon name="back" size={22} stroke={2} /></button>
          <span className="pill-dark">{fmt(view.allTime, 0, true)} ooit</span>
        </div>
        <div className="sign-wrap">
          <svg width="160" height="46" viewBox="0 0 160 46" aria-hidden><path d="M30 46 80 6l50 40" fill="none" stroke="#3D4448" strokeWidth="2.5" /><circle cx="80" cy="6" r="4" fill="#3D4448" /></svg>
          <div className="sign">
            <small>{gain > 0 ? 'TIJDELIJK GESLOTEN' : 'GEWOON OPEN'}</small>
            <h1>{gain > 0 ? 'Nelson gaat op dieet' : 'Nog geen dieet'}</h1>
            <p>{gain > 0 ? `Snacks, gebouwen en upgrades gaan terug naar nul${Object.keys(view.beurs).length || view.gulls.length ? ', en meeuwen en wat er op de beurs staat ben je kwijt: verjaag en verkoop ze eerst' : ''}. Je magen, oorkondes en plek op de ranglijst blijven.`
              : view.allTime < DETOX_AT ? `Op dieet kan vanaf ${fmt(DETOX_AT)} snacks ooit. Nu: ${fmt(view.allTime)}.` : `Je volgende maag komt bij ${fmt(stomachAt(after + 1))} snacks ooit.`}</p>
          </div>
        </div>

        {/* The reïncarnatie sits under the long list of perks: on a phone, say it's there */}
        {rg > 0 && (
          <button className="btn btn--yellow" onClick={() => document.getElementById('dx-reinc')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}>
            Reïncarneren: +{levens(rg)}
          </button>
        )}

        <section className="gain" aria-labelledby="dx-winst">
          <div className="gain__head">
            <h2 id="dx-winst">{gain > 0 ? 'Je krijgt erbij' : 'Je magen'}</h2>
            <b>{gain > 0 ? `${delta < 0 ? '−' : '+'}${magen(Math.abs(delta))}` : magen(view.stomachs)}</b>
          </div>
          <dl className="facts">
            <dt>Magen</dt><dd>{gain > 0 ? `${view.stomachs} → ${after}` : view.stomachs}</dd>
            {gain > 0 && inrAfter > view.inruil && !erf && <><dt>Waarvan ingeleverd</dt><dd>{magen(inrAfter - view.inruil)} (tellen altijd volledig)</dd></>}
            {gain > 0 && erf && <><dt>Meenemen kost</dt><dd>de helft van wat je magen doen</dd></>}
            <dt>Productie, voor altijd</dt><dd>+{fmt(stomachPct(gain > 0 ? after : view.stomachs, per, gain > 0 ? fullAfter : stomachFull(view)) * 100, 0)}%{after > fullAfter ? ` (boven ${fmt(fullAfter)} magen telt elke maag minder)` : ''}</dd>
            <dt>Volgende maag</dt><dd>bij {fmt(Math.max(DETOX_AT, stomachAt(after + 1)), 0, true)} ooit</dd>
          </dl>
          <div className="perks">
            <span>Te koop met magen ({free} over). Je kunt alles terugnemen en de magen ergens anders aan uitgeven:</span>
            {PERKS.map(([id, cost, need]) => {
              const [name, desc] = PERK_TEXT[id], owned = view.perks.includes(id), locked = !!need && !view.perks.includes(need);
              const needed = PERKS.some(([x, , n]) => n === id && view.perks.includes(x)); // something you have needs it
              return owned ? (
                <div key={id} className="perk is-owned">
                  <b>{name}</b><small>{desc} · gekocht</small>
                  {!needed && <button className="link" onClick={() => onRefund('perk', id)}>Terugnemen (+{magen(cost)})</button>}
                </div>
              ) : (
                <button key={id} className="perk" disabled={locked || free < cost} onClick={() => onPerk(id)}>
                  <b>{name}</b><small>{desc} · {locked ? `eerst ${PERK_TEXT[need][0]}` : magen(cost)}</small>
                </button>
              );
            })}
          </div>
        </section>

        {slots > 0 && (
          <section className="gain" aria-labelledby="dx-vast">
            <div className="gain__head"><h2 id="dx-vast">Vaste plekken</h2><b>{slots}</b></div>
            <small className="hint">Kies upgrades die je hebt: die blijven na je dieet. Een plek kun je zo vaak omzetten als je wilt.</small>
            {Array.from({ length: slots }, (_, k) => {
              const cur = view.vast[k] ?? '';
              const opts = view.ups.filter((u) => u !== 'draak' && (u === cur || !view.vast.includes(u)));
              return (
                <label key={k} className="vast">
                  <span>Plek {k + 1}</span>
                  <select className="field" value={cur} onChange={(e) => onVast(k, e.target.value)}>
                    <option value="">Leeg</option>
                    {opts.map((u) => <option key={u} value={u}>{upName(u)}</option>)}
                  </select>
                </label>
              );
            })}
          </section>
        )}

        {(legs.length > 0 || actief.length > 0) && (
          <section className="gain" aria-labelledby="dx-erf">
            <div className="gain__head"><h2 id="dx-erf">Legendarisch</h2><b>{erf ? 'meenemen' : legs.length ? 'inleveren' : 'meegenomen'}</b></div>
            {legs.length > 0 && (
              <>
                <p className="gain__text">Bij je dieet lever je je legendarische upgrades in: elk is {magen(each)} waard, die altijd volledig tellen (+{fmt(ruilPct * 100, 1)}% productie, tot je reïncarneert).</p>
                {canKeep ? <p className="gain__text">Of neem er één mee: die is je volgende run legendarisch, de run daarna episch en de derde zeldzaam (kopen moet je hem steeds opnieuw). Dat is duur: tot je reïncarneert doen je magen nog maar de helft. Je houdt {magen(keepLeft)} over in plaats van {fmt(allIn - each)} (−{fmt(keepPct * 100, 0)}% productie), en die krijg je met een dieet niet terug.</p>
                  : <p className="gain__text">Meenemen kan weer als je vorige meegenomen upgrade is uitgewerkt.</p>}
                {canKeep && <div className="choices">
                  {legs.map((id) => {
                    const b = id.split(':')[0], pct = ((share[b] ?? 0) / total) * 100, on = erf === id;
                    return (
                      <button key={id} className="perk" aria-pressed={on} onClick={() => onErf(on ? '' : id)}>
                        <b>{upName(id)}</b>
                        <small>{BUILDING_NAMES[b]?.many ?? b}: {fmt(pct, pct < 10 ? 1 : 0)}% van je productie · {on ? `gaat mee: −${fmt(keepPct * 100, 0)}% productie` : `inleveren: +${magen(each)}`}</small>
                      </button>
                    );
                  })}
                </div>}
                {canKeep && <small className="hint">{erf ? `Je neemt ${upName(erf)} mee. Tik nog een keer om hem toch in te leveren.` : 'Tik er één aan om hem mee te nemen in plaats van in te leveren.'}</small>}
              </>
            )}
            {actief.map(([id]) => <small key={id} className="hint">Meegenomen: {upName(id)}, nu {RARITY_TEXT[RARITIES[erfTier(view, id)][0]].toLowerCase()}{erfTier(view, id, runOf(view) + 1) > 0 ? `, na je dieet ${RARITY_TEXT[RARITIES[erfTier(view, id, runOf(view) + 1)][0]].toLowerCase()}` : ', na je dieet weer gewoon geloot'}</small>)}
          </section>
        )}

        {view.uitdaging && (
          <div className="notice" role="status">
            <span>Uitdaging bezig: <b>{CHALLENGE_TEXT[view.uitdaging][0]}</b> ({CHALLENGE_TEXT[view.uitdaging][1].toLowerCase()}). Nog {fmt(Math.max(0, UITDAGING_DOEL - (view.allTime - view.runAt)))} snacks.</span>
          </div>
        )}
        {view.allTime >= DETOX_AT && (
          <section className="gain" aria-labelledby="dx-uit">
            <div className="gain__head"><h2 id="dx-uit">Dieet of uitdaging?</h2></div>
            <Segmented label="Soort dieet" value={mode} onChange={setMode}
              options={[['gewoon', 'Gewoon'], ...CHALLENGES.map((c): [string, string] => [c, CHALLENGE_TEXT[c][0]])]} />
            <small className="hint">{mode === 'gewoon' ? 'Een gewoon dieet, voor extra magen.'
              : `${CHALLENGE_TEXT[mode][1]} tot je ${fmt(UITDAGING_DOEL)} snacks hebt gegeten. Dan krijg je een oorkonde. Ook zonder nieuwe magen.`}</small>
          </section>
        )}

        <div className="detox-actions">
          {can && (
            <>
              {hold('detox', mode === 'gewoon' ? 'Houd vast: op dieet' : 'Houd vast: uitdaging')}
              <span id="dx-hint" className="hint">2 seconden vasthouden, zodat je niet per ongeluk reset</span>
            </>
          )}
          <button className="link" onClick={onBack}>Nog even niet</button>
        </div>

        {(view.allTime >= REINC_AT || view.levens > 0) && (
          <section className="gain gain--reinc" aria-labelledby="dx-reinc">
            <div className="gain__head">
              <h2 id="dx-reinc">Reïncarnatie</h2>
              <b>{rg > 0 ? `+${levens(rg)}` : levens(view.levens)}</b>
            </div>
            <p className="gain__text">Nelson weegt {fmt(kilos(life))} kilo{w ? `: ${w}` : ''}. Met dit gewicht wordt hij hooguit {age(life)} jaar.</p>
            <p className="gain__text">{rg > 0 ? 'Laat je hem gaan, dan sterft Nelson en wordt hij herboren. Je verliest alles van een dieet, plus je magen en wat je ermee kocht. Snacks ooit, oorkondes, de vitrine, de draak en je gouden saus blijven.'
              : life < reincNeed(view) ? `Nelson kan reïncarneren als hij in dit leven ${fmt(reincNeed(view))} snacks heeft gegeten. Nu: ${fmt(life)}.`
              : `Het volgende leven komt bij ${fmt(REINC_AT * 10 ** view.levens)} snacks ooit.`}</p>
            <dl className="facts">
              <dt>Levens</dt><dd>{rg > 0 ? `${view.levens} → ${view.levens + rg}` : view.levens}{bonus > 0 && rg > 0 ? ` (+${bonus} als ${LIJF_TEXT[view.lijf][0]})` : ''}</dd>
              {view.reincs >= LIJF_REINC && <><dt>Dit leven</dt><dd>{LIJF_TEXT[view.lijf][0]}</dd></>}
              <dt>Heilig vet (Frituurtempel)</dt><dd>{fmt(view.heilig)}{rg > 0 ? ` → ${fmt(view.heilig + heiligGain(view))}` : ''}</dd>
              <dt>Magen die volledig tellen</dt><dd>{fmt(stomachFull(view))}{rg > 0 ? ` → ${fmt(stomachFull(view) + rg * REINC_FULL)}` : ''}</dd>
            </dl>
            <div className="perks">
              <span>Te koop met levens ({freeL} over), voor altijd:</span>
              {LIFE_PERKS.map(([id, cost]) => {
                const [name, desc] = LIFE_PERK_TEXT[id], owned = view.lperks.includes(id);
                return owned ? (
                  <div key={id} className="perk is-owned">
                    <b>{name}</b><small>{desc} · gekocht</small>
                    <button className="link" onClick={() => onRefund('lperk', id)}>Terugnemen (+{levens(cost)})</button>
                  </div>
                ) : (
                  <button key={id} className="perk" disabled={freeL < cost} onClick={() => onLperk(id)}>
                    <b>{name}</b><small>{desc} · {levens(cost)}</small>
                  </button>
                );
              })}
            </div>
            {rg > 0 && view.reincs >= LIJF_REINC && (
              <div className="perks">
                <span>Levensloop: als wat wordt Nelson herboren? Een zwaarder leven geeft bij je volgende reïncarnatie extra levens.</span>
                {['', ...LIJVEN.map((l) => l.id)].map((id) => (
                  <button key={id || 'nelson'} className="perk" aria-pressed={lijf === id} onClick={() => setLijf(id)}>
                    <b>{LIJF_TEXT[id][0]}</b><small>{LIJF_TEXT[id][1]}{id ? ` · straks +${levens(LIJVEN.find((l) => l.id === id)!.bonus)}` : ''}</small>
                  </button>
                ))}
              </div>
            )}
            {rg > 0 && hold('reinc', 'Houd vast: Nelson laten gaan')}
          </section>
        )}
      </div>
    </div>
  );
}
