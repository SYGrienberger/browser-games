import { useEffect, useRef } from 'react';
import { DETOX_AT, sps, type Save } from '../../shared/index.ts';
import { duration, fmt } from '../format';

const DAY = new Intl.DateTimeFormat('nl-NL', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

/** Welkom terug: a receipt printing out of the counter with what Nelson ate while you were away. */
export function Bon({ earned, awayMs, view, rank, onClose, onRanglijst }: { earned: number; awayMs: number; view: Save; rank: number | null; onClose: () => void; onRanglijst: () => void }) {
  const ok = useRef<HTMLButtonElement>(null);
  useEffect(() => { ok.current?.focus(); }, []);
  const rate = view.perks.includes('offline') ? 25 : 10, cap = view.perks.includes('lang') ? 24 : 8;
  return (
    <div className="bon-wrap" role="dialog" aria-modal="true" aria-labelledby="bon-title" onKeyDown={(e) => e.key === 'Escape' && onClose()}>
      <div className="bon-slot" />
      <div className="bon">
        <div className="bon__paper">
          <div className="bon__shop"><b>SNACKBAR NELSON</b><span>{DAY.format(new Date())}</span></div>
          <h1 id="bon-title">Terwijl je weg was heeft Nelson {fmt(earned)} snacks gegeten</h1>
          <hr />
          <dl className="facts">
            <dt>Weg geweest</dt><dd>{duration(awayMs)}</dd>
            <dt>Productie</dt><dd>{fmt(sps(view), 1)} /s</dd>
            <dt>Terwijl je weg bent</dt><dd>{rate}%</dd>
          </dl>
          <hr />
          <div className="bon__total"><span>TOTAAL</span><b>+{fmt(earned, 0, true)}</b></div>
          {rank && <p className="bon__note">Je staat nu <b>#{rank}</b> op de ranglijst.</p>}
          <p className="bon__small">Telt tot {cap} uur weg.{view.allTime >= DETOX_AT && cap < 24 ? ' Met magen van een dieet kun je meer laten meetellen.' : ''}</p>
        </div>
        <svg width="276" height="10" viewBox="0 0 276 10" preserveAspectRatio="none" aria-hidden>
          <path d={`M0 0h276v2${Array.from({ length: 23 }, () => 'l-6 8-6-8').join('')}L0 2z`} fill="#FCFCFA" />
        </svg>
      </div>
      <div className="bon__actions">
        <button ref={ok} className="btn btn--yellow" onClick={onClose}>Smakelijk!</button>
        <button className="link" onClick={() => { onClose(); onRanglijst(); }}>Bekijk de ranglijst</button>
      </div>
    </div>
  );
}
