// Little flat drawings of each building, one per building you own in its room (Cookie Clicker's building rows).
// 40x40 grid, ink outlines, the snackbar palette. The Nelson-kloon is Nelson's own photo.
import type { ReactNode } from 'react';

const INK = '#141617';
const o = { stroke: INK, strokeWidth: 1.8, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };

const ART: Record<string, ReactNode> = {
  // a white glove pointing up (turned toward Nelson for the cursors around him)
  hand: <>
    <path d="M12 23l-4.5-3.5a2.6 2.6 0 0 1 3.6-3.6l3.4 3" fill="#fff" {...o} />
    <path d="M11 20a3 3 0 0 1 3-3h12a4 4 0 0 1 4 4v7a8 8 0 0 1-8 8h-3a8 8 0 0 1-8-8z" fill="#fff" {...o} />
    <rect x="16.5" y="3" width="6.5" height="21" rx="3.2" fill="#fff" {...o} />
    <path d="M24 18v5M27.5 19v4" {...o} />
  </>,
  oma: <>
    <path d="M9 38c0-8 5-12 11-12s11 4 11 12z" fill="#8E6FD8" {...o} />
    <circle cx="20" cy="17" r="8" fill="#F6D2B5" {...o} />
    <circle cx="20" cy="7" r="4" fill="#C9CED1" {...o} />
    <path d="M12 15c1-5 5-7 8-7s7 2 8 7c-3-2-5-3-8-3s-5 1-8 3z" fill="#C9CED1" {...o} />
    <circle cx="16.5" cy="18" r="2.2" fill="#fff" {...o} /><circle cx="23.5" cy="18" r="2.2" fill="#fff" {...o} />
    <path d="M18.7 18h2.6M17 22.5c2 1.5 4 1.5 6 0" {...o} fill="none" />
  </>,
  pan: <>
    <path d="M6 18h26v12a6 6 0 0 1-6 6H12a6 6 0 0 1-6-6z" fill="#B9C0C4" {...o} />
    <path d="M8 20h22v4H8z" fill="#FFD21F" stroke="none" />
    <path d="M32 21h5" {...o} />
    <path d="M11 18V9h16v9" fill="none" {...o} />
    <path d="M11 13h16M15 9v9M19 9v9M23 9v9" {...o} fill="none" strokeWidth={1.2} />
    <circle cx="13" cy="22" r="1.2" fill="#fff" /><circle cx="24" cy="22.5" r="1.4" fill="#fff" />
  </>,
  snackbar: <>
    <path d="M5 16h30v20H5z" fill="#FCFCFA" {...o} />
    <path d="M3 16l3-9h28l3 9z" fill="#C8201A" {...o} />
    <path d="M10 7l-2 9M16 7l-1 9M22 7l1 9M28 7l2 9" stroke="#fff" strokeWidth={2.4} />
    <path d="M3 16l3-9h28l3 9z" fill="none" {...o} />
    <path d="M8 20h14v9H8z" fill="#FFE7A3" {...o} />
    <path d="M25 20h7v16h-7z" fill="#7A3A00" {...o} />
  </>,
  wagen: <>
    <path d="M3 12h24v19H3zM27 18h6l4 5v8H27z" fill="#FFD21F" {...o} />
    <path d="M6 15h12v6H6z" fill="#FCFCFA" {...o} />
    <path d="M3 12h24l-2-4H5z" fill="#C8201A" {...o} />
    <path d="M29 20h4l2.5 3H29z" fill="#9AD0F5" {...o} />
    <circle cx="10" cy="32" r="3.5" fill={INK} /><circle cx="30" cy="32" r="3.5" fill={INK} />
    <circle cx="10" cy="32" r="1.3" fill="#B9C0C4" /><circle cx="30" cy="32" r="1.3" fill="#B9C0C4" />
  </>,
  muur: <>
    <path d="M4 4h32v32H4z" fill="#D5DADD" {...o} />
    {[0, 1, 2].flatMap((r) => [0, 1, 2].map((c) => (
      <g key={`${r}${c}`}>
        <path d={`M${7 + c * 10} ${7 + r * 10}h7v7h-7z`} fill="#FFE7A3" {...o} strokeWidth={1.4} />
        <path d={`M${8.5 + c * 10} ${11 + r * 10}h4`} stroke="#B86A00" strokeWidth={2.4} strokeLinecap="round" />
      </g>
    )))}
  </>,
  bezorger: <>
    <path d="M7 18h10v10H7z" fill="#1C8A5A" {...o} />
    <path d="M9 21h6" stroke="#fff" strokeWidth={1.6} />
    <path d="M10 28h16l4-10h4" fill="none" {...o} />
    <path d="M18 28l2-6h6" fill="none" {...o} />
    <circle cx="25" cy="13" r="4" fill="#C8201A" {...o} />
    <circle cx="9" cy="31" r="4" fill={INK} /><circle cx="31" cy="31" r="4" fill={INK} />
    <circle cx="9" cy="31" r="1.4" fill="#B9C0C4" /><circle cx="31" cy="31" r="1.4" fill="#B9C0C4" />
  </>,
  fabriek: <>
    <path d="M4 36V20l8 5v-5l8 5v-5l8 5V8h6v28z" fill="#9AA3A7" {...o} />
    <path d="M28 8h6" {...o} />
    <circle cx="31" cy="5" r="2.5" fill="#E3E7E6" {...o} strokeWidth={1.2} />
    <path d="M8 29h4v4H8zM16 29h4v4h-4zM24 29h4v4h-4z" fill="#FFD21F" {...o} strokeWidth={1.4} />
  </>,
  raffinaderij: <>
    <path d="M5 36V16a5 5 0 0 1 10 0v20z" fill="#F2A516" {...o} />
    <path d="M18 36V22h12v14z" fill="#B9C0C4" {...o} />
    <path d="M33 36V8h3v28z" fill="#5A6268" {...o} />
    <path d="M15 24h3M30 28h3M8 22h4M8 27h4" {...o} />
    <path d="M34.5 6c-1.5-2 1.5-2.5 0-4.5" fill="none" {...o} strokeWidth={1.2} />
    <path d="M3 36h34" {...o} />
  </>,
  portaal: <>
    <ellipse cx="20" cy="20" rx="12" ry="17" fill="#6B4FD8" {...o} />
    <ellipse cx="20" cy="20" rx="8" ry="12" fill="#F2A516" stroke="none" />
    <ellipse cx="20" cy="20" rx="4" ry="7" fill="#FFE680" stroke="none" />
    <path d="M17 13c3 2 3 6 0 8s-3 6 0 7" fill="none" stroke="#7A3A00" strokeWidth={1.6} strokeLinecap="round" />
  </>,
  tijdmachine: <>
    <path d="M9 4h22M9 36h22" {...o} strokeWidth={2.6} />
    <path d="M11 4c0 9 9 11 9 16s-9 7-9 16h18c0-9-9-11-9-16s9-7 9-16z" fill="#9AD0F5" {...o} />
    <path d="M15 33c1-4 4-6 5-6s4 2 5 6z" fill="#F2A516" stroke="none" />
    <path d="M17 11h6l-3 4z" fill="#F2A516" stroke="none" />
  </>,
  reactor: <>
    <circle cx="20" cy="20" r="15" fill="#1C8A5A" {...o} />
    <ellipse cx="20" cy="20" rx="11" ry="4.5" fill="none" stroke="#B8F5C8" strokeWidth={1.6} />
    <ellipse cx="20" cy="20" rx="11" ry="4.5" fill="none" stroke="#B8F5C8" strokeWidth={1.6} transform="rotate(60 20 20)" />
    <ellipse cx="20" cy="20" rx="11" ry="4.5" fill="none" stroke="#B8F5C8" strokeWidth={1.6} transform="rotate(-60 20 20)" />
    <circle cx="20" cy="20" r="3" fill="#FFD21F" {...o} strokeWidth={1.2} />
  </>,
  satelliet: <>
    <path d="M3 13h10v14H3zM27 13h10v14H27z" fill="#2F6FDB" {...o} />
    <path d="M3 20h10M27 20h10M8 13v14M32 13v14" stroke="#9AD0F5" strokeWidth={1.2} />
    <path d="M13 20h4M23 20h4" {...o} />
    <rect x="15" y="12" width="10" height="16" rx="2" fill="#B9C0C4" {...o} />
    <path d="M17 18h6v4h-6z" fill="#F2A516" {...o} strokeWidth={1.2} />
    <path d="M20 12V7" {...o} /><circle cx="20" cy="6" r="1.6" fill="#C8201A" {...o} strokeWidth={1.2} />
  </>,
  maan: <>
    <circle cx="20" cy="22" r="14" fill="#E3E7E6" {...o} />
    <circle cx="14" cy="17" r="3" fill="#C9CED1" stroke="none" /><circle cx="25" cy="28" r="4" fill="#C9CED1" stroke="none" /><circle cx="27" cy="15" r="2" fill="#C9CED1" stroke="none" />
    <path d="M12 10l2-6h10l2 6z" fill="#C8201A" {...o} />
    <path d="M14 10v4h10v-4" fill="#FCFCFA" {...o} />
  </>,
  vulkaan: <>
    <path d="M3 37l11-21h12l11 21z" fill="#7A3A00" {...o} />
    <path d="M14 16h12l-2 4c-2-1-6-1-8 0z" fill="#F2A516" {...o} />
    <path d="M17 17c0-5-3-8-1-12M22 17c1-4 4-7 3-11" fill="none" stroke="#FFD21F" strokeWidth={2.4} strokeLinecap="round" />
    <path d="M16 22c-1 4-3 6-2 9M24 21c1 3 0 6 2 9" fill="none" stroke="#F2A516" strokeWidth={2} strokeLinecap="round" />
  </>,
  planeet: <>
    <circle cx="20" cy="20" r="12" fill="#A0522D" {...o} />
    <path d="M10 15c6 2 14 2 20 0M9 22c7 2 15 2 22 0" fill="none" stroke="#7A3A00" strokeWidth={1.4} />
    <path d="M5 27c-4 3-2 5 3 4 7-1 18-6 25-12 4-3 3-5-2-4" fill="none" stroke="#FFD21F" strokeWidth={2.4} strokeLinecap="round" />
  </>,
  zon: <>
    <path d="M20 2l3 6 6-3 0 7 7 0-3 6 6 3-6 3 3 6-7 0 0 7-6-3-3 6-3-6-6 3 0-7-7 0 3-6-6-3 6-3-3-6 7 0 0-7 6 3z" fill="#FFD21F" {...o} strokeWidth={1.4} />
    <ellipse cx="20" cy="20" rx="8" ry="10" fill="#C9781A" {...o} />
    <path d="M15 16h2M22 19h2M17 24h2" stroke="#7A3A00" strokeWidth={1.4} strokeLinecap="round" />
  </>,
  wormgat: <>
    <ellipse cx="20" cy="20" rx="17" ry="9" fill="#3A2B5C" {...o} />
    <ellipse cx="20" cy="20" rx="11" ry="5.5" fill="#6B4FD8" stroke="none" />
    <ellipse cx="20" cy="20" rx="5.5" ry="2.6" fill="#141617" stroke="none" />
    <path d="M30 9l3-3M33 9h3" stroke="#FFD21F" strokeWidth={1.6} strokeLinecap="round" />
  </>,
  mayoweg: <>
    <circle cx="20" cy="20" r="17" fill="#1E2340" {...o} />
    <path d="M20 20c2-2 6 0 5 3-1 4-7 5-10 2-4-3-2-9 3-10 6-1 11 4 10 10-1 7-9 10-15 7" fill="none" stroke="#FFF6D8" strokeWidth={3} strokeLinecap="round" />
    <circle cx="9" cy="11" r="1" fill="#fff" /><circle cx="31" cy="30" r="1" fill="#fff" /><circle cx="30" cy="9" r="1.3" fill="#FFD21F" />
  </>,
  zwartgat: <>
    <ellipse cx="20" cy="20" rx="18" ry="7" fill="#F2A516" {...o} />
    <ellipse cx="20" cy="20" rx="12" ry="4.5" fill="#FFD21F" stroke="none" />
    <circle cx="20" cy="20" r="7" fill="#141617" {...o} />
    <path d="M8 15h4M28 25h4" stroke="#FFD21F" strokeWidth={2} strokeLinecap="round" />
  </>,
  quantum: <>
    <ellipse cx="20" cy="20" rx="17" ry="6" fill="none" stroke="#2F6FDB" strokeWidth={1.6} />
    <ellipse cx="20" cy="20" rx="17" ry="6" fill="none" stroke="#2F6FDB" strokeWidth={1.6} transform="rotate(60 20 20)" />
    <ellipse cx="20" cy="20" rx="17" ry="6" fill="none" stroke="#2F6FDB" strokeWidth={1.6} transform="rotate(-60 20 20)" />
    <rect x="12" y="15" width="16" height="10" rx="5" fill="#C9781A" {...o} opacity={0.85} />
    <rect x="13" y="16" width="16" height="10" rx="5" fill="none" stroke="#C9781A" strokeDasharray="2 2" />
  </>,
  oerknal: <>
    <path d="M20 1l4 10 10-4-5 10 10 4-10 4 5 10-10-4-4 10-4-10-10 4 5-10-10-4 10-4-5-10 10 4z" fill="#C8201A" {...o} strokeWidth={1.4} />
    <path d="M20 9l2.5 6 6-2-3 6 6 2.5-6 2.5 3 6-6-2-2.5 6-2.5-6-6 2 3-6-6-2.5 6-2.5-3-6 6 2z" fill="#FFD21F" stroke="none" />
    <ellipse cx="20" cy="20" rx="5" ry="3" fill="#C9781A" {...o} strokeWidth={1.2} />
  </>,
  multiversum: <>
    <circle cx="14" cy="16" r="10" fill="#6E3A9E" {...o} opacity={0.9} />
    <circle cx="26" cy="16" r="10" fill="#2F6FDB" {...o} opacity={0.9} />
    <circle cx="20" cy="26" r="10" fill="#C8201A" {...o} opacity={0.9} />
    <rect x="16" y="17" width="8" height="5" rx="2.5" fill="#C9781A" {...o} strokeWidth={1.2} />
  </>,
  simulatie: <>
    <rect x="4" y="6" width="32" height="22" rx="3" fill="#141617" {...o} />
    <path d="M9 12h6M18 12h4M9 17h10M22 17h8M9 22h4M16 22h6" stroke="#6CC46A" strokeWidth={2} strokeLinecap="round" />
    <path d="M15 34h10M20 28v6" {...o} fill="none" />
  </>,
  hemel: <>
    <ellipse cx="20" cy="8" rx="9" ry="3" fill="none" stroke="#FFD21F" strokeWidth={2.4} />
    <path d="M9 33h22a7 7 0 0 0 1-14 9 9 0 0 0-17-2 8 8 0 0 0-6 16z" fill="#FCFCFA" {...o} />
    <rect x="15" y="22" width="10" height="6" rx="3" fill="#C9781A" {...o} strokeWidth={1.2} />
  </>,
  oneindig: <>
    <path d="M20 20c-4-6-9-9-13-9a9 9 0 0 0 0 18c4 0 9-3 13-9zm0 0c4 6 9 9 13 9a9 9 0 0 0 0-18c-4 0-9 3-13 9z" fill="#FFD21F" {...o} />
    <path d="M7 17c2-2 4-1 6 1M27 23c2 2 4 1 6-1" stroke="#C8201A" strokeWidth={1.6} fill="none" strokeLinecap="round" />
  </>,
  reuzenelson: <>
    <circle cx="20" cy="20" r="17" fill="#141F3A" {...o} />
    {[[8, 9], [31, 12], [10, 30], [30, 29], [20, 5]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="0.9" fill="#FCFCFA" />)}
    <circle cx="20" cy="21" r="10" fill="#E8B48A" {...o} />
    <path d="M16 19h.01M24 19h.01" stroke={INK} strokeWidth={2.4} strokeLinecap="round" />
    <path d="M15.5 24c2.5 3 6.5 3 9 0z" fill="#C8201A" {...o} strokeWidth={1.2} />
  </>,
};

/** One building, drawn small. `size` in px. */
export function Sprite({ id, size = 40 }: { id: string; size?: number }) {
  if (id === 'kloon') return <img className="sprite sprite--nelson" src="/nelson.jpg" alt="" width={size} height={size} draggable={false} />;
  return <svg className="sprite" width={size} height={size} viewBox="0 0 40 40" aria-hidden>{ART[id]}</svg>;
}
