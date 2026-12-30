import { TOCHT, TOCHT_BONUS, missieDone, missieKlaar, missieLoon, missieN, missieStand, souvenirs, type Action, type Missie, type Save } from '../../shared/index.ts';
import { TOCHT_TEXT, goalLock, goalText, klein } from '../data/tocht';
import { INGR_TEXT } from '../data/names';
import { duration, fmt } from '../format';
import { Icon } from '../ui/Icon';
import { Ingr } from '../ui/Ingredients';
import { Front } from '../ui/parts';

type Act = (...a: Action extends [number, ...infer R] ? R : never) => Save | null;
type Flash = (title: string, body?: string) => void;
const pct = (x: number) => `${fmt(x * 100)}%`;
const naam = (id: string) => TOCHT_TEXT[id][0];
/** "a, b en c" */
const list = (xs: string[]) => (xs.length > 1 ? `${xs.slice(0, -1).join(', ')} en ${xs[xs.length - 1]}` : xs[0] ?? '');

/** One open mission or klus: its story, goal with progress, reward and the button to claim it. */
function Kaart({ view, act, flash, m }: { view: Save; act: Act; flash: Flash; m: Missie }) {
  const stand = missieStand(view, m)!, klaar = missieKlaar(view, m), lock = !klaar && goalLock(view, m.goal), n = missieN(view, m);
  const claim = () => {
    const before = view.snacks, r = act('tocht', m.id);
    if (!r) return;
    const opened = TOCHT.filter((x) => r.missies[x.id] && !view.missies[x.id]).map((x) => naam(x.id).toLowerCase());
    if (m.klus) return flash(`${naam(m.id)}: klus geklaard!`, `${list(m.klus.map((k) => INGR_TEXT[k].toLowerCase()))} in je koelkast. Je kunt hem zo weer doen.`);
    flash(`${naam(m.id)}: gehaald!`, `+${fmt(r.snacks - before)} snacks en ${TOCHT_TEXT[m.id][2].toLowerCase()}.${opened.length ? ` Nu open: ${list(opened)}.` : ''}`);
  };
  return (
    <section className="card" aria-labelledby={`t-${m.id}`}>
      <h2 id={`t-${m.id}`}>{naam(m.id)}{m.klus && <small className="num"> · klus{n ? ` · ${n}× gedaan` : ''}</small>}</h2>
      <p>{TOCHT_TEXT[m.id][1]}</p>
      <ul className="shares">
        <li>
          <span className="shares__name">{goalText(m.goal, stand[1])}</span>
          <span className="shares__bar" aria-hidden><span style={{ width: `${stand[1] ? Math.min(1, stand[0] / stand[1]) * 100 : 100}%` }} /></span>
          <span className="num">{fmt(Math.min(stand[0], stand[1]))}/{fmt(stand[1])}</span>
        </li>
      </ul>
      {lock && <p className="route__lock">{lock}</p>}
      {m.klus ? (
        <p className="chips" aria-label={`Beloning: ${list(m.klus.map((k) => INGR_TEXT[k].toLowerCase()))}`}>
          Beloning: {m.klus.map((k, i) => <span key={i} className="chip"><Ingr id={k} size={22} />{INGR_TEXT[k]}</span>)}
        </p>
      ) : <p>Beloning: <b>{fmt(missieLoon(view, m))} snacks</b> en {TOCHT_TEXT[m.id][2].toLowerCase()} (+{pct(TOCHT_BONUS)} productie, deze run).</p>}
      <button className="btn btn--yellow" disabled={!klaar} onClick={claim}>{klaar ? (m.klus ? 'Klus afronden' : 'Souvenir ophalen') : 'Nog niet gehaald'}</button>
    </section>
  );
}

/** Nelson gaat op snackvontuur: a tree of missions, new every run, with klussen you can do again for ingredients. */
export function Snackvontuur({ view, act, flash }: { view: Save; act: Act; flash: Flash }) {
  const story = TOCHT.filter((m) => !m.klus), klussen = TOCHT.filter((m) => m.klus && view.missies[m.id]);
  const open = story.filter((m) => view.missies[m.id] && !missieDone(view, m));
  return (
    <div className="screen">
      <Front title="SNACKVONTUUR" />
      <div className="screen__body screen__body--narrow tiles">
        <p className="section-title section-title--dark">
          Elke run een nieuwe tocht. Haal een missie en de volgende gaan open; elk souvenir geeft +{pct(TOCHT_BONUS)} productie tot je volgende dieet. Klussen kun je steeds opnieuw doen, voor ingrediënten.
        </p>

        {open.length > 0 && <h3 className="section-title section-title--dark">Op pad · {open.length} open</h3>}
        {open.map((m) => <Kaart key={m.id} view={view} act={act} flash={flash} m={m} />)}
        {!open.length && (
          <section className="card"><h2>Alles gehaald!</h2><p>Nelson heeft de Gouden Frikandel. Na je volgende dieet gaat hij weer op pad, en de klussen kun je gewoon blijven doen.</p></section>
        )}

        {klussen.length > 0 && <h3 className="section-title section-title--dark">Klussen · steeds opnieuw</h3>}
        {klussen.map((m) => <Kaart key={m.id} view={view} act={act} flash={flash} m={m} />)}

        <h3 className="section-title section-title--dark">De kaart · {souvenirs(view)} van {story.length} souvenirs</h3>
        <ol className="route">
          {TOCHT.map((m) => {
            const done = missieDone(view, m), here = !!view.missies[m.id] && !done;
            return (
              <li key={m.id} className={`route__stop${done ? ' is-done' : here ? ' is-here' : ''}`}>
                <span className="route__dot" aria-hidden>{done ? <Icon name="check" size={16} stroke={2.6} /> : here ? <Icon name="kaart" size={16} stroke={2.2} /> : <Icon name="lock" size={14} stroke={2.2} />}</span>
                <span className="grow">
                  <b>{naam(m.id)}{m.klus ? ' (klus)' : ''}</b>
                  <small>
                    {done ? TOCHT_TEXT[m.id][2]
                      : here ? (m.klus ? `Open · ${missieN(view, m)}× gedaan` : 'Open')
                        : `Na ${list(m.na.map((id) => naam(id).toLowerCase()))} · ${m.goal === 'eet' ? `eet voor ${duration(m.n * 1000)} aan snacks` : klein(goalText(m.goal, m.n))}`}
                  </small>
                </span>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
