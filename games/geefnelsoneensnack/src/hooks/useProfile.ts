import { AVATARS } from '../../shared/index.ts';
import { usePersisted } from './usePersisted';

const pick = <T,>(a: readonly T[]) => a[Math.floor(Math.random() * a.length)];

/** Who you are on the leaderboard, remembered between visits. */
export function useProfile() {
  const [name, setName] = usePersisted('nelson:nick', ''); // '' = not asked yet; new key so the old random names get asked too
  const [stored, setAv] = usePersisted('nelson:av', pick(AVATARS));
  const av = AVATARS.includes(stored) ? stored : AVATARS[0]; // older saves hold an emoji
  return { name, av, setName, setAv };
}
