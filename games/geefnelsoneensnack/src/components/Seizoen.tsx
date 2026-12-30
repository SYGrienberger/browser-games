import { MEDAL_TOP, SEIZOEN_BASE, seasonEnd, seasonOf } from '../../shared/index.ts';
import { useEffect, useState } from 'react';
import { Icon } from '../ui/Icon';
import { Modal } from './Modal';

/** "3 d 4 u 12 min", and under a day "4:12:09". */
export const countdown = (ms: number) => {
  const s = Math.max(0, Math.floor(ms / 1000)), d = Math.floor(s / 86_400), h = Math.floor(s / 3600) % 24, m = Math.floor(s / 60) % 60;
  return d ? `${d} d ${h} u ${m} min` : `${h}:${String(m).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
};

/** A clock that ticks every second. */
function useNow() {
  const [now, setNow] = useState(Date.now);
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);
  return now;
}
const two = (n: number) => String(n).padStart(2, '0');
/** "2d 11:07:42": the big clock in the pop-up. */
const clock = (ms: number) => {
  const s = Math.max(0, Math.floor(ms / 1000)), d = Math.floor(s / 86_400);
  return `${d ? `${d}d ` : ''}${two(Math.floor(s / 3600) % 24)}:${two(Math.floor(s / 60) % 60)}:${two(s % 60)}`;
};
const when = new Intl.DateTimeFormat('nl-NL', { timeZone: 'Europe/Amsterdam', weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });

/** Once a season, for everyone: when the Seizoensfinale is, with a ticking clock, and what happens then. */
export function SeizoenPopup({ onRanglijst, onClose }: { onRanglijst: () => void; onClose: () => void }) {
  const now = useNow(), end = seasonEnd(seasonOf(now)), pct = (x: number) => Math.round(x * 100);
  return (
    <Modal title="Seizoensfinale!" onClose={onClose}>
      <div className="display grooves finale-clock" role="timer" aria-label={`Nog ${countdown(end - now)}`}>
        <span className="display__big" aria-hidden>{clock(end - now)}</span>
      </div>
      <p className="finale-when">{when.format(end)}</p>
      <ul className="finale-list">
        <li><b>Dan begint iedereen opnieuw.</b> Snacks, gebouwen, magen: alles terug naar nul. Je oorkondes en records blijven.</li>
        <li><b>Meedoen loont.</b> Iedereen die dit seizoen meedeed krijgt +{pct(SEIZOEN_BASE)}% productie in het nieuwe seizoen.</li>
        <li><b>De top {MEDAL_TOP} krijgt een medaille</b>, voor altijd naast je naam en in de Hall of Fame.</li>
        <li><b>In het laatste uur</b> komen er voor iedereen dubbel zoveel gouden kroketten.</li>
      </ul>
      <p className="finale-when">Een seizoen duurt een maand: de finale is op de laatste zondag van de maand, om 20:00. De klok staat op de ranglijst.</p>
      <button className="btn btn--yellow" data-autofocus onClick={onRanglijst}>Naar de ranglijst</button>
      <button className="link" onClick={onClose}>Begrepen</button>
    </Modal>
  );
}

/** The explanation for the ranglijst, with its own ticking countdown. */
export function SeizoenNote() {
  const now = useNow();
  const pct = (x: number) => Math.round(x * 100);
  return (
    <span className="finale finale--season">
      <b>Seizoensfinale · nog {countdown(seasonEnd(seasonOf(now)) - now)}</b>
      {' '}Dan beginnen we met zijn allen opnieuw. Wie dit seizoen heeft meegedaan krijgt +{pct(SEIZOEN_BASE)}% productie in het nieuwe seizoen. De top {MEDAL_TOP} krijgt een medaille, en in het laatste uur komen er voor iedereen dubbel zoveel gouden kroketten.
    </span>
  );
}

/** A season medal next to a name: gold, silver, bronze, then plain for 4 and 5. */
export function Medal({ rank, size = 14 }: { rank: number; size?: number }) {
  return <span className={`medal is-${rank}`} role="img" aria-label={`medaille: nummer ${rank} van een seizoen`}><Icon name="medaille" size={size} stroke={2.2} /></span>;
}
