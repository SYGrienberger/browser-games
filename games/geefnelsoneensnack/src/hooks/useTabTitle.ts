import { useEffect, useRef } from 'react';

const BASE = 'Geef Nelson een snack';

/**
 * While the tab is in the background its title blinks with what's going on (a golden kroket, the Groenteverse, ...),
 * so you can tab back in time; with nothing going on it just says Nelson is hungry.
 */
export function useTabTitle(alert: string | null) {
  const latest = useRef(alert);
  latest.current = alert;
  useEffect(() => {
    let on = false;
    const tick = () => {
      on = !on;
      const a = latest.current;
      document.title = document.visibilityState === 'visible' ? BASE : a ? (on ? a : BASE) : 'Nelson heeft honger…';
    };
    tick();
    const id = setInterval(tick, 1000);
    document.addEventListener('visibilitychange', tick);
    return () => { clearInterval(id); document.removeEventListener('visibilitychange', tick); document.title = BASE; };
  }, []);
}
