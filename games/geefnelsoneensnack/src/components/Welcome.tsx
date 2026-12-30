import { useState } from 'react';
import { Avatar } from '../ui/parts';
import { Modal } from './Modal';

interface Props {
  profile: { av: string; setName: (n: string) => void };
  onDone: () => void;
}

/** First visit: ask for a name for the leaderboard. Dismissing it plays as "Anoniem" and asks again next visit. */
export function Welcome({ profile, onDone }: Props) {
  const [draft, setDraft] = useState('');
  const name = draft.trim();
  return (
    <Modal title="Welkom bij Nelson!" onClose={onDone}>
      <form className="welcome" onSubmit={(e) => { e.preventDefault(); if (!name) return; profile.setName(name); onDone(); }}>
        <p>Hoe heet je? Zo zie je jezelf terug op de ranglijst.</p>
        <div className="chips">
          <Avatar name={name || '?'} av={profile.av} size={46} />
          <label className="grow">
            <span className="sr-only">Je naam</span>
            <input className="field" value={draft} maxLength={16} data-autofocus placeholder="Je naam" onChange={(e) => setDraft(e.target.value)} />
          </label>
        </div>
        <button className="btn btn--yellow" disabled={!name}>Ga voeren</button>
      </form>
    </Modal>
  );
}
