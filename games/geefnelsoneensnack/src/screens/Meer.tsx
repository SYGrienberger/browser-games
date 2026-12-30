import { useState } from 'react';
import { AVATARS, DETOX_AT, GELOOF_MAX, TOCHT, detoxGain, geloofAt, missieDone, missieKlaar, rate, reincGain, souvenirs, type Save } from '../../shared/index.ts';
import { compact, fmt } from '../format';
import { Icon } from '../ui/Icon';
import { Front, Switch } from '../ui/parts';

const COLOR_NAMES: Record<string, string> = { rood: 'Rood', blauw: 'Blauw', groen: 'Groen', paars: 'Paars', roze: 'Roze', petrol: 'Petrol', oranje: 'Oranje', bruin: 'Bruin' };

interface Props {
  view: Save;
  profile: { name: string; av: string; setName: (n: string) => void; setAv: (a: string) => void };
  code: string | null;
  offline: boolean;
  settings: { sound: boolean; voice: boolean; buzz: boolean; set: (k: 'sound' | 'voice' | 'buzz', on: boolean) => void };
  onImport: (code: string) => Promise<boolean>;
  onProductie: () => void;
  onNotes: () => void;
  onUitleg: () => void;
  onDetox?: () => void;     // desktop only: on a phone Detox and the Tempel have their own tab
  onTempel?: () => void;
  onRanglijst?: () => void; // phone only: on desktop Ranglijst and Oorkondes sit in the top menu
  onOorkondes?: () => void;
  onSnackvontuur: () => void;
}

/** Snackvontuur, Ranglijst, Oorkondes, Productie and Uitleg (on desktop Detox and the Tempel), your name and color, the export code, sound settings. */
export function Meer({ view, profile, code, offline, settings, onImport, onDetox, onProductie, onNotes, onUitleg, onTempel, onRanglijst, onOorkondes, onSnackvontuur }: Props) {
  const [entering, setEntering] = useState(false);
  const [draft, setDraft] = useState('');
  const [msg, setMsg] = useState('');
  const gain = detoxGain(view), levens = reincGain(view), vol = view.reincs > 0 && geloofAt(view) >= GELOOF_MAX, klaar = TOCHT.filter((m) => missieKlaar(view, m)).length, open = TOCHT.filter((m) => !m.klus && view.missies[m.id] && !missieDone(view, m)).length;
  const load = async () => {
    setMsg('Even kijken...');
    setMsg(await onImport(draft) ? 'Gelukt! Je speelt nu verder met dat spel.' : 'Die code kennen we niet.');
  };
  return (
    <div className="screen">
      <Front title="MEER" />
      <div className="screen__body screen__body--narrow tiles">
        {onRanglijst && (
          <button className="dark-card" onClick={onRanglijst}>
            <span className="token"><Icon name="nav_ranglijst" size={22} stroke={2.2} /></span>
            <span className="grow"><b>Ranglijst</b><small>Dit seizoen, de Hall of Fame en waar jij staat</small></span>
            <span className="tick"><Icon name="next" size={20} stroke={2.2} /></span>
          </button>
        )}

        {onDetox && <button className="dark-card" onClick={onDetox}>
          <span className="token">{gain > 0 ? `+${compact(gain)}` : compact(view.stomachs)}</span>
          <span className="grow">
            <b>{levens > 0 ? 'Dieet en reïncarnatie' : gain > 0 ? 'Nelson op dieet sturen' : 'Dieet en magen'}</b>
            <small>{levens > 0 ? `Nelson kan reïncarneren: +${levens} ${levens === 1 ? 'leven' : 'levens'}` : gain > 0 ? `Er ${gain === 1 ? 'ligt 1 extra maag' : `liggen ${fmt(gain)} extra magen`} voor je klaar` : view.allTime < DETOX_AT ? `Kan vanaf ${fmt(DETOX_AT)} snacks ooit` : 'Geef je magen uit aan voordelen'}</small>
          </span>
          <span className="tick"><Icon name="next" size={20} stroke={2.2} /></span>
        </button>}

        <button className="dark-card" onClick={onSnackvontuur}>
          <span className="token">{klaar ? <Icon name="check" size={22} stroke={2.4} /> : <Icon name="kaart" size={22} stroke={2.2} />}</span>
          <span className="grow">
            <b>Snackvontuur</b>
            <small>{klaar ? `${klaar} ${klaar === 1 ? 'missie' : 'missies'} gehaald: haal je beloning op` : open ? `${open} ${open === 1 ? 'missie' : 'missies'} open · ${souvenirs(view)} souvenirs` : 'Alles gehaald! De klussen kun je blijven doen'}</small>
          </span>
          <span className="tick"><Icon name="next" size={20} stroke={2.2} /></span>
        </button>

        {onTempel && <button className="dark-card" onClick={onTempel}>
          <span className="token"><Icon name="tempel" size={22} stroke={2.2} /></span>
          <span className="grow"><b>Frituurtempel</b><small>{vol ? 'Je geloof is vol: tijd voor een zegening' : view.reincs > 0 ? 'Zegeningen, Heilig vet, relikwieën en snackgoden' : 'Snackgoden, en na je eerste reïncarnatie veel meer'}</small></span>
          <span className="tick"><Icon name="next" size={20} stroke={2.2} /></span>
        </button>}

        {onOorkondes && (
          <button className="dark-card" onClick={onOorkondes}>
            <span className="token num">{view.ach.length}</span>
            <span className="grow"><b>Oorkondes</b><small>Je oorkondes en records</small></span>
            <span className="tick"><Icon name="next" size={20} stroke={2.2} /></span>
          </button>
        )}

        <button className="dark-card" onClick={onProductie}>
          <span className="token"><Icon name="chart" size={22} stroke={2.2} /></span>
          <span className="grow"><b>Je productie</b><small>{fmt(rate(view), 1)} per seconde: zo is het opgebouwd</small></span>
          <span className="tick"><Icon name="next" size={20} stroke={2.2} /></span>
        </button>

        <button className="dark-card" onClick={onUitleg}>
          <span className="token"><Icon name="boek" size={22} stroke={2.2} /></span>
          <span className="grow"><b>Uitleg</b><small>Hoe alles werkt, met de echte getallen</small></span>
          <span className="tick"><Icon name="next" size={20} stroke={2.2} /></span>
        </button>
        <button className="link link--start" onClick={onNotes}>Wat is er nieuw?</button>

        <section className="card" aria-labelledby="m-jij">
          <h2 id="m-jij">Jij op de ranglijst</h2>
          <label className="label" htmlFor="m-naam">Naam</label>
          <input id="m-naam" className="field" value={profile.name} maxLength={16} placeholder="Je naam" onChange={(e) => profile.setName(e.target.value)} />
          {profile.name.trim().toLowerCase() === 'nelson' && <p role="status">Er is maar één Nelson. Of ben jij het echt? Dan: smakelijk.</p>}
          <div role="radiogroup" aria-label="Kleur van je letter" className="chips">
            {AVATARS.map((c) => (
              <button key={c} role="radio" aria-checked={profile.av === c} aria-label={COLOR_NAMES[c]} className="swatch" style={{ background: `var(--av-${c})` }} onClick={() => profile.setAv(c)}>
                {(profile.name.trim()[0] ?? '?').toUpperCase()}
              </button>
            ))}
          </div>
        </section>

        <section className="card" aria-labelledby="m-code">
          <h2 id="m-code">Exportcode</h2>
          <p>Zet je spel over naar een andere telefoon of computer. Deel hem met niemand: wie de code heeft, speelt als jou.</p>
          {code ? (
            <div className="chips">
              <span className="code">{code}</span>
              <button className="small-btn" onClick={() => navigator.clipboard?.writeText(code).then(() => setMsg('Code gekopieerd.'))}>Kopiëren</button>
            </div>
          ) : <p>Je krijgt een code zodra je spel online staat.</p>}
          {entering ? (
            <form className="chips" onSubmit={(e) => { e.preventDefault(); void load(); }}>
              <label className="sr-only" htmlFor="m-import">Code van je andere apparaat</label>
              <input id="m-import" className="field grow" value={draft} placeholder="Plak hier je code" onChange={(e) => setDraft(e.target.value)} />
              <button className="small-btn" disabled={!draft.trim()}>Inladen</button>
              <p>Het spel op dit apparaat wordt dan vervangen.</p>
            </form>
          ) : <button className="link link--start" onClick={() => setEntering(true)}>Code van een ander apparaat invoeren</button>}
          {msg && <p role="status">{msg}</p>}
        </section>

        <section className="card card--list" aria-label="Geluid">
          <Switch label="Geluid" on={settings.sound} onChange={(on) => settings.set('sound', on)} />
          <Switch label="Stemmetjes van Nelson" on={settings.voice} onChange={(on) => settings.set('voice', on)} />
          <Switch label="Trillen bij elke tik" on={settings.buzz} onChange={(on) => settings.set('buzz', on)} />
        </section>

        {offline && (
          <div className="notice" role="status">
            <Icon name="warn" size={20} stroke={2} />
            <span>Ranglijst bijwerken lukt even niet. Je spel staat veilig op dit apparaat; we proberen het vanzelf opnieuw.</span>
          </div>
        )}
      </div>
    </div>
  );
}
