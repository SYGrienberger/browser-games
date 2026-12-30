import { memo, useRef, type CSSProperties, type ReactNode, type RefObject } from 'react';
import { Sprite } from '../ui/Sprites';
import { Decor } from '../ui/Decor';

interface Props {
  canvasRef: RefObject<HTMLCanvasElement | null>;
  vreet: boolean;
  groen: boolean;              // Groenteverse: Nelson goes green
  speech: { text: string; show: boolean };
  toast: { title: string; body: string } | null;
  snackName: string;           // what a tap on Nelson feeds him
  onTap: (x: number, y: number) => void;
  onHold?: () => void;         // easter egg: holding Nelson down
  golden?: ReactNode;          // the golden kroket and meeuwen, over the wall
  hands: number;               // helpende handen owned: cursors around Nelson
  plek: string;                // where Nelson is (PLEKKEN): its colors and decor around the photo
  children: ReactNode;         // the bakje along the bottom
}

/** The tiled wall with Nelson's framed photo (the tap target), the golden kroket and toasts over it, the bakje below. */
const RING = 30, HANDS_MAX = 2 * RING; // cursors per ring, rings: like Cookie Clicker's cursors around the cookie

/** Helpende handen circling Nelson, each poking him in turn. */
const Cursors = memo(function Cursors({ n }: { n: number }) {
  const shown = Math.min(n, HANDS_MAX);
  return (
    <span className="cursors" aria-hidden>
      {Array.from({ length: shown }, (_, i) => {
        const outer = i < RING, k = outer ? i : i - RING, count = outer ? Math.min(shown, RING) : shown - RING;
        const style = { '--a': `${(360 * k) / count + (outer ? 0 : 6)}deg`, '--d': `${(-2 * k) / count}s`, '--r': outer ? 'var(--ring1)' : 'var(--ring2)' } as CSSProperties;
        return <span key={i} className="cursor" style={style}><Sprite id="hand" size={22} /></span>;
      })}
    </span>
  );
});

export function Stage({ canvasRef, vreet, groen, speech, toast, snackName, onTap, onHold, golden, hands, plek, children }: Props) {
  const hold = useRef<number>(undefined);
  const release = () => clearTimeout(hold.current);
  return (
    <main className={`stage tiles${vreet ? ' is-vreet' : ''}${groen ? ' is-groen' : ''}${plek ? ` stage--${plek}` : ''}`}>
      <div className="stage__wall">
        {toast && <div className="toast" role="status"><span><b>{toast.title}</b>{toast.body && <span>{toast.body}</span>}</span></div>}
        <button className="nelson" aria-label={`Geef Nelson een ${snackName}`} onClick={(e) => onTap(e.clientX, e.clientY)}
          onPointerDown={() => { release(); if (onHold) hold.current = window.setTimeout(onHold, 1500); }} onPointerUp={release} onPointerLeave={release} onPointerCancel={release}
          onContextMenu={(e) => e.preventDefault()}>
          <span className="nelson__face"><canvas ref={canvasRef} role="img" aria-label="Nelson" /></span>
          {hands > 0 && <Cursors n={hands} />}
          <span className={`bubble${speech.show ? ' show' : ''}`} aria-live="polite">{speech.text}</span>
        </button>
        <Decor plek={plek} />
        {golden}
      </div>
      <div className="bakje steel">{children}</div>
    </main>
  );
}
