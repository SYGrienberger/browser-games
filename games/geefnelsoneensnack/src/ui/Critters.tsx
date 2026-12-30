// The visitors on the stage and in the moestuin, flat on a 40x40 grid with ink outlines like the building sprites.
const INK = '#141617';
const o = { stroke: INK, strokeWidth: 1.8, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };

/** The wasbeer, sneaking along with a stolen frietje. */
export function Wasbeer({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden>
      <path d="M30 26c4-1 7 1 8 4-3 1-6 0-8-2" fill="#8A9094" {...o} />
      <path d="M33.5 27.5l1 2.5M36 28.5l.5 2" stroke={INK} strokeWidth={1.4} />
      <ellipse cx="22" cy="27" rx="10" ry="7" fill="#8A9094" {...o} />
      <path d="M14 33v4M19 34v3M26 34v3M30 32v4" {...o} />
      <path d="M6 18l2-6 4 4M18 18l-2-6-4 4" fill="#8A9094" {...o} />
      <circle cx="12" cy="20" r="7.5" fill="#B9C0C4" {...o} />
      <path d="M5.5 19c2-2 4.5-2.5 6.5-1 2-1.5 4.5-1 6.5 1-1 2.5-4 3.5-6.5 2-2.5 1.5-5.5.5-6.5-2z" fill={INK} />
      <circle cx="9.5" cy="19.5" r="1.2" fill="#fff" /><circle cx="14.5" cy="19.5" r="1.2" fill="#fff" />
      <circle cx="12" cy="24" r="1.3" fill={INK} />
      <path d="M8 25l-6 6 2 1" fill="none" {...o} />
      <path d="M1 29l3-5 2 1.5-3 5z" fill="#FFD21F" {...o} strokeWidth={1.2} />
    </svg>
  );
}

/** The kat van de buren, curled up and purring. */
export function Kat({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden>
      <path d="M4 33c0-8 7-13 16-13s16 5 16 13z" fill="#F2A516" {...o} />
      <path d="M10 26c3 1 5 1 7 0M23 24c3 1 5 1 7 0M14 30c3 1 5 1 7 0" stroke="#C9781A" strokeWidth={1.6} strokeLinecap="round" fill="none" />
      <path d="M30 33c4 0 6-3 4-6" fill="none" {...o} strokeWidth={2.4} />
      <path d="M5 22l1-8 5 5M17 22l-1-8-5 5" fill="#F2A516" {...o} />
      <circle cx="11" cy="23" r="7" fill="#F2A516" {...o} />
      <path d="M7.5 22.5q1.2 1 2.4 0M12.5 22.5q1.2 1 2.4 0" fill="none" stroke={INK} strokeWidth={1.4} strokeLinecap="round" />
      <path d="M10.5 25.5h1.2l-.6.8z" fill="#E8708A" stroke={INK} strokeWidth={0.8} />
      <path d="M3 24.5h4M3.5 27l3.5-1M19 24.5h-4M18.5 27l-3.5-1" stroke={INK} strokeWidth={0.9} />
    </svg>
  );
}

/** A mol popping out of a hole. */
export function Mol({ size = 44 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden>
      <ellipse cx="20" cy="35" rx="16" ry="4" fill="#5C3A1E" {...o} />
      <path d="M8 35c0-14 5-22 12-22s12 8 12 22z" fill="#4A4F55" {...o} />
      <ellipse cx="20" cy="25" rx="4" ry="3" fill="#E8A0A8" {...o} strokeWidth={1.4} />
      <circle cx="20" cy="23.6" r="1.3" fill={INK} />
      <path d="M15 19.5l2 1M25 19.5l-2 1" stroke={INK} strokeWidth={1.8} strokeLinecap="round" />
      <path d="M9 30c-3 0-5 2-5 4M31 30c3 0 5 2 5 4" fill="none" {...o} />
      <path d="M12 28l-2 1M28 28l2 1" stroke="#E8A0A8" strokeWidth={2} strokeLinecap="round" />
    </svg>
  );
}

/** The ufo from the Groenteverse, beam on. */
export function Ufo({ size = 96 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden>
      <path d="M13 20L6 40h28l-7-20z" fill="#9AE6B4" opacity={0.45} />
      <ellipse cx="20" cy="13" rx="7" ry="6" fill="#9AD0F5" {...o} />
      <path d="M17 10c1-1.5 3-2 4.5-1" stroke="#fff" strokeWidth={1.4} strokeLinecap="round" fill="none" />
      <ellipse cx="20" cy="18" rx="17" ry="5" fill="#B9C0C4" {...o} />
      <ellipse cx="20" cy="17" rx="10" ry="2.2" fill="#E3E7E6" stroke="none" />
      <circle cx="9" cy="19" r="1.4" fill="#FFD21F" /><circle cx="15" cy="20.6" r="1.4" fill="#3E8E3A" />
      <circle cx="21" cy="21" r="1.4" fill="#FFD21F" /><circle cx="27" cy="20.5" r="1.4" fill="#3E8E3A" /><circle cx="32" cy="19" r="1.4" fill="#FFD21F" />
    </svg>
  );
}
