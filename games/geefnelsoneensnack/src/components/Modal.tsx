import { useEffect, useId, useRef, type ReactNode } from 'react';
import { Icon } from '../ui/Icon';

/** Native <dialog>: focus trap, Escape and the top layer come for free. Render it only while open. */
export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  // showModal focuses the first button (✕), so move focus to a field that asks for it
  useEffect(() => { ref.current?.showModal(); ref.current?.querySelector<HTMLElement>('[data-autofocus]')?.focus(); }, []);
  return (
    <dialog ref={ref} className="modal" aria-labelledby={titleId} onClose={onClose} onClick={(e) => e.target === ref.current && onClose()}>
      <div className="modal__body">
        <div className="modal__head">
          <h2 id={titleId}>{title}</h2>
          <button className="icon-btn" aria-label="Sluiten" onClick={onClose}><Icon name="close" size={20} stroke={2.2} /></button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
