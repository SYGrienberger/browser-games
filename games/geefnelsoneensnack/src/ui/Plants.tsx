// The moestuin's plants, drawn at their stage of growth: p is 0 when just planted, 1 when ripe. 40x48 grid.
const INK = '#141617';
const o = { stroke: INK, strokeWidth: 1.6, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };
const LEAF = '#3E8E3A', LEAF_HI = '#6CC46A';

/** A pair of leaves on the stem at height y (smaller near the top). */
const leaves = (y: number, s: number) => (
  <g key={y}>
    <path d={`M20 ${y}c-${4 * s} -${1 * s} -${8 * s} -${4 * s} -${9 * s} -${7 * s}c${4 * s} 0 ${8 * s} ${2 * s} ${9 * s} ${7 * s}z`} fill={LEAF} {...o} strokeWidth={1.2} />
    <path d={`M20 ${y}c${4 * s} -${1 * s} ${8 * s} -${4 * s} ${9 * s} -${7 * s}c-${4 * s} 0 -${8 * s} ${2 * s} -${9 * s} ${7 * s}z`} fill={LEAF_HI} {...o} strokeWidth={1.2} />
  </g>
);

/** What's on top (or under the soil) when it's far enough along: per seed. */
function crop(seed: string, p: number, top: number) {
  const k = Math.max(0, (p - 0.5) * 2); // 0 until half-grown, 1 when ripe
  if (seed === 'peterselie') {
    return [0, 1, 2, 3, 4].map((i) => <circle key={i} cx={20 + (i - 2) * 3.4} cy={top + Math.abs(i - 2) * 1.8} r={2 + 2 * p} fill={i % 2 ? LEAF_HI : LEAF} {...o} strokeWidth={1} />);
  }
  if (seed === 'pieper') {
    return k > 0 && [11, 20, 29].map((x, i) => <ellipse key={x} cx={x} cy={44 - (i === 1 ? 1 : 0)} rx={3 * k + 1} ry={2.2 * k + 0.8} fill="#C9A06A" {...o} strokeWidth={1.1} />);
  }
  if (seed === 'ui') {
    return k > 0 && <path d={`M${20 - 6 * k} 42c0-${6 * k} ${3 * k}-${8 * k} ${6 * k}-${9 * k}c${3 * k} ${1 * k} ${6 * k} ${3 * k} ${6 * k} ${9 * k}z`} fill="#F3E3C3" {...o} strokeWidth={1.2} />;
  }
  if (seed === 'peper') {
    const red = k >= 1 ? '#C8201A' : k > 0.5 ? '#F2A516' : '#6CC46A';
    return k > 0 && [[13, top + 6], [27, top + 9], [20, top + 2]].map(([x, y], i) => (
      <path key={i} d={`M${x} ${y}c${2 * k} 0 ${3 * k} ${2 * k} ${2 * k} ${6 * k}c-${1 * k} ${2 * k} -${3 * k} ${3 * k} -${3 * k} ${1 * k}c0-${3 * k} 0-${5 * k} ${1 * k}-${7 * k}z`} fill={red} {...o} strokeWidth={1.1} />
    ));
  }
  if (seed === 'tarwe') {
    return k > 0 && [-6, 0, 6].map((dx, i) => (
      <g key={i} transform={`translate(${20 + dx} ${top + 4 - (i === 1 ? 3 : 0)})`}>
        <path d={`M0 0c-${3 * k} -${2 * k} -${3 * k} -${7 * k} 0 -${10 * k}c${3 * k} ${3 * k} ${3 * k} ${8 * k} 0 ${10 * k}z`} fill={k >= 1 ? '#E8B84A' : '#B8C85A'} {...o} strokeWidth={1.1} />
      </g>
    ));
  }
  if (seed === 'tomaat') {
    const red = k >= 1 ? '#C8201A' : k > 0.5 ? '#F2A516' : '#6CC46A';
    return k > 0 && [[13, top + 12], [27, top + 14], [20, top + 6]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={3.2 * k + 0.8} fill={red} {...o} strokeWidth={1.1} />);
  }
  if (seed === 'koolzaad') {
    return k > 0 && [[14, top + 4], [20, top - 1], [26, top + 5], [17, top + 9], [23, top + 10]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={2 * k + 0.5} fill="#FFD21F" {...o} strokeWidth={1} />);
  }
  if (seed === 'broccoli') {
    return k > 0 && [[14, top + 6], [20, top + 2], [26, top + 6]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={4 * k + 0.8} fill={i === 1 ? LEAF_HI : LEAF} {...o} strokeWidth={1.1} />);
  }
  if (seed === 'maanbloem') {
    return k > 0 && (
      <g>
        {k >= 1 && <circle cx="20" cy={top + 4} r="10" fill="#8FD8FF" opacity={0.35} />}
        {[0, 1, 2, 3, 4, 5].map((i) => <ellipse key={i} cx={20 + Math.cos(i * 1.047) * 6 * k} cy={top + 4 + Math.sin(i * 1.047) * 6 * k} rx={3 * k} ry={1.8 * k} transform={`rotate(${i * 60} ${20 + Math.cos(i * 1.047) * 6 * k} ${top + 4 + Math.sin(i * 1.047) * 6 * k})`} fill="#EAF6FF" {...o} strokeWidth={1} />)}
        <circle cx="20" cy={top + 4} r={2.4 * k} fill="#FFD21F" {...o} strokeWidth={1} />
      </g>
    );
  }
  if (seed === 'zoeteaardappel') {
    return k > 0 && [12, 28].map((x, i) => <ellipse key={x} cx={x} cy={43} rx={4.4 * k + 1} ry={2 * k + 0.8} transform={`rotate(${i ? 12 : -12} ${x} 43)`} fill="#D9692A" {...o} strokeWidth={1.1} />);
  }
  if (seed === 'appel') {
    const c = k >= 1 ? '#D4352A' : k > 0.5 ? '#B8C85A' : '#6CC46A';
    return k > 0 && (
      <g>
        <circle cx="20" cy={top + 3} r={6 + 4 * k} fill={LEAF} {...o} strokeWidth={1.1} />
        {[[15, top + 5], [24, top + 1], [22, top + 8]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={2 * k + 0.6} fill={c} {...o} strokeWidth={1} />)}
      </g>
    );
  }
  if (seed === 'knoflook') {
    return k > 0 && (
      <g>
        <path d={`M${20 - 6 * k} 43c0-${5 * k} ${3 * k}-${8 * k} ${6 * k}-${9 * k}c${3 * k} ${1 * k} ${6 * k} ${4 * k} ${6 * k} ${9 * k}z`} fill="#F7F3EA" {...o} strokeWidth={1.2} />
        <path d={`M20 ${43 - 9 * k}v${9 * k}`} stroke={INK} strokeWidth={0.8} />
      </g>
    );
  }
  // goudknol: a golden bulb that glows when ripe
  return k > 0 && (
    <g>
      {k >= 1 && <circle cx="20" cy="40" r="9" fill="#FFD21F" opacity={0.35} />}
      <path d={`M${20 - 7 * k} 43c0-${5 * k} ${3 * k}-${7 * k} ${7 * k}-${7 * k}s${7 * k} ${2 * k} ${7 * k} ${7 * k}z`} fill="#FFD21F" {...o} strokeWidth={1.2} />
      {k >= 1 && <path d="M8 32l1.5 1.5M31 31l1.5-1.5M20 27v-2" stroke="#F2A516" strokeWidth={1.6} strokeLinecap="round" />}
    </g>
  );
}

/** One plant at stage p (0-1); `size` is its height in px. */
export function Plant({ seed, p, size = 56 }: { seed: string; p: number; size?: number }) {
  const g = Math.max(0, Math.min(1, p)), stem = 6 + 22 * g, top = 42 - stem;
  const pairs = Math.floor(1 + g * 2.99); // 1 to 3 pairs of leaves
  return (
    <svg className={`plant${g >= 1 ? ' is-ripe' : ''}`} width={size * 40 / 48} height={size} viewBox="0 0 40 48" aria-hidden>
      <ellipse cx="20" cy="44" rx="17" ry="4" fill="#7A3A00" {...o} />
      <g className="plant__sway">
        <path d={`M20 43V${top}`} stroke={LEAF} strokeWidth={2.4} strokeLinecap="round" />
        {Array.from({ length: pairs }, (_, i) => leaves(42 - (i + 1) * (stem / (pairs + 1)), 0.55 + 0.45 * g * (1 - i * 0.2)))}
        {crop(seed, g, top)}
      </g>
    </svg>
  );
}
