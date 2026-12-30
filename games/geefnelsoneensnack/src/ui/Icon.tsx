// Stroke icons on a 24px grid (1.75-1.9 stroke, round caps), drawn in currentColor. Add new ones here, never emoji.
const PATHS: Record<string, string> = {
  hand: '<path d="M8 13V5.5a1.5 1.5 0 0 1 3 0V11M11 10V8.5a1.5 1.5 0 0 1 3 0V11M14 10.5a1.5 1.5 0 0 1 3 0V12M17 11.5a1.5 1.5 0 0 1 3 0V15a6 6 0 0 1-6 6h-1.6a6 6 0 0 1-4.6-2.2L5 15.4a1.6 1.6 0 0 1 2.5-2L8 14"/>',
  oma: '<circle cx="12" cy="10" r="4"/><circle cx="12" cy="4.3" r="1.8"/><path d="M5 21c0-4 3-6.5 7-6.5s7 2.5 7 6.5M9.6 10h1.4M13 10h1.4"/>',
  pan: '<rect x="3.5" y="10" width="13" height="9" rx="2"/><path d="M16.5 13h4.5M6.5 10V7h7v3M8 3.5c-1 1 1 1.5 0 2.5M12 3.5c-1 1 1 1.5 0 2.5"/>',
  snackbar: '<path d="M3 10h18M4.5 10v10h15V10M3 10l2-6h14l2 6M10 20v-5h4v5M7 13h1.5M15.5 13H17"/>',
  wagen: '<path d="M2.5 16V7h12v9M14.5 10h4l3 3v3h-7M4.5 9.5h8v3h-8z"/><circle cx="6.5" cy="17" r="2"/><circle cx="17.5" cy="17" r="2"/>',
  muur: '<rect x="3" y="3" width="18" height="18" rx="1.5"/><path d="M3 9h18M3 15h18M9 3v18M15 3v18"/>',
  bezorger: '<circle cx="6" cy="17" r="2.6"/><circle cx="18" cy="17" r="2.6"/><path d="M8.6 17h6.8l2.6-8h2.5M3 7h5.5v5.5H3zM8.5 12.5h4"/>',
  fabriek: '<path d="M3 21V10l5 3V10l5 3V10l5 3V4h3v17zM7 17h2M11 17h2M15 17h2"/>',
  raffinaderij: '<path d="M5 21V8a3 3 0 0 1 6 0v13M14 21v-9h6v9M3 21h18M8 8V4M17 12V9"/>',
  portaal: '<ellipse cx="12" cy="12" rx="6" ry="9"/><path d="M12 7c-2 1.5-2 8.5 0 10M3 12h3M18 12h3"/>',
  tijdmachine: '<path d="M6 3h12M6 21h12M8 3v3l4 6-4 6v3M16 3v3l-4 6 4 6v3"/>',
  reactor: '<circle cx="12" cy="12" r="1.6"/><ellipse cx="12" cy="12" rx="9" ry="3.6"/><ellipse cx="12" cy="12" rx="9" ry="3.6" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="9" ry="3.6" transform="rotate(-60 12 12)"/>',
  kloon: '<circle cx="8.5" cy="8" r="3"/><circle cx="15.5" cy="8" r="3"/><path d="M3 20c0-3.3 2.5-5.5 5.5-5.5S14 16.7 14 20M10 20c0-3.3 2.5-5.5 5.5-5.5S21 16.7 21 20"/>',
  locked: '<path d="M9.2 9a3 3 0 1 1 4.3 2.7c-.9.5-1.5 1.2-1.5 2.3v.5M12 18h.01"/>',
  tap: '<path d="M9 11V5.5a1.5 1.5 0 0 1 3 0V12l3.4.6a2.5 2.5 0 0 1 2 2.9L16.6 20H9.3l-3-4.4a1.6 1.6 0 0 1 2.4-2L9 14M4 7.5A6 6 0 0 1 10.5 2"/>',
  saus: '<path d="M9 3h6M10 3v3l-3 3v10a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2V9l-3-3V3M7 13h10"/>',
  snack: '<rect x="3" y="8" width="18" height="8" rx="4"/><path d="M8 11h.01M12 13h.01M16 11h.01"/>',
  oliebol: '<path d="M12 4c4.5 0 8 3.3 8 8 0 1.5 1 2.3.4 3.8-.7 1.8-2.6 1.6-3.6 3-1.3 1.4-3 2.2-4.8 2.2s-3.5-.8-4.8-2.2c-1-1.4-2.9-1.2-3.6-3C3 14.3 4 13.5 4 12c0-4.7 3.5-8 8-8z"/><path d="M10 9h.01M14 11h.01M9 14h.01M14 16h.01"/>',
  check: '<path d="M5 12.5 10 17l9-10"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  back: '<path d="M15 5l-7 7 7 7"/>',
  next: '<path d="M9 5l7 7-7 7"/>',
  warn: '<path d="M12 8v5M12 16.5h.01M10.3 3.9 2.6 17.5A2 2 0 0 0 4.3 20.5h15.4a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/>',
  beurs: '<path d="M3 20h18M5 16l4-5 3 3 4-6 3 3M15 5h4v4"/>',
  duel: '<path d="M5 4l9 9M3 11l2-2 4 4-2 2zM19 4l-9 9M21 11l-2-2-4 4 2 2M5 17l2 2M19 17l-2 2"/>',
  chart: '<path d="M4 20V10M10 20V4M16 20v-7M21 20H3"/>',
  belly: '<path d="M8 3.6c-2.4 2.4-3.6 5.4-3.6 9 0 4.8 3.6 7.8 8.4 7.8s8.4-3 8.4-7.2c0-3.6-2.4-5.4-5.4-5.4-1.8 0-3 .6-3.6 1.8M9.2 3.6c0 1.8.6 3 1.8 3.6"/>',
  draak: '<path d="M4 18c2-1 3-3 3-6a5 5 0 0 1 10 0v2l3 1-3 2v2H8M12 7l1-3 2 2M10 12h.01M16 9l3-2"/>',
  satelliet: '<rect x="9.5" y="9.5" width="5" height="5" transform="rotate(45 12 12)"/><path d="M3.5 3.5l4 4M16.5 16.5l4 4M2 7l5-5M17 22l5-5"/>',
  maan: '<path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z"/><path d="M8 13h.01M11 17h.01"/>',
  vulkaan: '<path d="M3 20h18l-5.5-10h-7z"/><path d="M10 10c0-3 1-4.5 2-6M14 10c0-2 1-3 2.5-4"/>',
  planeet: '<circle cx="12" cy="12" r="6"/><path d="M4.5 16c-2 2-1 3 1.5 2.5 4-1 10-4.5 13.5-9 1.5-2 .5-3-1.5-2.5"/>',
  zon: '<circle cx="12" cy="12" r="4.5"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8"/>',
  wormgat: '<ellipse cx="12" cy="12" rx="9.5" ry="4.5"/><ellipse cx="12" cy="12" rx="5.5" ry="2.4"/><ellipse cx="12" cy="12" rx="2" ry=".8"/>',
  mayoweg: '<path d="M12 12c1-1.2 3-.2 2.7 1.6-.4 2.2-3.7 3-5.6 1.5-2.5-2-1.5-6 1.8-6.8 4-1 7.7 2.3 7 6.4-.8 4.7-6.5 7-11 4.6"/>',
  zwartgat: '<circle cx="12" cy="12" r="3.2"/><path d="M2.5 12c3-3.5 16-3.5 19 0M2.5 12c3 3.5 16 3.5 19 0"/>',
  quantum: '<rect x="3" y="6" width="13" height="7" rx="3.5"/><rect x="8" y="11" width="13" height="7" rx="3.5" stroke-dasharray="2 2.2"/>',
  oerknal: '<path d="M12 2.5l1.9 5.2 5.3-2-2.4 5 4.7 3-5.4.9.8 5.4-4.9-2.9-3.8 4 .2-5.5-5.4-1.5 4.4-3.2-2.8-4.8 5.4 1.3z"/>',
  multiversum: '<circle cx="9" cy="10" r="5.5"/><circle cx="15" cy="10" r="5.5"/><circle cx="12" cy="15" r="5.5"/>',
  simulatie: '<rect x="3" y="4" width="18" height="12" rx="1.5"/><path d="M9 20h6M12 16v4M7 8h2M11 8h2M15 8h2M7 12h2M11 12h2M15 12h2"/>',
  hemel: '<ellipse cx="12" cy="4.5" rx="5" ry="1.6"/><path d="M6 19h11a4 4 0 0 0 .5-8 5 5 0 0 0-9.6-1A4.5 4.5 0 0 0 6 19z"/>',
  oneindig: '<path d="M12 12c-2-3-4.5-4.5-6.5-4.5a4.5 4.5 0 0 0 0 9c2 0 4.5-1.5 6.5-4.5zm0 0c2 3 4.5 4.5 6.5 4.5a4.5 4.5 0 0 0 0-9c-2 0-4.5 1.5-6.5 4.5z"/>',
  reuzenelson: '<circle cx="12" cy="12" r="9"/><path d="M8.5 10h.01M15.5 10h.01M8 15c2 2.5 6 2.5 8 0"/><path d="M5 6.5l-2-2M19 6.5l2-2M12 3V1"/>',
  tuin: '<path d="M12 21v-9M12 12c0-4 3-6 7-6 0 4-3 6-7 6zM12 15c0-3-2-5-6-5 0 3 2 5 6 5zM4 21h16"/>',
  boek: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 5v16M9 8h6M9 11h4"/>',
  medaille: '<circle cx="12" cy="15" r="5.5"/><path d="M8.5 10.5 6 3h4l2 4 2-4h4l-2.5 7.5M12 12.5v5"/>',
  kroon: '<path d="M3 8l4 4 5-7 5 7 4-4-2 11H5zM5 19h14"/>',
  // bottom nav
  nav_snackbar: '<path d="M3 10h18M4.5 10v10h15V10M3 10l2-6h14l2 6M10 20v-5h4v5"/>',
  nav_ranglijst: '<path d="M3 20v-6h6v6M9 20V8h6v12M15 20v-9h6v9"/>',
  nav_oorkondes: '<path d="M4 4h16v11H4zM8 8h8M8 11h5M15.5 14.5 14.5 21l2.5-1.5 2.5 1.5-1-6.5"/>',
  nav_keuken: '<path d="M5 11h14v8a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2zM3 11h18M9 7c0-2 1-3 3-3s3 1 3 3"/>',
  nav_winkel: '<path d="M3 4h2.5l2.2 11h10.6L20.5 7H6.6M10 20h.01M17 20h.01"/>',
  nav_meer: '<path d="M5 12h.01M12 12h.01M19 12h.01"/>',
  tempel: '<path d="M3 9l9-5 9 5M5 9v9M10 9v9M14 9v9M19 9v9M3 20h18"/>',
  nav_tempel: '<path d="M3 9l9-5 9 5M5 9v9M10 9v9M14 9v9M19 9v9M3 20h18"/>',
  nav_detox: '<path d="M12 7c-1-2.5-3-3.5-5-3M12 7c2.5-1.5 6-1 7.5 2.5S19 18 15.5 20c-1.4.8-2.3.3-3.5.3s-2.1.5-3.5-.3C5 18 3.5 13 4.5 9.5S9.5 5.5 12 7z"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  kaart: '<path d="M3 6.5 9 4l6 2.5L21 4v13.5L15 20l-6-2.5L3 20zM9 4v13.5M15 6.5V20"/>',
};

export type IconName = keyof typeof PATHS;

export function Icon({ name, size = 24, stroke = 1.8 }: { name: IconName; size?: number; stroke?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round"
      aria-hidden dangerouslySetInnerHTML={{ __html: PATHS[name] }} />
  );
}

/** A meeuw sitting on the stage: white body, grey wing, yellow beak. */
export function Meeuw({ width = 56, gold }: { width?: number; gold?: boolean }) {
  return (
    <svg width={width} height={(width * 40) / 56} viewBox="0 0 56 40" aria-hidden>
      <path d="M8 26c0-8 8-14 20-14 6 0 10 2 13 5l8-1-6 5c0 7-8 13-19 13C14 34 8 31 8 26z" fill={gold ? '#FFD21F' : '#fff'} stroke="#141617" strokeWidth="2.2" strokeLinejoin="round" />
      <path d="M16 22c6-1 12 0 18 5-7 2-14 1-18-5z" fill={gold ? '#F2A516' : '#9AA3A7'} stroke="#141617" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M43 17l9 1-8 3z" fill="#FFD21F" stroke="#141617" strokeWidth="1.6" strokeLinejoin="round" />
      <circle cx="38" cy="16.5" r="1.6" fill="#141617" />
      <path d="M22 34v4M30 34v4" stroke="#F2A516" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

/** The golden kroket in the Groenteverse: a golden brussels sprout. */
export function GoldenSpruitje({ width = 52 }: { width?: number }) {
  return (
    <svg width={width} height={width} viewBox="0 0 40 40" aria-hidden>
      <circle cx="20" cy="21" r="15" fill="#F2A516" stroke="#7A4300" strokeWidth="2.2" />
      <path d="M20 6c-5 5-6 25 0 30M20 6c5 5 6 25 0 30M7 16c8 3 18 3 26 0" fill="none" stroke="#B86A00" strokeWidth="1.6" />
      <path d="M17 6c1-3 5-3 6 0" fill="none" stroke="#4B8A2A" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}

/** The golden kroket during Oud & Nieuw: an oliebol with powdered sugar; `burnt`: a burnt one, which can go wrong. */
export function GoldenOliebol({ width = 60, burnt }: { width?: number; burnt?: boolean }) {
  const dot = burnt ? '#7A3A00' : '#FFFFFF';
  return (
    <svg width={width} height={width} viewBox="0 0 40 40" aria-hidden>
      <path d="M20 4c8 0 15 6 15 15 0 3 2 4 1 7-1 4-5 3-7 6-3 3-6 4-9 4s-7-1-9-4c-3-3-6-2-7-6-1-3 1-4 1-7C5 10 12 4 20 4z"
        fill={burnt ? '#4A2A10' : '#F2A516'} stroke={burnt ? '#141617' : '#7A4300'} strokeWidth="2.2" />
      <circle cx="14" cy="16" r="1.6" fill="#5A2A0A" /><circle cx="25" cy="24" r="1.6" fill="#5A2A0A" /><circle cx="19" cy="29" r="1.4" fill="#5A2A0A" />
      <circle cx="21" cy="11" r="1.6" fill={dot} /><circle cx="27" cy="15" r="1.3" fill={dot} /><circle cx="16" cy="22" r="1.4" fill={dot} />
      <circle cx="11" cy="25" r="1.2" fill={dot} /><circle cx="29" cy="20" r="1.2" fill={dot} /><circle cx="22" cy="18" r="1.1" fill={dot} />
      {burnt && <path d="M15 3c-2 2 1 3-1 5M26 2c-2 2 1 3-1 5" stroke="#5A6268" strokeWidth="2" fill="none" strokeLinecap="round" />}
    </svg>
  );
}

/** The golden kroket (also the Vreetbui toast); `burnt`: a burnt one, which can go wrong. */
export function GoldenKroket({ width = 66, burnt }: { width?: number; burnt?: boolean }) {
  const crumb = burnt ? '#7A3A00' : '#FFE27A';
  return (
    <svg width={width} height={(width * 40) / 66} viewBox="0 0 66 40" aria-hidden>
      <rect x="3" y="8" width="60" height="24" rx="12" fill={burnt ? '#4A2A10' : '#F2A516'} stroke={burnt ? '#141617' : '#7A4300'} strokeWidth="2.5" />
      <circle cx="16" cy="16" r="1.8" fill={crumb} /><circle cx="27" cy="22" r="1.6" fill={crumb} />
      <circle cx="38" cy="15" r="1.8" fill={crumb} /><circle cx="50" cy="21" r="1.6" fill={crumb} />
      {burnt && <path d="M22 6c-2 2 1 3-1 5M44 5c-2 2 1 3-1 5" stroke="#5A6268" strokeWidth="2" fill="none" strokeLinecap="round" />}
    </svg>
  );
}
