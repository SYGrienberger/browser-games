import type { ReactNode } from 'react';

// The Koelkast's ingredients, one drawing each on a 32x32 grid, in the moestuin's style: flat colors, an ink outline.
const INK = '#141617';
const o = { stroke: INK, strokeWidth: 1.5, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };
const thin = { ...o, strokeWidth: 1.1 };
const LEAF = '#3E8E3A', LEAF_HI = '#6CC46A', RED = '#C8201A', GOLD = '#FFD21F', STEEL = '#B9C0C4', BOWL = '#E4E8EA';

/** A bowl seen from the side, with `fill` heaped in it. */
const bowl = (fill: string, top: ReactNode = null) => (
  <>
    <path d="M5 15c0-5 5-9 11-9s11 4 11 9z" fill={fill} {...o} />
    {top}
    <path d="M4 15h24c0 7-5 12-12 12S4 22 4 15z" fill={BOWL} {...o} />
  </>
);
/** A squeeze bottle of sauce with its letter on the label. */
const bottle = (fill: string, letter: string, cap = RED) => (
  <>
    <path d="M14 3h4l1 4h-6z" fill={cap} {...o} />
    <path d="M11 7h10c1 0 2 1 2 2v16c0 2-2 4-4 4h-6c-2 0-4-2-4-4V9c0-1 1-2 2-2z" fill={fill} {...o} />
    <rect x="11" y="14" width="10" height="8" rx="1.5" fill="#FCFCFA" {...thin} />
    <text x="16" y={letter.length > 1 ? 20.2 : 20.6} textAnchor="middle" fontSize={letter.length > 1 ? 5.6 : 7} fontWeight="700" fontFamily="'Bungee', sans-serif" fill={INK}>{letter}</text>
  </>
);

const DRAW: Record<string, ReactNode> = {
  meel: (
    <>
      <path d="M11 8 13 4h6l2 4" fill="#F4EBD9" {...o} />
      <path d="M10 8h12c2 0 3 1 3 3l1 15c0 1-1 2-2 2H8c-1 0-2-1-2-2l1-15c0-2 1-3 3-3z" fill="#F4EBD9" {...o} />
      <path d="M16 13v10M16 16l-3-2M16 16l3-2M16 20l-3-2M16 20l3-2" fill="none" stroke="#C9A06A" strokeWidth={1.4} strokeLinecap="round" />
    </>
  ),
  paneermeel: bowl('#D9A441', [9, 13, 17, 21, 12, 19].map((x, i) => <circle key={i} cx={x + 1} cy={i < 4 ? 12 : 9} r="1.3" fill="#B87A2A" />)),
  friet: (
    <>
      {[9, 12, 15, 18, 21].map((x, i) => <rect key={x} x={x} y={5 + (i % 2) * 2} width="2.6" height="14" rx="1" fill={GOLD} {...thin} />)}
      <path d="M6 13h20l-3 15H9z" fill={RED} {...o} />
      <path d="M11 18h10" stroke="#FCFCFA" strokeWidth={1.6} strokeLinecap="round" />
    </>
  ),
  pieper: (
    <>
      <path d="M5 17c0-6 5-10 11-10 7 0 12 4 11 10-1 5-6 8-12 8S5 22 5 17z" fill="#C9A06A" {...o} />
      {[[11, 14], [19, 12], [21, 19], [13, 20]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="0.9" fill={INK} />)}
    </>
  ),
  mie: bowl('#F2D27A', <path d="M8 12c2-2 3 2 5 0s3 2 5 0 3 2 5 0M10 9c2-2 3 2 5 0s3 2 5 0" fill="none" stroke="#C9A040" strokeWidth={1.3} strokeLinecap="round" />),
  rijst: bowl('#FCFCFA', [8, 11, 14, 17, 20, 23, 12, 18].map((x, i) => <ellipse key={i} cx={x + 0.5} cy={i < 6 ? 12.5 : 9.5} rx="1.2" ry="0.6" fill="#CBD2D0" />)),
  zoeteaardappel: (
    <>
      <path d="M4 20c3-8 12-13 20-12 4 1 5 4 2 7-5 6-14 9-20 8-2-1-3-2-2-3z" fill="#C8573A" {...o} />
      <path d="M12 17l2 1M19 13l1 2" stroke={INK} strokeWidth={1.1} strokeLinecap="round" />
    </>
  ),
  ei: <path d="M16 4c5 0 9 8 9 14 0 5-4 9-9 9s-9-4-9-9c0-6 4-14 9-14z" fill="#FFF6E6" {...o} />,
  boter: (
    <>
      <path d="M3 22l6-6h20l-6 6z" fill="#FCFCFA" {...o} />
      <path d="M8 13h17v6H8z" fill="#FFE680" {...o} />
      <path d="M8 13l3-3h17l-3 3zM25 13l3-3v6l-3 3z" fill="#FFF0A8" {...o} />
    </>
  ),
  ragout: (
    <>
      <path d="M25 16h5" stroke={INK} strokeWidth={2.4} strokeLinecap="round" />
      <path d="M5 13h20v9c0 3-2 5-5 5h-10c-3 0-5-2-5-5z" fill={STEEL} {...o} />
      <ellipse cx="15" cy="13" rx="10" ry="2.6" fill="#E8C38A" {...o} />
      <circle cx="12" cy="12.6" r="1" fill="#B8803A" /><circle cx="18" cy="13.4" r="1" fill="#B8803A" />
    </>
  ),
  gehakt: (
    <>
      <circle cx="11" cy="19" r="6" fill="#8B4A2B" {...o} />
      <circle cx="21" cy="19" r="6" fill="#9C5833" {...o} />
      <circle cx="16" cy="11" r="6" fill="#A8613A" {...o} />
      <path d="M14 9h1M18 12h1M9 18h1M22 17h1" stroke="#5C2C14" strokeWidth={1.2} strokeLinecap="round" />
    </>
  ),
  kip: (
    <>
      <path d="M8 24l-3 3M8 24l-1-4M8 24l4 1" stroke={INK} strokeWidth={4} strokeLinecap="round" />
      <path d="M8 24l-3 3M8 24l-1-4M8 24l4 1" stroke="#FCFCFA" strokeWidth={2} strokeLinecap="round" />
      <path d="M11 21c-2-6 2-15 9-16 5 0 8 4 7 9-1 6-8 10-16 7z" fill="#D98E45" {...o} />
    </>
  ),
  shoarma: (
    <>
      <path d="M4 22c0-7 5-13 12-13s12 6 12 13z" fill="#F0D49A" {...o} />
      {[[9, 15], [14, 13], [19, 14], [12, 18], [18, 18]].map(([x, y], i) => <rect key={i} x={x} y={y} width="5" height="2.4" rx="1.2" fill="#A35A2A" {...thin} transform={`rotate(${i * 23 - 30} ${x + 2.5} ${y + 1.2})`} />)}
      <path d="M4 22h24" stroke={INK} strokeWidth={1.5} />
    </>
  ),
  stoofvlees: bowl('#6B3416', [[10, 12], [16, 9], [22, 12]].map(([x, y]) => <rect key={x} x={x - 2} y={y - 1.6} width="4" height="3.2" rx="1" fill="#8B4A2B" {...thin} />)),
  vis: (
    <>
      <path d="M4 16c4-6 13-8 20-3l4-4v14l-4-4c-7 5-16 3-20-3z" fill="#7FB3D5" {...o} />
      <circle cx="9" cy="15" r="1.2" fill={INK} />
      <path d="M14 12c1 2 1 6 0 8" fill="none" stroke={INK} strokeWidth={1.1} strokeLinecap="round" />
    </>
  ),
  garnalen: (
    <>
      <path d="M22 7c5 3 6 11 1 16s-13 5-16 1c3 0 6-1 8-3 3-3 3-8 0-10 2-3 4-4 7-4z" fill="#F28C6A" {...o} />
      <path d="M17 10l2 3M20 14l3 1M19 19l2 2" stroke="#C85A3A" strokeWidth={1.2} strokeLinecap="round" />
      <path d="M22 7l3-3M24 8l4-1" stroke={INK} strokeWidth={1.1} strokeLinecap="round" />
    </>
  ),
  kaas: (
    <>
      <path d="M4 22l20-12 4 4v12H4z" fill="#FFD36B" {...o} />
      <path d="M4 22l20-12 4 4L8 26z" fill="#FFE08A" {...thin} />
      <circle cx="13" cy="24" r="1.4" fill="#E6B23C" /><circle cx="21" cy="22" r="1.8" fill="#E6B23C" /><circle cx="18" cy="17" r="1" fill="#E6B23C" />
    </>
  ),
  ui: (
    <>
      <path d="M16 4v4" stroke={LEAF} strokeWidth={2} strokeLinecap="round" />
      <path d="M16 8c-6 3-10 8-9 13 1 4 5 6 9 6s8-2 9-6c1-5-3-10-9-13z" fill="#E3B27A" {...o} />
      <path d="M16 9c-3 4-4 11-1 17M16 9c3 4 4 11 1 17" fill="none" stroke="#B8803A" strokeWidth={1.1} />
    </>
  ),
  tomaat: (
    <>
      <circle cx="16" cy="18" r="10" fill={RED} {...o} />
      <path d="M16 9l-4-2 3 3-5 1 5 1 1 3 1-3 5-1-5-1 3-3z" fill={LEAF} {...thin} />
      <path d="M10 15c1-2 2-3 4-3" fill="none" stroke="#E8574D" strokeWidth={1.4} strokeLinecap="round" />
    </>
  ),
  broccoli: (
    <>
      <path d="M14 18h4l1 10h-6z" fill={LEAF_HI} {...o} />
      <circle cx="10" cy="14" r="5" fill={LEAF} {...o} />
      <circle cx="22" cy="14" r="5" fill={LEAF} {...o} />
      <circle cx="16" cy="10" r="6" fill={LEAF_HI} {...o} />
    </>
  ),
  peterselie: (
    <>
      <path d="M16 28V14M16 20l-5-6M16 18l5-7" stroke={LEAF} strokeWidth={1.6} strokeLinecap="round" fill="none" />
      {[[16, 10], [10, 12], [22, 9], [12, 8], [20, 14]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="3.4" fill={i % 2 ? LEAF_HI : LEAF} {...thin} />)}
    </>
  ),
  peper: (
    <>
      <path d="M22 6c2 1 3 3 2 5" fill="none" stroke={LEAF} strokeWidth={2} strokeLinecap="round" />
      <path d="M24 11c1 7-6 15-17 16 7-4 11-9 13-16 1-2 3-2 4 0z" fill={RED} {...o} />
      <path d="M19 12c-1 3-3 7-6 10" fill="none" stroke="#E8574D" strokeWidth={1.3} strokeLinecap="round" />
    </>
  ),
  goudknol: (
    <>
      <circle cx="16" cy="18" r="11" fill={GOLD} opacity={0.25} />
      <path d="M16 6c-1 3-7 6-8 12 0 5 4 9 8 9s8-4 8-9c-1-6-7-9-8-12z" fill={GOLD} {...o} />
      <path d="M12 16c1-2 2-3 3-4" fill="none" stroke="#FFF0A8" strokeWidth={1.6} strokeLinecap="round" />
      <path d="M26 5v4M24 7h4M6 22v3M4.5 23.5h3" stroke="#E6B23C" strokeWidth={1.3} strokeLinecap="round" />
    </>
  ),
  ruimtestof: (
    <>
      <path d="M13 3h6v3l5 12c2 5-1 10-8 10s-10-5-8-10l5-12z" fill="#2A2D3A" {...o} />
      <path d="M10 18h12c1 4-1 7-6 7s-7-3-6-7z" fill="#8FD8FF" {...thin} />
      <path d="M16 12l1 2 2 .4-1.5 1.4.4 2-1.9-1-1.9 1 .4-2L13 14.4l2-.4z" fill={GOLD} />
      <circle cx="13" cy="21" r="0.9" fill="#FCFCFA" /><circle cx="19" cy="22" r="0.7" fill="#FCFCFA" />
    </>
  ),
  appel: (
    <>
      <path d="M16 9c-2-2-9-2-10 4-1 7 3 14 7 14 1 0 2-1 3-1s2 1 3 1c4 0 8-7 7-14-1-6-8-6-10-4z" fill={RED} {...o} />
      <path d="M16 9c0-2 1-4 2-5" fill="none" stroke={INK} strokeWidth={1.5} strokeLinecap="round" />
      <path d="M18 7c2-3 5-3 7-2-2 2-4 3-7 2z" fill={LEAF_HI} {...thin} />
    </>
  ),
  rozijnen: (
    <>
      {[[10, 13], [17, 11], [23, 14], [13, 19], [20, 19], [16, 25], [9, 22], [24, 21]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx="3.2" ry="2.6" fill={i % 2 ? '#5A2E4A' : '#6E3A5A'} {...thin} transform={`rotate(${i * 37} ${x} ${y})`} />)}
    </>
  ),
  chocoreep: (
    <>
      <path d="M8 4h14v12H8z" fill="#6B3416" {...o} />
      <path d="M8 8h14M8 12h14M15 4v12" stroke="#4A2410" strokeWidth={1.2} />
      <path d="M7 15h16l1 13H6z" fill="#2F6FDB" {...o} />
      <path d="M7 15l3 2 3-2 3 2 3-2 3 2 1-2" fill="none" stroke={INK} strokeWidth={1.1} />
    </>
  ),
  mayo: bottle('#FFF3C4', 'M'),
  ketchup: bottle(RED, 'K', '#FCFCFA'),
  curry: bottle('#E07A1F', 'C'),
  pindasaus: bottle('#A0642C', 'P', GOLD),
  knoflooksaus: bottle('#F6F1E6', 'Kn', LEAF),
  mosterd: bottle('#E8B820', 'Mo', RED),
  samurai: bottle('#E0572A', 'S', INK),
  appelmoes: (
    <>
      <path d="M9 8h14v3H9z" fill={RED} {...o} />
      <path d="M8 11h16v14c0 2-1 3-3 3H11c-2 0-3-1-3-3z" fill="#EAD27A" {...o} />
      <rect x="10" y="15" width="12" height="8" rx="1.5" fill="#FCFCFA" {...thin} />
      <circle cx="16" cy="19.4" r="2.6" fill={RED} {...thin} />
      <path d="M16 17v-1.4" stroke={LEAF} strokeWidth={1.2} strokeLinecap="round" />
    </>
  ),
  spek: (
    <>
      {[8, 15, 22].map((y, i) => <path key={y} d={`M5 ${y}c4-3 8 3 11 0s7 3 11 0v4c-4 3-8-3-11 0s-7-3-11 0z`} fill={i % 2 ? '#F6D2C4' : '#D9564A'} {...thin} />)}
    </>
  ),
  rookworst: (
    <>
      <path d="M6 12c2-6 18-6 20 0 2 5-2 12-10 12-6 0-12-6-10-12z" fill="none" {...o} />
      <path d="M7 11c3-7 15-7 18 1 2 6-3 12-9 12" fill="none" stroke="#8B2E1C" strokeWidth={5} strokeLinecap="round" />
      <path d="M7 11c3-7 15-7 18 1 2 6-3 12-9 12" fill="none" stroke="#B5432A" strokeWidth={3} strokeLinecap="round" />
      <path d="M16 24l-2 3M16 24l2 3" stroke={INK} strokeWidth={1.2} strokeLinecap="round" />
    </>
  ),
  haring: (
    <>
      <path d="M3 17c5-5 14-6 21-2l5-4v12l-5-4c-7 4-16 3-21-2z" fill="#AFC3CF" {...o} />
      <path d="M5 18c6 3 13 3 19-1" fill="none" stroke="#5E7A8C" strokeWidth={1.1} />
      <circle cx="8" cy="16" r="1.1" fill={INK} />
    </>
  ),
  mosselen: (
    <>
      <path d="M6 24c-2-6 2-16 9-18 3 4 4 12 1 19-3 2-8 2-10-1z" fill="#2D2F4A" {...o} />
      <path d="M15 6c6 2 12 10 11 18-2 3-7 3-10 1" fill="#3E4266" {...o} />
      <path d="M10 22c-1-4 1-10 4-13" fill="none" stroke="#F4B183" strokeWidth={1.6} strokeLinecap="round" />
    </>
  ),
  paprika: (
    <>
      <path d="M16 6c0-2 1-3 3-3" fill="none" stroke={LEAF} strokeWidth={2} strokeLinecap="round" />
      <path d="M16 7c-5-2-10 2-10 9 0 6 3 11 6 11 2 0 3-1 4-1s2 1 4 1c3 0 6-5 6-11 0-7-5-11-10-9z" fill="#E8B020" {...o} />
      <path d="M16 8c-1 5-1 13 0 18" fill="none" stroke="#C48A10" strokeWidth={1.1} />
    </>
  ),
  champignon: (
    <>
      <path d="M4 16c0-7 6-11 12-11s12 4 12 11z" fill="#E9DCC6" {...o} />
      <path d="M12 16h8l1 10c0 1-1 2-2 2h-6c-1 0-2-1-2-2z" fill="#F7F0E4" {...o} />
      <circle cx="11" cy="11" r="1.4" fill="#C9B596" /><circle cx="19" cy="9" r="1.1" fill="#C9B596" /><circle cx="22" cy="13" r="1" fill="#C9B596" />
    </>
  ),
  augurk: (
    <>
      <path d="M9 6c4-3 8-1 10 5l4 13c1 4-3 6-6 4-3-1-5-5-6-9L8 12c-1-3-1-5 1-6z" fill="#6E8F2E" {...o} />
      {[[12, 10], [15, 15], [17, 21], [20, 25], [14, 20]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="0.9" fill="#3E5A16" />)}
    </>
  ),
  zuurkool: bowl('#EDE6B8', <path d="M8 12c2-3 4 1 6-2s4 2 6-1 3 2 4 1M9 9c2-2 3 1 5-1s4 1 6-1" fill="none" stroke="#C2B66A" strokeWidth={1.2} strokeLinecap="round" />),
  ananas: (
    <>
      <path d="M16 11l-3-7 3 3 3-4-1 6 4-3-3 5" fill={LEAF_HI} {...o} />
      <path d="M16 10c-6 0-8 5-8 10 0 5 3 8 8 8s8-3 8-8c0-5-2-10-8-10z" fill="#E8B020" {...o} />
      <path d="M10 15l12 9M10 22l10-9M13 12l9 7M11 26l11-11" fill="none" stroke="#B07C14" strokeWidth={1} />
    </>
  ),
  banaan: (
    <>
      <path d="M6 9c1 9 8 16 18 15 2 0 3 1 3 2-11 4-22-3-23-15 0-2 2-3 2-2z" fill="#FFD84A" {...o} />
      <path d="M4 10l1-4 2 1z" fill="#6B4A1A" {...thin} />
      <path d="M8 12c2 6 7 10 14 11" fill="none" stroke="#D9A820" strokeWidth={1.1} />
    </>
  ),
  stroopwafel: (
    <>
      <circle cx="16" cy="16" r="11" fill="#D9A256" {...o} />
      <path d="M9 10l14 12M7 15l12 10M12 7l13 11M10 22l12-12M8 17l11-10M14 25l11-10" stroke="#B57A30" strokeWidth={1} />
    </>
  ),
  slagroom: (
    <>
      <path d="M8 26h16l-1 3H9z" fill="#F4F6F7" {...o} />
      <path d="M8 26c-3 0-3-5 1-6-2-3 2-6 4-4 0-4 6-5 7-1 3-2 6 1 4 4 4 1 4 7 0 7z" fill="#FCFCFA" {...o} />
      <path d="M13 19c1 1 3 1 4 0M18 23c1 1 2 1 3 0" fill="none" stroke="#C9D0D3" strokeWidth={1.1} strokeLinecap="round" />
    </>
  ),
  pindakaas: (
    <>
      <path d="M9 6h14v4H9z" fill="#C8201A" {...o} />
      <path d="M8 10h16v15c0 2-1 3-3 3H11c-2 0-3-1-3-3z" fill="#B87A3A" {...o} />
      <rect x="10" y="14" width="12" height="8" rx="1.5" fill="#FCFCFA" {...thin} />
      <ellipse cx="16" cy="18" rx="3.4" ry="2" fill="#D9A256" {...thin} />
    </>
  ),
  hagelslag: (
    <>
      <path d="M8 6h16v22H8z" fill="#FCFCFA" {...o} />
      <path d="M8 6h16v5H8z" fill="#2F6FDB" {...o} />
      {[[11, 16], [15, 15], [19, 17], [12, 21], [17, 20], [21, 22], [14, 25], [19, 25]].map(([x, y], i) => <rect key={i} x={x} y={y} width="2.6" height="1.1" rx="0.5" fill={i % 3 ? '#4A2410' : '#7A4A2A'} transform={`rotate(${i * 41} ${x} ${y})`} />)}
    </>
  ),
  joppie: bottle('#F2D04A', 'J', INK),
  bier: (
    <>
      <path d="M8 9h13v17c0 1-1 2-2 2h-9c-1 0-2-1-2-2z" fill="#F0B020" {...o} />
      <path d="M21 13h3c2 0 2 2 2 3v4c0 2-1 3-3 3h-2" fill="none" {...o} />
      <path d="M7 10c-1-3 2-5 4-4 1-2 5-2 6 0 2-1 5 0 4 4z" fill="#FCFCFA" {...o} />
      <path d="M12 15v9M16 15v9" stroke="#D08A10" strokeWidth={1.2} strokeLinecap="round" />
    </>
  ),
  maankaas: (
    <>
      <circle cx="16" cy="16" r="12" fill="#E8E2C8" {...o} />
      <circle cx="11" cy="12" r="2.6" fill="#C9C09A" /><circle cx="19" cy="19" r="3.2" fill="#C9C09A" /><circle cx="20" cy="10" r="1.6" fill="#C9C09A" /><circle cx="10" cy="20" r="1.4" fill="#C9C09A" />
    </>
  ),
  marspieper: (
    <>
      <path d="M7 17c0-6 5-10 10-10s9 4 9 9-4 10-10 10-9-4-9-9z" fill="#C8401A" {...o} />
      <circle cx="13" cy="14" r="1.1" fill="#7A1E0A" /><circle cx="19" cy="20" r="1.1" fill="#7A1E0A" /><circle cx="20" cy="12" r="0.9" fill="#7A1E0A" />
    </>
  ),
  koelelement: (
    <>
      <rect x="5" y="7" width="22" height="18" rx="3" fill="#7FC8F0" {...o} />
      <path d="M16 10v12M10.8 13l10.4 6M10.8 19l10.4-6" stroke="#FCFCFA" strokeWidth={1.6} strokeLinecap="round" />
      <path d="M14 10.5l2 1.5 2-1.5M14 21.5l2-1.5 2 1.5" fill="none" stroke="#FCFCFA" strokeWidth={1.2} strokeLinecap="round" />
    </>
  ),
};

/** Ids that have a drawing (the rest fall back to a plain bakje). */
export const INGR_DRAWN = Object.keys(DRAW);

/** One ingredient's drawing. Decorative: the name is always in the text next to it. */
export function Ingr({ id, size = 28 }: { id: string; size?: number }) {
  return (
    <svg className="ingr" viewBox="0 0 32 32" width={size} height={size} aria-hidden focusable="false">
      {DRAW[id] ?? <path d="M6 12h20l-3 15H9z" fill={STEEL} {...o} />}
    </svg>
  );
}
