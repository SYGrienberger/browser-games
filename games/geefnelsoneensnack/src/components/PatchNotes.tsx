import { NOTES } from '../data/notes';
import { Modal } from './Modal';

/** What's new after version `since` (0: everything): shown once after an update, and from Meer. */
export function PatchNotes({ since, onClose }: { since: number; onClose: () => void }) {
  const shown = NOTES.filter((n) => n.v > since);
  return (
    <Modal title="Nieuw in de snackbar" onClose={onClose}>
      <div className="notes scroll">
        {shown.map((n) => (
          <section key={n.v} aria-label={n.date}>
            <small>{n.date}</small>
            {n.title && <h3 className="notes__title">{n.title}</h3>}
            {n.intro && <p>{n.intro}</p>}
            <ul>{n.items.map(([title, line]) => <li key={title}><b>{title}</b> {line}</li>)}</ul>
          </section>
        ))}
      </div>
      <button className="btn btn--yellow" data-autofocus onClick={onClose}>Lekker, verder voeren</button>
    </Modal>
  );
}
