import {
  GELOOF_MAX, GELOOF_MS, GODEN_AT, GODS, GOD_SLOT, GOD_SWAPS, GOD_SWAP_MS, REINC_AT, RELICS, RELIC_ODDS, RELIC_REINC, RELIC_SLOTS, TIER_REINC, VET_TREE, ZEGENS,
  freeHeilig, geloofAt, heiligGain, swapsAt, vetNode, HOOGMOED_MIS, MEESTER_MAX, meesters, type Action, type Save,
} from '../../shared/index.ts';
import { ALTARS, GOD_TEXT, RELIC_TEXT, TREE_BRANCHES, TREE_TEXT, ZEGEN_MIS_TEXT, ZEGEN_TEXT } from '../data/names';
import { sounds } from '../audio/SoundEngine';
import { duration, fmt } from '../format';
import { Front } from '../ui/parts';

type Act = (...a: Action extends [number, ...infer R] ? R : never) => Save | null;
type Flash = (title: string, body?: string) => void;
const after = (n: number) => `na je ${n}e reïncarnatie`;

/** Zegeningen: the geloof meter and what you can speak with it. */
function Zegeningen({ view, act, flash }: { view: Save; act: Act; flash: Flash }) {
  const g = geloofAt(view), full = g >= GELOOF_MAX ? 0 : (GELOOF_MAX - g) * GELOOF_MS, proud = vetNode(view, 'z4') ? HOOGMOED_MIS : 1;
  const speak = (id: string) => {
    const r = act('zegen', id);
    if (!r) return flash('Dat kan nu niet', id === 'goud' ? 'Er hangt al een gouden kroket.' : id === 'groei' ? 'Er staat niks in je moestuin.' : 'Te weinig geloof.');
    if ((r.rec.zegenmis ?? 0) > (view.rec.zegenmis ?? 0)) sounds.line('zegen_mis', undefined, true);
    else sounds.line(id === 'mirakel' ? 'mirakel' : 'zegen', undefined, true);
    if ((r.rec.zegenmis ?? 0) > (view.rec.zegenmis ?? 0)) return flash('Mislukt!', `De zegening ging mis: ${ZEGEN_MIS_TEXT[id]}.`);
    flash(ZEGEN_TEXT[id][0], `Gelukt: ${ZEGEN_TEXT[id][1]}.`);
  };
  return (
    <>
      <p>Geloof loopt vanzelf vol. Spreek er een zegening mee uit. Hoe sterker de zegening, hoe groter de kans dat hij misgaat, en misgaan kost je wat.{proud > 1 ? ` Met Hoogmoed is alles 2× zo sterk, en gaat het ${fmt(HOOGMOED_MIS, 1)}× zo vaak mis.` : ''}</p>
      <ul className="shares">
        <li><span className="shares__name">Geloof</span><span className="shares__bar" aria-hidden><span style={{ width: `${(g / GELOOF_MAX) * 100}%` }} /></span><span className="num">{Math.floor(g)}/{GELOOF_MAX}</span></li>
      </ul>
      {full > 0 && <small className="lab-src">Vol over {duration(full)}.</small>}
      <div className="choices">
        {ZEGENS.map(([id, cost, reincs, mis]) => (view.reincs < reincs ? (
          <div key={id} className="perk perk--locked"><b>{ZEGEN_TEXT[id][0]}</b><small>opent {after(reincs)}</small></div>
        ) : (
          <button key={id} className="perk" disabled={g < cost} onClick={() => speak(id)}>
            <b>{ZEGEN_TEXT[id][0]} <span className="num">{cost}</span></b>
            <small>{ZEGEN_TEXT[id][1]} · {Math.round(Math.min(1, mis * proud) * 100)}% kans dat het misgaat: {ZEGEN_MIS_TEXT[id]}</small>
          </button>
        )))}
      </div>
    </>
  );
}

/** The Heilig vet-boom: four branches (the last one, the Zonden, each with a catch); a node needs the one above it. */
function Boom({ view, act, flash }: { view: Save; act: Act; flash: Flash }) {
  const free = freeHeilig(view), taken = meesters(view), full = taken.length >= MEESTER_MAX;
  return (
    <>
      <p>Elke reïncarnatie levert Heilig vet op, meer naarmate Nelson in dat leven meer at. Je hebt <b className="num">{fmt(free)}</b> over. Krachten blijven voor altijd, maar je kunt ze terugnemen en het vet ergens anders aan uitgeven.</p>
      <p>De 4e en 5e kracht van een tak zijn het <b>meesterschap</b>. Je kunt er maar {MEESTER_MAX} van de 4 kiezen{taken.length ? ` (nu: ${taken.map((b) => TREE_BRANCHES[b][1].toLowerCase()).join(' en ')})` : ''}; wil je een andere, neem er dan eerst een terug.</p>
      {TREE_BRANCHES.map(([b, name]) => (
        <div key={b}>
          <h3>{name}</h3>
          <div className="choices">
            {VET_TREE.filter(([id]) => id[0] === b).map(([id, cost], i, row) => {
              const has = vetNode(view, id), late = view.reincs < TIER_REINC[i], open = !late && (i === 0 || vetNode(view, row[i - 1][0])), meester = i === 3 && full;
              return has ? (
                <div key={id} className="perk is-owned">
                  <b>{TREE_TEXT[id][0]}</b><small>{TREE_TEXT[id][1]}</small>
                  {!vetNode(view, row[i + 1]?.[0] ?? '') && <button className="link" onClick={() => act('terug', 'heilig', id)}>Terugnemen (+{cost} Heilig vet)</button>}
                </div>
              ) : (
                <button key={id} className={`perk${open ? '' : ' perk--locked'}`} disabled={!open || meester || free < cost}
                  onClick={() => { if (!act('heilig', id)) return; if (/^z\d$/.test(id)) sounds.line('zonde', undefined, true); flash(TREE_TEXT[id][0], `Voor altijd: ${TREE_TEXT[id][1]}.`); }}>
                  <b>{TREE_TEXT[id][0]} <span className="num">{cost}</span></b><small>{late ? `opent ${after(TIER_REINC[i])}` : !open ? `eerst ${TREE_TEXT[row[i - 1][0]][0]}` : meester ? `meesterschap: je hebt er al ${MEESTER_MAX}` : TREE_TEXT[id][1]}</small>
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </>
  );
}

/** Relikwieën: what you found, and the RELIC_SLOTS altars to put them on. */
function Relikwieen({ view, act }: { view: Save; act: Act }) {
  return (
    <>
      <p>Soms vind je een relikwie: bij ongeveer één op de {RELIC_ODDS} gouden kroketten, wasberen en ufo's. Zet er {RELIC_SLOTS} op een altaar voor hun kracht. Wisselen kost niks.</p>
      <div className="altars">
        {view.altaar.map((x, i) => (
          <div key={i} className={`altar${x ? ' is-full' : ''}`}>
            <small>Altaar {i + 1}</small>
            <b>{x ? RELIC_TEXT[x][0] : 'Leeg'}</b>
            {x && <button className="link" onClick={() => act('relic', i, '')}>Eraf halen</button>}
          </div>
        ))}
      </div>
      <div className="choices">
        {RELICS.map((x, k) => {
          if (!view.relics.includes(x)) return <div key={x} className="perk perk--locked"><b>???</b><small>{view.reincs < RELIC_REINC[k] ? `Te vinden ${after(RELIC_REINC[k])}` : 'Nog niet gevonden'}</small></div>;
          const at = view.altaar.indexOf(x);
          return (
            <div key={x} className={`perk god${at >= 0 ? ' is-owned' : ''}`}>
              <b>{RELIC_TEXT[x][0]}</b><small>{RELIC_TEXT[x][1]}</small>
              <span className="god__slots" role="group" aria-label={`${RELIC_TEXT[x][0]} op een altaar zetten`}>
                {view.altaar.map((_, i) => (
                  <button key={i} className="chip" disabled={at === i} aria-label={`Op altaar ${i + 1}`} onClick={() => act('relic', i, x)}>{i + 1}</button>
                ))}
              </span>
            </div>
          );
        })}
      </div>
    </>
  );
}

/** Snacktempel: three altars, the gods with their good and bad, and the wissels it costs to place one. */
function Goden({ view, act, flash }: { view: Save; act: Act; flash: Flash }) {
  if (view.allTime < GODEN_AT) return <p>De Snacktempel gaat open bij {fmt(GODEN_AT)} snacks ooit.</p>;
  const sw = swapsAt(view), next = sw < GOD_SWAPS ? GOD_SWAP_MS * (1 - (sw % 1)) : 0;
  const place = (i: number, g: string) => {
    if (act('god', i, g)) return flash(g ? `${GOD_TEXT[g][0]} op het ${ALTARS[i].toLowerCase()}` : 'Altaar leeg', g ? `${GOD_TEXT[g][1]}, maar ${GOD_TEXT[g][2]} (${GOD_SLOT[i] * 100}% sterk).` : undefined);
    flash('Geen wissels', `Over ${duration(next)} heb je er weer een.`);
  };
  return (
    <>
      <p>Zet snackgoden op je altaren. Elke god helpt én kost iets. Het hoofdaltaar werkt voor 100%, het zijaltaar 50%, het kaarsje 25%. Een god plaatsen kost een wissel; je hebt er hooguit {GOD_SWAPS} en krijgt er elk uur een terug.</p>
      <ul className="shares">
        <li><span className="shares__name">Wissels</span><span className="shares__bar" aria-hidden><span style={{ width: `${(sw / GOD_SWAPS) * 100}%` }} /></span><span className="num">{Math.floor(sw)}/{GOD_SWAPS}</span></li>
      </ul>
      {next > 0 && <small className="lab-src">Volgende wissel over {duration(next)}.</small>}
      <div className="altars">
        {GOD_SLOT.map((f, i) => {
          const g = view.goden[i];
          return (
            <div key={i} className={`altar${g ? ' is-full' : ''}`}>
              <small>{ALTARS[i]} · {f * 100}%</small>
              <b>{g ? GOD_TEXT[g][0] : 'Leeg'}</b>
              {g && <button className="link" onClick={() => place(i, '')}>Eraf halen</button>}
            </div>
          );
        })}
      </div>
      <div className="choices">
        {GODS.map((g) => {
          const at = view.goden.indexOf(g);
          return (
            <div key={g} className={`perk god${at >= 0 ? ' is-owned' : ''}`}>
              <b>{GOD_TEXT[g][0]}</b>
              <small><span className="god__good">+ {GOD_TEXT[g][1]}</span><br /><span className="god__bad">− {GOD_TEXT[g][2]}</span></small>
              <span className="god__slots" role="group" aria-label={`${GOD_TEXT[g][0]} plaatsen`}>
                {GOD_SLOT.map((_, i) => (
                  <button key={i} className="chip" disabled={at === i || sw < 1} aria-label={`Op het ${ALTARS[i].toLowerCase()}`} onClick={() => place(i, g)}>{i + 1}</button>
                ))}
              </span>
            </div>
          );
        })}
      </div>
    </>
  );
}

/** The Frituurtempel: zegeningen, the Heilig vet-boom and the relikwieën from the first reïncarnatie, and the Snacktempel. */
export function Tempel({ view, act, flash }: { view: Save; act: Act; flash: Flash }) {
  const gain = heiligGain(view);
  return (
    <div className="screen">
      <Front title="FRITUURTEMPEL" />
      <div className="screen__body screen__body--narrow tiles">
        {view.reincs === 0 ? (
          <section className="card" aria-labelledby="t-dicht">
            <h2 id="t-dicht">Na je eerste reïncarnatie</h2>
            <p>Laat Nelson één keer reïncarneren en de tempel gaat helemaal open: zegeningen met geloof, een boom vol krachten voor Heilig vet, en relikwieën om te vinden.</p>
            <p>{gain > 0 ? `Reïncarneer je nu, dan krijg je ${fmt(gain)} Heilig vet.` : `Daarvoor moet Nelson in één leven ${fmt(REINC_AT)} snacks eten.`}</p>
          </section>
        ) : (
          <>
            <section className="card" aria-labelledby="t-zegen"><h2 id="t-zegen">Zegeningen</h2><Zegeningen view={view} act={act} flash={flash} /></section>
            <section className="card" aria-labelledby="t-boom"><h2 id="t-boom">Heilig vet</h2><Boom view={view} act={act} flash={flash} /></section>
            <section className="card" aria-labelledby="t-relic"><h2 id="t-relic">Relikwieën <small className="num">{view.relics.length}/{RELICS.length}</small></h2><Relikwieen view={view} act={act} /></section>
          </>
        )}
        <section className="card" aria-labelledby="t-goden"><h2 id="t-goden">Snacktempel</h2><Goden view={view} act={act} flash={flash} /></section>
      </div>
    </div>
  );
}
