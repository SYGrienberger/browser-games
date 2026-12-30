import type { ReactNode } from 'react';

// The plek Nelson is at, drawn around his photo: one piece in each bottom corner of the stage, in the ingredients' style
// (flat colors, an ink outline). Decorative only: the plek's name is in the Keuken.
const INK = '#141617';
const o = { stroke: INK, strokeWidth: 2, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };

const PIECES: Record<string, [left: ReactNode, right: ReactNode]> = {
  vijver: [
    <>
      {[14, 26, 38, 50].map((x, i) => <path key={x} d={`M${x} 80c-2-18-1-34 ${i % 2 ? 4 : -3}-50`} fill="none" stroke="#3E8E3A" strokeWidth={4} strokeLinecap="round" />)}
      {[[12, 36], [41, 30]].map(([x, y]) => <rect key={x} x={x} y={y} width="7" height="16" rx="3.5" fill="#7A4A2A" {...o} />)}
    </>,
    <>
      <ellipse cx="44" cy="72" rx="36" ry="8" fill="#7FB3D5" {...o} />
      <path d="M26 62c0-10 10-14 20-12l6-8c6-2 10 2 9 7l-5 3c3 2 4 6 2 10z" fill="#FCFCFA" {...o} />
      <path d="M61 47l8 1-6 4" fill="#F2A516" {...o} />
      <circle cx="55" cy="45" r="1.6" fill={INK} />
    </>,
  ],
  stal: [
    <>
      <rect x="6" y="46" width="54" height="32" rx="6" fill="#E8C060" {...o} />
      <path d="M12 54h42M12 62h42M12 70h42" stroke="#B88A20" strokeWidth={2} />
      <path d="M22 46v32M44 46v32" stroke="#8B4A2B" strokeWidth={3} />
    </>,
    <>
      {[12, 34, 56].map((x) => <rect key={x} x={x} y="36" width="7" height="44" fill="#A0642C" {...o} />)}
      <path d="M6 48h66M6 62h66" stroke="#8B4A2B" strokeWidth={6} strokeLinecap="round" />
      <path d="M6 48h66M6 62h66" fill="none" stroke={INK} strokeWidth={1} opacity={0.5} />
    </>,
  ],
  polder: [
    <>
      <path d="M26 80l6-44h14l6 44z" fill="#C8201A" {...o} />
      <path d="M32 36l7-8 7 8z" fill="#5A3A2A" {...o} />
      <rect x="35" y="62" width="8" height="18" rx="4" fill="#5A3A2A" {...o} />
      <g transform="rotate(20 39 30)">{[0, 90, 180, 270].map((r) => <rect key={r} x="36" y="2" width="6" height="28" fill="#F4EBD9" {...o} transform={`rotate(${r} 39 30)`} />)}</g>
      <circle cx="39" cy="30" r="3" fill={INK} />
    </>,
    <>
      {[10, 24, 38, 52, 66].map((x, i) => (
        <g key={x}>
          <path d={`M${x} 80V56`} stroke="#3E8E3A" strokeWidth={3} />
          <path d={`M${x - 6} 52c0-8 3-10 6-6 3-4 6-2 6 6 0 4-3 6-6 6s-6-2-6-6z`} fill={['#C8201A', '#FFD21F', '#E07AB0'][i % 3]} {...o} />
        </g>
      ))}
    </>,
  ],
  kermis: [
    <>
      <circle cx="40" cy="38" r="30" fill="none" {...o} stroke="#FCFCFA" strokeWidth={3} />
      {[0, 45, 90, 135].map((r) => <path key={r} d="M40 8v60" stroke="#FCFCFA" strokeWidth={2} transform={`rotate(${r} 40 38)`} />)}
      {[0, 60, 120, 180, 240, 300].map((r, i) => <rect key={r} x="34" y="2" width="12" height="9" rx="2" fill={['#C8201A', '#FFD21F', '#2F6FDB'][i % 3]} {...o} transform={`rotate(${r} 40 38)`} />)}
      <path d="M40 38L24 80M40 38l16 42" stroke="#FCFCFA" strokeWidth={3} />
    </>,
    <>
      <path d="M8 80V48l32-24 32 24v32z" fill="#FCFCFA" {...o} />
      {[16, 32, 48, 64].map((x) => <path key={x} d={`M${x - 4} 80V${x < 40 ? 50 - (x - 8) * 0.6 : 50 - (72 - x) * 0.6}`} stroke="#C8201A" strokeWidth={8} />)}
      <path d="M8 48l32-24 32 24" fill="none" {...o} />
      <path d="M40 24V12l10 4-10 4" fill="#FFD21F" {...o} />
    </>,
  ],
  maan: [
    <>
      <path d="M2 80c4-14 18-20 34-18s30 8 40 18z" fill="#C9C9C0" {...o} />
      <ellipse cx="30" cy="72" rx="9" ry="3" fill="#A8A89E" />
      <path d="M50 66V26" {...o} fill="none" />
      <path d="M50 26h22v14H50z" fill="#C8201A" {...o} />
      <path d="M56 30h10M56 35h10" stroke="#FCFCFA" strokeWidth={2} />
    </>,
    <>
      <path d="M0 80c6-10 22-16 40-14s34 6 40 14z" fill="#C9C9C0" {...o} />
      <circle cx="54" cy="30" r="14" fill="#7FB3D5" {...o} />
      <path d="M44 24c4 2 6-2 10 0s4 6 8 4M46 36c3-2 6 1 9-1" stroke="#3E8E3A" strokeWidth={3} fill="none" strokeLinecap="round" />
    </>,
  ],
  mars: [
    <>
      <path d="M0 80l14-30 12 14 14-26 18 42z" fill="#B5432A" {...o} />
      <path d="M28 40l8 6" stroke="#8B2E1C" strokeWidth={2} />
    </>,
    <>
      <rect x="20" y="46" width="40" height="18" rx="3" fill="#E8E2C8" {...o} />
      <path d="M40 46V32h12" {...o} fill="none" />
      <rect x="48" y="26" width="12" height="9" rx="2" fill="#2F6FDB" {...o} />
      {[26, 40, 54].map((x) => <circle key={x} cx={x} cy="70" r="7" fill="#141617" {...o} />)}
    </>,
  ],
  mayoweg: [
    <>
      <path d="M8 76c10-30 30-50 64-60-20 14-30 32-34 60z" fill="#FFF3C4" {...o} />
      {[[24, 50], [40, 34], [52, 24], [30, 64]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="2" fill="#FFD21F" />)}
    </>,
    <>
      <path d="M30 22h20l3 8H27z" fill="#C8201A" {...o} />
      <path d="M26 30h28c2 0 3 1 3 3v40c0 3-2 5-5 5H28c-3 0-5-2-5-5V33c0-2 1-3 3-3z" fill="#FFF3C4" {...o} />
      <rect x="29" y="42" width="22" height="16" rx="2" fill="#FCFCFA" {...o} strokeWidth={1.4} />
      <path d="M40 46l1.5 3.5 3.5.5-2.5 2.5.6 3.5-3.1-1.7-3.1 1.7.6-3.5-2.5-2.5 3.5-.5z" fill="#FFD21F" />
    </>,
  ],
};

/** The decor of plek `plek` ('' at home: none). */
export function Decor({ plek }: { plek: string }) {
  const p = PIECES[plek];
  if (!p) return null;
  return (
    <span className="decor" aria-hidden>
      <svg className="decor__piece decor__piece--left" viewBox="0 0 80 80">{p[0]}</svg>
      <svg className="decor__piece decor__piece--right" viewBox="0 0 80 80">{p[1]}</svg>
    </span>
  );
}
