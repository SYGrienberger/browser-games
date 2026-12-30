import { useEffect, useRef } from 'react';
import { fmt } from '../format';
import { funeral } from '../data/leven';

export interface Death { age: number; kg: number; weighs: string | null; gain: number; n: number }

/** The reïncarnatie: Nelson's gravestone, a few lines from the funeral, and the Levens he comes back with. */
export function Begrafenis({ death, onClose }: { death: Death; onClose: () => void }) {
  const ok = useRef<HTMLButtonElement>(null);
  useEffect(() => { ok.current?.focus(); }, []);
  return (
    <div className="graf-wrap" role="dialog" aria-modal="true" aria-labelledby="graf-title" onKeyDown={(e) => e.key === 'Escape' && onClose()}>
      <div className="graf">
        <small>HIER RUST</small>
        <h1 id="graf-title">NELSON</h1>
        <p className="graf__dates">{death.age} jaar · {fmt(death.kg)} kilo</p>
        {death.weighs && <p className="graf__weighs">{death.weighs[0].toUpperCase() + death.weighs.slice(1)}</p>}
        <p className="graf__rip">Hij had nog trek.</p>
      </div>
      <div className="graf__ground" aria-hidden />
      <ul className="graf__story">{funeral(death.n).map((line) => <li key={line}>{line}</li>)}</ul>
      <div className="graf__gain"><span>Nelson wordt herboren met</span><b>+{death.gain} {death.gain === 1 ? 'leven' : 'levens'}</b></div>
      <div className="bon__actions">
        <button ref={ok} className="btn btn--yellow" onClick={onClose}>Opnieuw beginnen</button>
      </div>
    </div>
  );
}
