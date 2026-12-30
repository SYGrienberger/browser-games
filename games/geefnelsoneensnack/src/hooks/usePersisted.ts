import { useState } from 'react';

/** useState backed by localStorage; falls back to plain state when storage is blocked. */
export function usePersisted<T>(key: string, init: T) {
  const [v, set] = useState<T>(() => {
    try {
      const s = localStorage.getItem(key);
      if (s !== null) return JSON.parse(s) as T;
      localStorage.setItem(key, JSON.stringify(init)); // a random default (the avatar) stays the same next visit
    } catch { /* storage blocked */ }
    return init;
  });
  return [v, (n: T) => { set(n); try { localStorage.setItem(key, JSON.stringify(n)); } catch { /* storage blocked */ } }] as const;
}
