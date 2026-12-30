import { EXTRAS, GROENTE, INGR, KAST_W, MAX_EXTRAS, RECIPES, SAUZEN, TIERS, type Recipe, type Save } from '../../shared/index.ts';

// Help for the Keuken, read from the save only (nothing here changes the rules): which known recipes the Koelkast can
// make now, how close a group on the Aanrecht is to a recipe, and how much of an unknown recipe the receptenboek shows.

/** Koelkast items you can still cook: not bedorven, and not a tool. */
const cookable = (s: Save, i: number) => s.kast[i][1] > 0 && isFinite(INGR[s.kast[i][0]]?.ms ?? Infinity);

/**
 * The Koelkast items that make this recipe, oldest first (use what spoils soonest), in the order of its needs; null when
 * something is missing. A 'groente' or 'saus' takes any of them.
 */
export function itemsFor(s: Save, rc: Recipe): number[] | null {
  const free = s.kast.map((_, i) => i).filter((i) => cookable(s, i)).sort((a, b) => s.kast[a][1] - s.kast[b][1]);
  const out: number[] = [];
  for (const need of rc.needs) {
    const ok = (id: string) => (need === 'groente' ? GROENTE.includes(id) : need === 'saus' ? SAUZEN.includes(id) : id === need);
    const i = free.find((j) => !out.includes(j) && ok(s.kast[j][0]));
    if (i === undefined) return null;
    out.push(i);
  }
  return out;
}

/** Known recipes you can cook right now (Koksniveau and Koelkast), heaviest first. */
export const makeable = (s: Save, level: number) => RECIPES
  .filter((rc) => s.known.includes(rc.id) && TIERS[rc.tier][0] <= level && itemsFor(s, rc))
  .sort((a, b) => b.tier - a.tier);

/** Where a laid-out recipe goes on the Aanrecht: a snake from the second row (always touching), or a plus for the Frituurmand. */
export function placesFor(rc: Recipe) {
  if (rc.special === 'mand') { const c = Math.floor((KAST_W * KAST_W) / 2); return [c, c - KAST_W, c - 1, c + 1, c + KAST_W]; }
  return Array.from({ length: rc.needs.length }, (_, k) => {
    const row = 1 + Math.floor(k / KAST_W), col = k % KAST_W;
    return row * KAST_W + (row % 2 ? col : KAST_W - 1 - col);
  });
}

/** How many of a recipe's ingredients are still missing when `ids` lie together; -1 when `ids` can't be part of it. */
function missing(ids: string[], rc: Recipe) {
  const needs = [...rc.needs];
  let saus = rc.saus ? 1 : 0, extras = MAX_EXTRAS;
  const takeNeed = (n: string) => { const k = needs.indexOf(n); if (k < 0) return false; needs.splice(k, 1); return true; };
  // Exact ingredients first, so a wildcard isn't spent on something the recipe names.
  const rest = ids.filter((id) => !takeNeed(id));
  for (const id of rest) {
    if (GROENTE.includes(id) && takeNeed('groente')) continue;
    if (SAUZEN.includes(id) && takeNeed('saus')) continue;
    if (SAUZEN.includes(id) && saus) { saus--; continue; }
    if (EXTRAS.includes(id) && extras) { extras--; continue; }
    return -1;
  }
  return needs.length;
}

/** The closest recipe a group could still become: how many are missing, and from which Koksniveau it can be cooked. A geheim
 * recept you don't know yet doesn't count: this would give it away. */
export function closest(ids: string[], known: string[]): { missing: number; level: number } | null {
  let best: { missing: number; level: number } | null = null;
  for (const rc of RECIPES) {
    if (rc.geheim && !known.includes(rc.id)) continue;
    const m = missing(ids, rc), level = TIERS[rc.tier][0];
    if (m >= 0 && (!best || m < best.missing || (m === best.missing && level < best.level))) best = { missing: m, level };
  }
  return best;
}

/** How many ingredients the receptenboek shows of a recipe you don't know yet: one, and one more every 3 Koksniveaus (never all); none of a geheim recept. */
export const shown = (rc: Recipe, level: number) => (rc.geheim ? 0 : Math.min(rc.needs.length - 1, 1 + Math.floor(level / 3)));
/** The geheime recepten whose hint you have: the first `n` of them (one per breiende oma sent home). */
export const hinted = (n: number) => RECIPES.filter((rc) => rc.geheim).slice(0, n).map((rc) => rc.id);
