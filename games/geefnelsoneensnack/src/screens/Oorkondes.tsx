import { useState } from 'react';
import { ACHIEVEMENTS, BELLY_PER_ACH, SAUCES, belly, type Save } from '../../shared/index.ts';
import { duration } from '../format';
import { achievementText } from '../data/names';
import { fmt } from '../format';
import { Icon } from '../ui/Icon';
import { Front } from '../ui/parts';
import { Medal } from '../components/Seizoen';

const pct = (x: number) => `${fmt(x * 100, 0)}%`;
type Filter = 'all' | 'got' | 'todo';
const FILTERS: [Filter, string][] = [['all', 'Alles'], ['got', 'Behaald'], ['todo', 'Nog te doen']];

/** Achievements as framed certificates, and how full they make Nelson's belly. */
export function Oorkondes({ save }: { save: Save }) {
  const [filter, setFilter] = useState<Filter>('all');
  const have = new Set(save.ach), b = belly(save);
  const sauces = SAUCES.filter(([id]) => save.ups.includes(`saus:${id}`));
  const boost = sauces.reduce((x, [, k]) => x * (1 + b * k), 1) - 1;
  const shown = ACHIEVEMENTS.filter(({ id }) => filter === 'all' || (filter === 'got') === have.has(id));
  return (
    <div className="screen">
      <Front title="OORKONDES" aside={<span className="num">{save.ach.length} van {ACHIEVEMENTS.length}</span>}>
        <div className="belly grooves">
          <span className="tick"><Icon name="belly" size={40} stroke={2.2} /></span>
          <div>
            <b>Buik {Math.round(b * 100)}%</b>
            <span>Elke oorkonde +{pct(BELLY_PER_ACH)}. {sauces.length ? `Met je sauzen levert je buik nu +${fmt(boost * 100, 1)}% productie op.` : 'Koop sauzen in de winkel, dan levert je buik productie op.'}</span>
          </div>
        </div>
      </Front>
      <div className="screen__body screen__body--narrow tiles">
        {save.medals.length > 0 && (
          <section className="card" aria-labelledby="o-med">
            <h2 id="o-med">Seizoensmedailles</h2>
            <ul className="medals">
              {save.medals.map((m) => { const [season, rank] = m.split(':').map(Number); return <li key={m}><Medal rank={rank} size={20} /><span>Seizoen {season + 1}: nummer {rank}</span></li>; })}
            </ul>
          </section>
        )}
        <section className="card" aria-labelledby="o-rec">
          <h2 id="o-rec">Je records</h2>
          <dl className="facts">
            <dt>Snacks ooit</dt><dd>{fmt(save.allTime, 0, true)}</dd>
            <dt>Hoogste productie</dt><dd>{fmt(save.rec.sps ?? 0, 1)}/s</dd>
            <dt>Beste tik</dt><dd>{fmt(save.rec.tap ?? 0, 0, true)}</dd>
            <dt>Tikken tijdens een combo</dt><dd>{fmt(save.rec.combo ?? 0)}</dd>
            <dt>Gouden kroketten</dt><dd>{save.caught}{save.rec.burnt ? ` (${save.rec.burnt} verbrand)` : ''}</dd>
            <dt>Meeuwen verjaagd</dt><dd>{save.popped}{save.rec.gull ? ` · langst ${duration(save.rec.gull)}` : ''}</dd>
            <dt>Eetwedstrijden gewonnen</dt><dd>{save.duelWins}{save.rec.duel ? ` · snelst ${Math.ceil(save.rec.duel / 1000)} s` : ''}</dd>
            <dt>Gelukskoekjes</dt><dd>{save.fortunes}</dd>
            <dt>Diëten</dt><dd>{save.detoxes}</dd>
          </dl>
        </section>
        <div role="group" aria-label="Filter" className="chips">
          {FILTERS.map(([f, label]) => <button key={f} className="chip chip--dark" aria-pressed={filter === f} onClick={() => setFilter(f)}>{label}</button>)}
        </div>
        <ul className="certs">
          {shown.map(({ id }) => {
            const got = have.has(id), secret = id.startsWith('geheim:') && !got;
            const [name, desc, now] = secret ? ['???', 'Geheime oorkonde. Ontdek zelf hoe.'] : achievementText(id, save);
            return (
              <li key={id} className={`cert${got ? '' : ' cert--todo'}`}>
                <div>
                  <span className={`seal${got ? (id.startsWith('gold') ? ' seal--gold' : '') : ' seal--todo'}`} aria-hidden />
                  <b>{name}</b>
                  <span>{desc}</span>
                  {!got && <span className="cert__now">{now}<span className="sr-only"> (nog niet behaald)</span></span>}
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
