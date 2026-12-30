import { HONGER_X, GANG_LEN, WAKKER_MS, WAKKER_X, verveelt, GROEN_MS, GROEN_NEED, KLIK_MS, KOORTS_MS, LUCK_MS, MAAGPIJN_MS, REGEN_MS, SPITS_MS, STORM_MAX, STORM_MS, TREK_MS, UFO_HITS, UFO_MS, VREET_MS, WAS_HITS, WAS_MS, inGroen, klikX, ufoHere, wasHere, type Save } from '../../shared/index.ts';
import { FORTUNES, newsItem } from '../data/news';
import { useRef, useState } from 'react';
import { sounds } from '../audio/SoundEngine';
import { BUFF_TEXT, RIVALS } from '../data/names';
import { Ticker } from './Ticker';

const NIEUWS_GAP_MS = 60_000; // De Nieuwslezer reads at most one headline a minute: more is chatter

const LENGTH: Record<string, number> = { wakker: WAKKER_MS, gang: GANG_LEN, vreet: VREET_MS, klik: KLIK_MS, spits: SPITS_MS, regen: REGEN_MS, koorts: KOORTS_MS, maagpijn: MAAGPIJN_MS, trek: TREK_MS, storm: STORM_MS };

const clock = (ms: number) => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };

/** Under the front: a running Eetwedstrijd or golden effects (more at once: a combo) with a timer, a gelukskoekje, otherwise Snacknieuws. */
export function Strip({ view, onLuck }: { view: Save; onLuck: () => void }) {
  const [n, setN] = useState(() => Math.floor(Date.now() / 8000)); // which headline; the ticker moves it on
  const read = useRef(0); // when De Nieuwslezer last read one out: at most one every NIEUWS_GAP_MS
  /** The next headline: De Nieuwslezer reads it if it's one of his and it's been a while (chatter: anyone talking goes first). */
  const next = () => {
    const [text, voice] = newsItem(view, n + 1);
    if (voice && view.taps >= 50 && Date.now() - read.current >= NIEUWS_GAP_MS) { sounds.line(`nieuws:${voice}`, text, false, 'nieuws'); read.current = Date.now(); }
    setN(n + 1);
  };
  const d = view.duel;
  if (d) {
    const left = d.until - view.t, rival = RIVALS[view.duelWins % RIVALS.length];
    return (
      <div className="strip strip--timer" role="timer" aria-label={`Eetwedstrijd tegen ${rival}: ${d.got} van ${d.need} tikken, nog ${Math.ceil(left / 1000)} seconden`}>
        <span className="strip__bar" style={{ width: `${(d.got / d.need) * 100}%` }} />
        <span>EETWEDSTRIJD · {d.got} / {d.need}</span>
        <span className="num">nog {clock(left)}</span>
      </div>
    );
  }
  if (inGroen(view)) {
    const left = view.groenAt + GROEN_MS - view.t;
    return (
      <div className="strip strip--timer strip--groen" role="timer" aria-label={`Groenteverse: tik Nelson terug, ${view.groenGot} van ${GROEN_NEED}, nog ${Math.ceil(left / 1000)} seconden`}>
        <span className="strip__bar" style={{ width: `${(view.groenGot / GROEN_NEED) * 100}%` }} />
        <span>GROENTEVERSE · tik Nelson terug {view.groenGot}/{GROEN_NEED}</span>
        <span className="num">nog {clock(left)}</span>
      </div>
    );
  }
  // A visitor you have to tap: the ufo first (it takes buildings), then the wasbeer.
  const visit = ufoHere(view) ? { label: `UFO · schiet hem neer ${view.ufoHits}/${UFO_HITS}`, left: view.ufoAt + UFO_MS - view.t, total: UFO_MS }
    : wasHere(view) ? { label: `WASBEER · tik hem weg ${view.wasHits}/${WAS_HITS}`, left: view.wasAt + WAS_MS - view.t, total: WAS_MS } : null;
  if (visit) {
    return (
      <div className="strip strip--timer strip--bad" role="timer" aria-label={`${visit.label}, nog ${Math.ceil(visit.left / 1000)} seconden`}>
        <span className="strip__bar" style={{ width: `${(visit.left / visit.total) * 100}%` }} />
        <span>{visit.label}</span>
        <span className="num">nog {clock(visit.left)}</span>
      </div>
    );
  }
  const bs = view.buffs.filter((b) => b.until > view.t && !b.k.startsWith('k_')); // dishes have their own row (Gerechten)
  if (bs.length) {
    const b = bs.reduce((x, y) => (y.until < x.until ? y : x)), left = b.until - view.t, total = Math.max(left, LENGTH[b.k]);
    const label = bs.length > 1 ? `COMBO · ${bs.map((x) => BUFF_TEXT[x.k]).join(' + ')}`
      : b.k === 'vreet' ? 'VREETBUI · alles ×7' : b.k === 'klik' ? `KLIKGEKTE · tikken ×${Math.round(klikX(view))}` : b.k === 'spits' ? `SPITS · alles ×${(b.x ?? 1).toLocaleString('nl-NL', { maximumFractionDigits: 1 })}` : b.k === 'storm' ? `KROKETSTORM · ${view.stormGot}/${STORM_MAX} gepakt` : b.k === 'gang' ? `GANGENMENU · alles ×${(b.x ?? 1).toLocaleString('nl-NL')}` : BUFF_TEXT[b.k];
    return (
      <div className={`strip strip--timer${b.k === 'maagpijn' ? ' strip--bad' : ''}`} role="timer" aria-label={`${label}, nog ${Math.ceil(left / 1000)} seconden`}>
        <span className="strip__bar" style={{ width: `${(left / total) * 100}%` }} />
        <span>{label}</span>
        <span className="num">nog {clock(left)}</span>
      </div>
    );
  }
  if (view.honger > 0) { // back from a while away: chagrijnig until fed
    return (
      <div className="strip strip--timer strip--bad" role="status">
        <span>NELSON IS CHAGRIJNIG · productie ×{HONGER_X.toLocaleString('nl-NL')} tot je hem nog {view.honger}× tikt of een gerecht geeft</span>
      </div>
    );
  }
  if (verveelt(view)) { // Nelson is bored: a tap wakes him (and pays double for a while)
    return (
      <div className="strip strip--timer strip--bad" role="status">
        <span>NELSON VERVEELT ZICH · tik hem wakker: {WAKKER_MS / 1000} sec tikken ×{WAKKER_X}</span>
      </div>
    );
  }
  if (view.luckAt && view.luckAt <= view.t && view.t < view.luckAt + LUCK_MS) {
    return <button className="strip strip--luck" onClick={onLuck}><b>SNACKNIEUWS</b><Ticker text={FORTUNES[view.luckN % FORTUNES.length]} /></button>;
  }
  return (
    <div className="strip">
      <b>SNACKNIEUWS</b>
      <Ticker text={view.taps < 50 ? 'Tik op Nelson om hem een snack te geven.' : newsItem(view, n)[0]} onDone={next} />
    </div>
  );
}
