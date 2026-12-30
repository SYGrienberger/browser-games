import { useCallback, useEffect, useRef, useState } from 'react';

/** Two transient messages: Nelson's speech bubble and a toast card (title + line). Timers are cleared on unmount. */
export function useAnnouncer() {
  const [speech, setSpeech] = useState({ text: '', show: false });
  const [toast, setToast] = useState<{ title: string; body: string } | null>(null);
  const speechTimer = useRef<number>(undefined);
  const toastTimer = useRef<number>(undefined);

  const say = useCallback((text: string) => {
    setSpeech({ text, show: true });
    clearTimeout(speechTimer.current);
    speechTimer.current = window.setTimeout(() => setSpeech((s) => ({ ...s, show: false })), 1300);
  }, []);
  const flash = useCallback((title: string, body = '', ms = 5000) => {
    setToast({ title, body });
    clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), ms);
  }, []);
  useEffect(() => () => { clearTimeout(speechTimer.current); clearTimeout(toastTimer.current); }, []);

  return { speech, toast, say, flash };
}
