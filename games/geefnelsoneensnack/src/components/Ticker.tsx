import { useEffect, useLayoutEffect, useRef, useState } from 'react';

const SPEED = 45, GAP = 48, STILL_MS = 8000; // px a second; px between the end of the text and its copy (.ticker__text padding)

/**
 * A line of text that scrolls past like a marquee when it doesn't fit (Snacknieuws on a phone), and sits still when it
 * does. The text is there twice so the loop is seamless; the copy is hidden from screen readers. `onDone` fires after
 * a full pass (or STILL_MS for text that fits), so the next headline never cuts one off halfway.
 */
export function Ticker({ text, onDone }: { text: string; onDone?: () => void }) {
  const box = useRef<HTMLSpanElement>(null), line = useRef<HTMLSpanElement>(null);
  const [run, setRun] = useState(0); // px to scroll per loop (0: it fits)
  useLayoutEffect(() => {
    const measure = () => {
      const b = box.current, l = line.current;
      if (b && l) setRun(l.scrollWidth - GAP > b.clientWidth + 1 ? l.scrollWidth : 0); // the text's own width, without the gap after it
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (box.current) ro.observe(box.current);
    return () => ro.disconnect();
  }, [text]);
  const done = useRef(onDone);
  done.current = onDone;
  useEffect(() => {
    if (run && !matchMedia('(prefers-reduced-motion: reduce)').matches) return; // it moves: onAnimationIteration moves on
    const id = setTimeout(() => done.current?.(), STILL_MS);
    return () => clearTimeout(id);
  }, [text, run]);
  return (
    <span ref={box} className={`ticker${run ? ' is-moving' : ''}`}>
      <span key={text} className="ticker__track" onAnimationIteration={() => done.current?.()} style={run ? { animationDuration: `${(run / SPEED).toFixed(1)}s`, ['--run' as string]: `-${run}px` } : undefined}>
        <span ref={line} className="ticker__text">{text}</span>
        {run > 0 && <span className="ticker__text" aria-hidden>{text}</span>}
      </span>
    </span>
  );
}
