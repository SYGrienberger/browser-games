import { useEffect, useState } from 'react';

const QUERY = '(min-width: 1024px)'; // keep in sync with the desktop @media block in index.css

/** True on desktop widths: the three-column snackbar with the nav in the front. */
export function useWide() {
  const [wide, setWide] = useState(() => matchMedia(QUERY).matches);
  useEffect(() => {
    const m = matchMedia(QUERY), on = () => setWide(m.matches);
    m.addEventListener('change', on);
    return () => m.removeEventListener('change', on);
  }, []);
  return wide;
}
