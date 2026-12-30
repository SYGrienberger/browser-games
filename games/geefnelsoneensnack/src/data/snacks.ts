import type { SNACK_IDS } from '../../shared/index.ts';

export interface Snack {
  id: (typeof SNACK_IDS)[number];
  name: string;
  svg: string;
  crumbs: string[];
  hot?: boolean;    // may turn out to be molten inside
  sauce?: boolean;  // leaves mayo / curry on his chin
}

// Snacks are drawn as 64x64 SVG. crumb() scatters breadcrumb dots with a fixed seed so every copy looks the same.
let seed = 7;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
function crumb(n: number, x: number, y: number, w: number, h: number, cols: string[], r = 1.2) {
  let o = '';
  for (let i = 0; i < n; i++) o += `<circle cx="${(x + rnd() * w).toFixed(1)}" cy="${(y + rnd() * h).toFixed(1)}" r="${(r * (0.6 + rnd() * 0.8)).toFixed(1)}" fill="${cols[i % cols.length]}"/>`;
  return o;
}
const svg = (body: string, id: string, stops: string[]) =>
  `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${stops.map((c, i) => `<stop offset="${i / (stops.length - 1)}" stop-color="${c}"/>`).join('')}</linearGradient></defs>${body}</svg>`;
const shadow = '<ellipse cx="32" cy="56" rx="22" ry="3" fill="#000" opacity=".15"/>';
const frik = (id: string) => `<g transform="rotate(-14 32 34)"><rect x="5" y="27" width="54" height="12" rx="6" fill="url(#${id})"/><rect x="10" y="29" width="40" height="2.2" rx="1.1" fill="#fff" opacity=".22"/></g>`;

export const SNACKS: Snack[] = [
  { id: 'frikandel', name: 'Frikandel', crumbs: ['#7a3f22','#5b2d18'], svg: svg(shadow + frik('gFr') + crumb(14, 10, 26, 44, 14, ['#4a2414']), 'gFr', ['#9c5631','#6a341d','#4f2513']) },
  { id: 'speciaal', name: 'Speciaal', sauce: true, crumbs: ['#7a3f22','#f3f0e6','#c0392b'], svg: svg(shadow + frik('gSp') +
      '<g transform="rotate(-14 32 34)"><path d="M9 28 q4 -5 8 0 t8 0 t8 0 t8 0 t8 0" fill="none" stroke="#f6f2e2" stroke-width="4.5" stroke-linecap="round"/><path d="M11 26 q4 4 8 0 t8 0 t8 0 t8 0 t7 0" fill="none" stroke="#c63a24" stroke-width="2.6" stroke-linecap="round"/></g>' +
      crumb(12, 12, 18, 40, 10, ['#fbf8ee','#efe6c8'], 1.4), 'gSp', ['#9c5631','#6a341d','#4f2513']) },
  { id: 'kroket', name: 'Kroket', crumbs: ['#d99a48','#9a5e22'], svg: svg(shadow + '<g transform="rotate(-10 32 32)"><rect x="7" y="21" width="50" height="22" rx="11" fill="url(#gKr)"/></g>' + crumb(60, 9, 20, 46, 22, ['#f0c070','#8a5220','#e2a650'], 1.3), 'gKr', ['#e0a452','#b8742f','#8a5220']) },
  { id: 'bitterballen', name: 'Bitterballen', crumbs: ['#c98633','#7e4a1a'], svg: svg(shadow + ['20,42','44,42','32,24'].map(p => `<circle cx="${p.split(',')[0]}" cy="${p.split(',')[1]}" r="12" fill="url(#gBb)"/>`).join('') + crumb(50, 9, 12, 46, 42, ['#efbc6a','#7e4a1a'], 1.1) + '<ellipse cx="53" cy="23" rx="7" ry="5" fill="#e3b521"/><ellipse cx="51" cy="21" rx="2.5" ry="1.4" fill="#fff" opacity=".5"/>', 'gBb', ['#dfa04c','#a8662a','#7e4a1a']) },
  { id: 'kaassouffle', name: 'Kaassoufflé', hot: true, crumbs: ['#e6b363','#f5d24e'], svg: svg(shadow + '<rect x="6" y="20" width="52" height="28" rx="9" fill="url(#gKs)"/><path d="M12 22 q20 -8 40 0" fill="none" stroke="#f6d48e" stroke-width="3" stroke-linecap="round" opacity=".7"/><path d="M40 46 q2 7 6 7 q4 0 3 -7 z" fill="#f5cf3d"/><circle cx="47" cy="54" r="2.4" fill="#f5cf3d"/>' + crumb(16, 10, 24, 44, 20, ['#c98633','#fae0a0'], 1.6), 'gKs', ['#f0c475','#d69546','#b06f2c']) },
  { id: 'patat', name: 'Patat', sauce: true, crumbs: ['#f2c14e','#fffbe8'], svg: svg(shadow + [14,20,26,32,38,44,50].map((x, i) => `<rect x="${x - 2}" y="${10 + (i * 7) % 11}" width="5" height="30" rx="1.5" fill="${i % 2 ? '#f4c542' : '#e9b232'}" transform="rotate(${(i - 3) * 5} ${x} 40)"/>`).join('') + '<path d="M8 30 h48 l-10 26 h-28 z" fill="url(#gPa)"/><path d="M14 34 h36" stroke="#d63a2f" stroke-width="2"/><path d="M22 18 q10 -8 20 0 q-2 8 -10 7 q-8 1 -10 -7z" fill="#fbf7ea"/>', 'gPa', ['#ffffff','#e9e4d6']) },
  { id: 'kipcorn', name: 'Kipcorn', crumbs: ['#e8a33a','#b8641c'], svg: svg(shadow + '<g transform="rotate(-25 32 32)"><path d="M6 32 q4 -12 26 -12 q24 0 26 12 q-2 12 -26 12 q-22 0 -26 -12z" fill="url(#gKc)"/>' + Array.from({ length: 26 }, (_, i) => { const x = 10 + (i % 13) * 3.6, y = 25 + Math.floor(i / 13) * 9 + (i % 2) * 2; return `<path d="M${x} ${y} l3 -2 l3 2 l-1 3 l-4 0z" fill="${i % 3 ? '#f2b84b' : '#c9741f'}"/>`; }).join('') + '</g>', 'gKc', ['#f0b04a','#cf7d26','#9a5216']) },
  { id: 'loempia', name: 'Loempia', crumbs: ['#e2ac5a','#a66a28'], svg: svg(shadow + '<g transform="rotate(8 32 32)"><rect x="6" y="20" width="52" height="24" rx="10" fill="url(#gLo)"/>' + [16, 26, 36, 46].map(x => `<path d="M${x} 21 q4 11 0 22" fill="none" stroke="#a8692a" stroke-width="1.6" opacity=".6"/>`).join('') + '</g>' + crumb(18, 10, 22, 44, 18, ['#f6d38e','#b8762f'], 1.5), 'gLo', ['#f0c97a','#d9a04a','#a8692a']) },
  { id: 'bamischijf', name: 'Bamischijf', crumbs: ['#d38a34','#8f5018'], svg: svg(shadow + '<ellipse cx="32" cy="34" rx="25" ry="21" fill="url(#gBa)"/><ellipse cx="32" cy="32" rx="18" ry="13" fill="#e9a246" opacity=".45"/>' + crumb(60, 10, 16, 44, 36, ['#f2be6a','#8f5018','#e0973c'], 1.3), 'gBa', ['#e9a246','#c27326','#8f5018']) },
  { id: 'mexicano', name: 'Mexicano', crumbs: ['#7a2e1e','#e2772b'], svg: svg(shadow + '<g transform="rotate(-8 32 34)"><path d="M5 34 l6 -7 h42 l6 7 l-6 7 h-42z" fill="url(#gMx)"/></g>' + crumb(30, 10, 26, 44, 14, ['#e88a35','#f2b34a','#4b7a2a'], 1.1), 'gMx', ['#9a3a24','#7a2e1e','#561e12']) },
];

/** In the Groenteverse every snack in the bakje is a vegetable (same slot, so the pick stays). */
export const GROENTE: Record<string, string> = {
  frikandel: 'Broccoli', speciaal: 'Spruitjes', kroket: 'Worteltje', bitterballen: 'Doperwtjes', kaassouffle: 'Bloemkool',
  patat: 'Andijvie', kipcorn: 'Prei', loempia: 'Komkommer', bamischijf: 'Rode kool', mexicano: 'Paprika',
};
export const GROEN_CRUMBS = ['#4b8a2a', '#2e5e1a', '#8cc152'];
/** What Nelson says about a vegetable in the Groenteverse. */
export const GROEN_LINES = ['Mmm, broccoli!', 'Nog een spruitje graag', 'Andijvie, heerlijk!', 'Zo gezond!', 'Is er ook hummus?', 'Lekker knapperig', 'Frituur? Nee dank je'];

/** A snack in a sentence, for Nelson's zin: "Ik heb zin in een kroket!", "... in bitterballen!". */
export const ZIN_NAME: Record<string, string> = {
  frikandel: 'een frikandel', speciaal: 'een speciaal', kroket: 'een kroket', bitterballen: 'bitterballen', kaassouffle: 'een kaassoufflé',
  patat: 'patat', kipcorn: 'een kipcorn', loempia: 'een loempia', bamischijf: 'een bamischijf', mexicano: 'een mexicano',
};

export const snackName = (id: string) => SNACKS.find((s) => s.id === id)?.name ?? id;
