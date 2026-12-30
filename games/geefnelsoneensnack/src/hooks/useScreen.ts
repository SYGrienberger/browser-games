import { useEffect, useState } from 'react';

export const SCREENS = ['snackbar', 'winkel', 'ranglijst', 'oorkondes', 'meer', 'detox', 'productie', 'keuken', 'uitleg', 'tempel', 'snackvontuur'] as const;
export type Screen = (typeof SCREENS)[number];
const read = (): Screen => (SCREENS as readonly string[]).includes(location.hash.slice(1)) ? location.hash.slice(1) as Screen : 'snackbar';

/** The open screen lives in the URL hash, so the phone's back button goes back a screen. */
export function useScreen() {
  const [screen, set] = useState(read);
  useEffect(() => {
    const on = () => set(read());
    addEventListener('hashchange', on);
    return () => removeEventListener('hashchange', on);
  }, []);
  const go = (s: Screen) => { if (s !== screen) location.hash = s === 'snackbar' ? '' : s; };
  return [screen, go] as const;
}
